import GlassCard from "./GlassCard.jsx";

export default function EmptyState({ title, description, action }) {
  return (
    <GlassCard className="p-8 text-center">
      <h3 className="text-lg font-bold text-white">{title}</h3>
      {description && <p className="mt-1.5 text-sm text-white/75">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </GlassCard>
  );
}
