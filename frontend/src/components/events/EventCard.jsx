import { MapPin, Ticket } from "lucide-react";
import Card from "../ui/Card.jsx";
import Button from "../ui/Button.jsx";
import CategoryCover from "./CategoryCover.jsx";
import { formatCurrency, formatWeekdayTime } from "../../utils/format.js";
import { getBookButtonState, getSeatBadge } from "../../utils/eventStatus.js";

export default function EventCard({ event, onBook }) {
  const bookState = getBookButtonState(event);
  const badge = getSeatBadge(event);

  return (
    <Card
      as="article"
      className="flex w-72 shrink-0 snap-start flex-col overflow-hidden"
    >
      <CategoryCover category={event.category} startsAt={event.starts_at} />

      <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
        <div className="space-y-2.5">
          <h3 className="truncate text-lg font-bold text-ink">{event.name}</h3>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-md px-2 py-0.5 text-sm font-bold ${badge.className}`}
            >
              {badge.text}
            </span>
            <span className="text-sm text-mute">
              {formatWeekdayTime(event.starts_at)}
            </span>
          </div>

          <p className="flex items-center gap-1.5 truncate text-sm text-mute">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{event.venue}</span>
          </p>
        </div>

        <div className="space-y-3 pt-1">
          <p className="inline-flex items-center gap-2 rounded-full bg-brand-tint px-3 py-1.5 text-sm font-bold text-brand">
            <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formatCurrency(event.ticket_price)} per ticket</span>
          </p>

          <Button
            className="w-full py-2.5 text-sm"
            disabled={bookState.disabled}
            onClick={() => onBook(event)}
          >
            {bookState.label}
          </Button>
        </div>
      </div>
    </Card>
  );
}
