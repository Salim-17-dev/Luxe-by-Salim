const VARIANTS = {
  primary:
    "bg-[#D4AF37] text-black shadow-[0_4px_14px_rgba(212,175,55,0.35)] hover:bg-[#b8962e] hover:shadow-[0_6px_20px_rgba(212,175,55,0.45)] hover:-translate-y-0.5",
  secondary: "border border-[#D4AF37]/50 bg-white text-ink hover:border-[#D4AF37] hover:bg-[#D4AF37]/5",
  ghost: "text-ink hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/10",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

const SIZES = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-2.5 text-sm",
  lg: "px-8 py-3.5 text-base",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  isLoading = false,
  className = "",
  children,
  disabled,
  ...props
}) {
  return (
    <Component
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide transition-all duration-300 ease-out disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </Component>
  );
}
