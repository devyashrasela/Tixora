import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import EventCard from "./EventCard.jsx";

export default function EventCarousel({ title, events, onBook }) {
  const trackRef = useRef(null);

  if (!events?.length) return null;

  function scrollBy(offset) {
    trackRef.current?.scrollBy({ left: offset, behavior: "smooth" });
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight text-white">{title}</h2>
        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollBy(-340)}
            aria-label={`Scroll ${title} left`}
            className="rounded-pill border border-white/25 bg-white/10 p-2 text-white transition hover:bg-white/20"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(340)}
            aria-label={`Scroll ${title} right`}
            className="rounded-pill border border-white/25 bg-white/10 p-2 text-white transition hover:bg-white/20"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="scrollbar-none flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:auto-cols-[minmax(260px,1fr)] sm:grid-flow-col"
      >
        {events.map((event) => (
          <EventCard key={event.id} event={event} onBook={onBook} />
        ))}
      </div>
    </section>
  );
}
