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
        <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-white/80">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full rounded-xl border bg-black/35 px-3.5 py-2.5 text-sm text-white transition focus:border-white focus:outline-none ${
          error ? "border-rose-400" : "border-white/20"
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-slate-900 text-white">
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs font-medium text-rose-300">{error}</p>}
    </div>
  );
}
