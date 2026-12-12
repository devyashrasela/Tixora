export default function Skeleton({ className = "h-6 w-full" }) {
  return <div className={`animate-pulse rounded-xl bg-white/15 ${className}`} />;
}
