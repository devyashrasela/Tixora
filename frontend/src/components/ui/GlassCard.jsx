export default function GlassCard({
  as: Component = "div",
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`tixora-glass rounded-card shadow-xl shadow-black/20 ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
