import Spinner from "../ui/Spinner";
import EmptyState from "../ui/EmptyState";
import Button from "../ui/Button";

export default function AdminStateCard({
  state,
  title,
  description,
  actionLabel,
  onAction,
  children,
  className = "",
}) {
  if (state === "loading") {
    return (
      <div className={`rounded-2xl border border-gray-mid/40 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-gray-900 ${className}`}>
        <div className="flex flex-col items-center justify-center gap-4 py-8">
          <Spinner className="h-10 w-10" />
          <div className="text-center">
            <p className="font-semibold text-ink dark:text-white">{title || "Loading"}</p>
            <p className="mt-1 text-sm text-muted">{description || "Please wait while the data loads."}</p>
          </div>
        </div>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className={`rounded-2xl border border-red-200 bg-white p-8 shadow-sm dark:border-red-900/40 dark:bg-gray-900 ${className}`}>
        <div className="flex flex-col items-center justify-center gap-4 py-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-900/20">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-7 w-7">
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-ink dark:text-white">{title || "Something went wrong"}</p>
            <p className="mt-1 text-sm text-muted">{description || "The request failed. Please try again."}</p>
          </div>
          {onAction && (
            <Button onClick={onAction} variant="secondary">
              {actionLabel || "Retry"}
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (state === "empty") {
    return (
      <div className={`rounded-2xl border border-gray-mid/40 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-gray-900 ${className}`}>
        <EmptyState
          title={title || "No items found"}
          description={description || "There is nothing to show yet."}
          action={onAction ? <Button onClick={onAction}>{actionLabel || "Refresh"}</Button> : null}
        />
      </div>
    );
  }

  if (state === "success") {
    return (
      <div className={`rounded-2xl border border-green-200 bg-white p-8 shadow-sm dark:border-green-900/30 dark:bg-gray-900 ${className}`}>
        <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-900/20">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
              <path d="m5 13 4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-ink dark:text-white">{title || "Done"}</p>
            <p className="mt-1 text-sm text-muted">{description || "The action completed successfully."}</p>
          </div>
        </div>
      </div>
    );
  }

  return <div className={className}>{children}</div>;
}
