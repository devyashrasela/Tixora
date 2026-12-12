import { Link } from "react-router-dom";
import BookingCard from "./BookingCard.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Button from "../ui/Button.jsx";

export default function BookingGrid({ bookings, onViewDetails, onCancel }) {
  if (!bookings?.length) {
    return (
      <EmptyState
        title="No bookings found"
        description="Explore upcoming events and grab your first tickets."
        action={
          <Link to="/">
            <Button>Browse events</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {bookings.map((booking) => (
        <BookingCard
          key={booking.id}
          booking={booking}
          onViewDetails={onViewDetails}
          onCancel={onCancel}
        />
      ))}
    </div>
  );
}
