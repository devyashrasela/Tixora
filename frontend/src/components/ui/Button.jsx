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
      "bg-brand text-white hover:bg-brand-dark disabled:bg-slate-200 disabled:text-slate-500",
    secondary:
      "border border-brand bg-white text-brand hover:bg-brand-tint disabled:opacity-40",
    outline:
      "border border-line bg-white text-ink hover:bg-brand-tint disabled:opacity-40",
    danger:
      "bg-rose-700 text-white hover:bg-rose-800 disabled:opacity-40",
    ghost:
      "bg-transparent text-ink hover:bg-brand-tint hover:text-brand disabled:opacity-40",
  };

  const sizes = {
    sm: "px-3.5 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-7 py-3 text-base",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
