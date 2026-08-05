-- Run this in the Supabase SQL editor or through the production migration process.
-- It updates only the dedicated WhatsApp setting and leaves all other phone numbers intact.
UPDATE public.settings
SET value = '212702749209', updated_at = NOW()
WHERE key = 'whatsapp_number';
