import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import EventCard from "./EventCard.jsx";

export default function EventCarousel({
  title,
  events,
  onBook,
  emptyMessage = "No events match. Try clearing your filters.",
}) {
  const trackRef = useRef(null);
  const [navState, setNavState] = useState({
    overflows: false,
    pages: 1,
    currentPage: 0,
    canPrev: false,
    canNext: false,
  });

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const overflows = max > 4 && el.clientWidth > 0;
    const pages = overflows
      ? Math.max(1, Math.ceil(el.scrollWidth / el.clientWidth - 0.05))
      : 1;
    const currentPage = overflows
      ? Math.round((el.scrollLeft / max) * (pages - 1))
      : 0;
    setNavState({
      overflows,
      pages,
      currentPage,
      canPrev: el.scrollLeft >= 4,
      canNext: el.scrollLeft < max - 4,
    });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, events]);

  function scrollByDirection(dir) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir * Math.max(280, el.clientWidth * 0.9),
      behavior: "smooth",
    });
  }

  return (
    <section className="space-y-5">
      <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        {title}
      </h2>

      {!events?.length ? (
        <p className="py-6 text-mute">{emptyMessage}</p>
      ) : (
        <>
          <div
            ref={trackRef}
            data-testid="carousel-track"
            onScroll={measure}
            className="scrollbar-none flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2"
          >
            {events.map((event) => (
              <EventCard key={event.id} event={event} onBook={onBook} />
            ))}
          </div>

          {navState.overflows && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Scroll left"
                disabled={!navState.canPrev}
                onClick={() => scrollByDirection(-1)}
                className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-ink transition hover:bg-brand-tint disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2" aria-hidden="true">
                {Array.from({ length: navState.pages }, (_, i) => (
                  <span
                    key={i}
                    className={`h-2 rounded-full transition-[width,background-color] ${
                      i === navState.currentPage
                        ? "w-6 bg-ink"
                        : "w-2 bg-slate-300"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                aria-label="Scroll right"
                disabled={!navState.canNext}
                onClick={() => scrollByDirection(1)}
                className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-ink transition hover:bg-brand-tint disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
