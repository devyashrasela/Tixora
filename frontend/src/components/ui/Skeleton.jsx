export default function Skeleton({ className = "h-6 w-full" }) {
  return <div className={`animate-pulse rounded-2xl bg-brand-tint/80 ${className}`} />;
}
