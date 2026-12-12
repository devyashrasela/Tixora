import Card from "./Card.jsx";

export default function EmptyState({ title, description, action }) {
  return (
    <Card className="p-8 text-center">
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      {description && <p className="mt-1.5 text-sm text-mute">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </Card>
  );
}
