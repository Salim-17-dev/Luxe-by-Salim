export default function EmptyState({ title, description, icon, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
      {icon ? (
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-lavender text-violet">
          {icon}
        </div>
      ) : (
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-lavender">
          <svg viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="1.5" className="h-8 w-8">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        </div>
      )}
      <div>
        <p className="font-display text-lg font-semibold text-ink">{title}</p>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
