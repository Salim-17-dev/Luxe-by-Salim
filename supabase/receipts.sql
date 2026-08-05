-- Receipt delivery infrastructure for Luxe by SaLim.
-- Apply this file in the Supabase SQL editor before deploying receipt-dispatch.
-- The function URL is intentionally a database setting so environments remain isolated:
--   ALTER DATABASE postgres SET app.receipts_function_url =
--     'https://<project-ref>.supabase.co/functions/v1/receipt-dispatch';
-- The Edge Function is deployed with --no-verify-jwt; eligibility and idempotency
-- are enforced server-side with the service-role client.

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS customer_email text;

CREATE TABLE IF NOT EXISTS public.order_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  receipt_number text NOT NULL UNIQUE,
  storage_path text,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'sent', 'failed')),
  email_message_id text,
  sent_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_receipt_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  receipt_id uuid REFERENCES public.order_receipts(id) ON DELETE CASCADE,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  level text NOT NULL CHECK (level IN ('info', 'error')),
  event text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO storage.buckets (id, name, public)
VALUES ('receipts', 'receipts', false)
ON CONFLICT (id) DO UPDATE SET public = false;

ALTER TABLE public.order_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_receipt_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admins can read order receipts" ON public.order_receipts;
CREATE POLICY "admins can read order receipts" ON public.order_receipts
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "admins can read receipt events" ON public.order_receipt_events;
CREATE POLICY "admins can read receipt events" ON public.order_receipt_events
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "admins can read receipt files" ON storage.objects;
CREATE POLICY "admins can read receipt files" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'receipts');

CREATE OR REPLACE FUNCTION public.queue_eligible_receipt()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  receipt_id uuid;
  function_url text;
BEGIN
  -- Online: payment is confirmed. COD: delivered and payment confirmed.
  IF NOT (
    (NEW.payment_method = 'online' AND lower(coalesce(NEW.payment_status, '')) IN ('confirmed', 'confirmee', 'paid'))
    OR
    (NEW.payment_method = 'cod' AND NEW.status = 'livree'
      AND lower(coalesce(NEW.payment_status, '')) IN ('confirmed', 'confirmee', 'paid'))
  ) THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.order_receipts (order_id, receipt_number, status)
  VALUES (NEW.id, 'R-' || to_char(now() AT TIME ZONE 'UTC', 'YYYYMMDD') || '-' || upper(substr(replace(NEW.id::text, '-', ''), 1, 8)), 'queued')
  ON CONFLICT (order_id) DO NOTHING
  RETURNING id INTO receipt_id;

  IF receipt_id IS NULL THEN
    RETURN NEW; -- unique order_id is the database-level anti-duplicate guarantee
  END IF;

  INSERT INTO public.order_receipt_events (receipt_id, order_id, level, event)
  VALUES (receipt_id, NEW.id, 'info', 'queued');

  function_url := current_setting('app.receipts_function_url', true);
  IF function_url IS NOT NULL AND function_url <> '' THEN
    BEGIN
      PERFORM net.http_post(
        url := function_url,
        headers := jsonb_build_object('Content-Type', 'application/json'),
        body := jsonb_build_object('orderId', NEW.id)
      );
    EXCEPTION WHEN OTHERS THEN
      INSERT INTO public.order_receipt_events (receipt_id, order_id, level, event, details)
      VALUES (receipt_id, NEW.id, 'error', 'dispatch_enqueue_failed', jsonb_build_object('message', SQLERRM));
    END;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS queue_eligible_receipt_on_order ON public.orders;
CREATE TRIGGER queue_eligible_receipt_on_order
AFTER INSERT OR UPDATE OF status, payment_status, payment_method ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.queue_eligible_receipt();
