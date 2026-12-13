export default function Select({
  label,
  id,
  options = [],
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
      <select
        id={id}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-ink transition-[border-color,box-shadow] focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none ${
          error ? "border-rose-600" : "border-line"
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs font-medium text-rose-700">{error}</p>}
    </div>
  );
}
