export default function EventCard({ event, onBook }) {
  return <div data-testid="event-card">{event?.name}</div>;
}
