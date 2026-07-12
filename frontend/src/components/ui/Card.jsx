export default function Card({ className = "", children, ...props }) {
  return (
    <div
      className={`rounded-2xl bg-cream shadow-[0_4px_20px_rgba(0,0,0,0.06)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
