import GlassCard from "../ui/GlassCard.jsx";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import CategoryCover from "../events/CategoryCover.jsx";
import CancelBookingButton from "./CancelBookingButton.jsx";
import { formatCurrency, formatEventDate } from "../../utils/format.js";

export default function BookingCard({ booking, onViewDetails, onCancel }) {
  const isConfirmed = booking.status === "confirmed";
  const event = booking.event;

  return (
    <GlassCard className="flex flex-col overflow-hidden">
      <div className="flex gap-4 p-4">
        <CategoryCover
          category={event?.category}
          showLabel={false}
          className="h-24 w-24 shrink-0 rounded-xl"
        />

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 text-base font-bold text-white">
              {event?.name}
            </h3>
            <Badge tone={isConfirmed ? "success" : "danger"}>
              {isConfirmed ? "Booked" : "Cancelled"}
            </Badge>
          </div>
          <p className="truncate text-xs text-white/75">{event?.venue}</p>
          <p className="text-xs text-white/65">
            {formatEventDate(event?.starts_at)}
          </p>
          <p className="text-xs font-semibold text-white/90">
            {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"} &middot;{" "}
            {formatCurrency(booking.total_price)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-white/15 px-4 py-3">
        <CancelBookingButton
          canCancel={booking.can_cancel}
          onClick={() => onCancel(booking)}
        />
        <Button
          size="sm"
          variant="secondary"
          onClick={() => onViewDetails(booking)}
        >
          View details
        </Button>
      </div>
    </GlassCard>
  );
}
