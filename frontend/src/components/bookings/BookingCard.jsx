export default function BookingCard({ booking, onViewDetails, onCancel }) {
  return <div data-testid="booking-card">{booking?.event?.name}</div>;
}
