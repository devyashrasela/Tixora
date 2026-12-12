export default function Spinner({ className = "h-5 w-5" }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-brand/25 border-t-brand ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}
