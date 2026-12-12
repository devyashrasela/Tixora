export default function Input({
  label,
  id,
  error,
  className = "",
  ...props
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-white/80">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full rounded-xl border bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder-white/45 transition focus:border-white focus:outline-none ${
          error ? "border-rose-400" : "border-white/20"
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs font-medium text-rose-300">{error}</p>}
    </div>
  );
}
