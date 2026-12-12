import { MapPin, Ticket } from "lucide-react";
import GlassCard from "../ui/GlassCard.jsx";
import Button from "../ui/Button.jsx";
import CategoryCover from "./CategoryCover.jsx";
import { formatCurrency, formatDateBadge, formatEventDate } from "../../utils/format.js";
import { getBookButtonState } from "../../utils/eventStatus.js";

export default function EventCard({ event, onBook }) {
  const { month, day } = formatDateBadge(event.starts_at);
  const bookState = getBookButtonState(event);

  return (
    <GlassCard
      as="article"
      className="flex w-72 shrink-0 snap-start flex-col overflow-hidden transition hover:border-white/40 sm:w-auto"
    >
      <div className="relative">
        <CategoryCover category={event.category} className="h-36 w-full" />
        <div className="absolute right-3 top-3 rounded-xl bg-black/55 px-2.5 py-1 text-center leading-tight">
          <div className="text-[10px] font-bold tracking-wider text-white/80">
            {month}
          </div>
          <div className="text-base font-extrabold text-white">{day}</div>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="line-clamp-1 text-base font-bold text-white">
            {event.name}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-white/75">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{event.venue}</span>
          </p>
          <p className="mt-1 text-xs text-white/65">
            {formatEventDate(event.starts_at)}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/15 pt-3">
          <div>
            <span className="inline-block rounded-pill bg-white/15 px-2.5 py-0.5 text-xs font-bold text-white">
              {formatCurrency(event.ticket_price)}
            </span>
            <p className="mt-1 flex items-center gap-1 text-[11px] text-white/70">
              <Ticket className="h-3 w-3" />
              {event.seats_available} left
            </p>
          </div>

          <Button
            size="sm"
            disabled={bookState.disabled}
            onClick={() => onBook(event)}
          >
            {bookState.label}
          </Button>
        </div>
      </div>
    </GlassCard>
  );
}
