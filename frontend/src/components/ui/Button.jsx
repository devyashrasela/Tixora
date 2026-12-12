export default function Button({
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  type = "button",
  children,
  ...props
}) {
  const variants = {
    primary:
      "bg-white text-aurora-ink hover:bg-white/90 disabled:bg-white/30 disabled:text-white/60",
    secondary:
      "bg-white/15 text-white border border-white/25 hover:bg-white/25 disabled:opacity-40",
    danger:
      "bg-rose-500/90 text-white hover:bg-rose-500 disabled:opacity-40",
    ghost:
      "bg-transparent text-white/85 hover:bg-white/10 hover:text-white disabled:opacity-40",
  };

  const sizes = {
    sm: "px-3.5 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-6 py-3 text-base",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-pill font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-white disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
