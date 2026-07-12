export default function Spinner({ className = "" }) {
  return (
    <div
      className={`h-8 w-8 animate-spin rounded-full border-4 border-blush-dark border-t-violet ${className}`}
    />
  );
}
