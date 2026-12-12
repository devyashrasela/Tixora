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
        <label htmlFor={id} className="block text-sm font-semibold text-ink">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-ink placeholder-mute transition focus:border-brand focus:outline-none ${
          error ? "border-rose-600" : "border-line"
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs font-medium text-rose-700">{error}</p>}
    </div>
  );
}
