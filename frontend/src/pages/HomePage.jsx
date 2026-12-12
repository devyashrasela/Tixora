import { useMemo, useState } from "react";
import TopBar from "../components/layout/TopBar.jsx";
import Footer from "../components/layout/Footer.jsx";
import HeroSection from "../components/home/HeroSection.jsx";
import FaqAccordion from "../components/home/FaqAccordion.jsx";
import EventCarousel from "../components/events/EventCarousel.jsx";
import EventGrid from "../components/events/EventGrid.jsx";
import BookTicketsModal from "../components/events/BookTicketsModal.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import GlassCard from "../components/ui/GlassCard.jsx";
import Button from "../components/ui/Button.jsx";
import Toast from "../components/ui/Toast.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useDebounce } from "../hooks/useDebounce.js";
import { EMPTY_FILTERS, hasActiveFilters, useEvents } from "../hooks/useEvents.js";
import { EVENT_CATEGORIES } from "../utils/eventStatus.js";

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const debouncedQ = useDebounce(filters.q, 300);

  const effectiveFilters = useMemo(
    () => ({ ...filters, q: debouncedQ }),
    [filters, debouncedQ]
  );

  const { events, loading, slowNotice, error, reload } = useEvents(
    isAuthenticated,
    effectiveFilters
  );

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [toast, setToast] = useState(null);

  const filtering = hasActiveFilters(effectiveFilters);

  const groupedByCategory = useMemo(() => {
    const groups = {};
    EVENT_CATEGORIES.forEach((c) => {
      groups[c.value] = [];
    });
    events.forEach((ev) => {
      if (groups[ev.category]) {
        groups[ev.category].push(ev);
      }
    });
    return groups;
  }, [events]);

  function handleClearFilters() {
    setFilters(EMPTY_FILTERS);
  }

  function handleBooked() {
    setSelectedEvent(null);
    setToast({
      type: "success",
      message: "Booking confirmed! View your ticket stub in My bookings.",
    });
    reload();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        filters={filters}
        onFiltersChange={setFilters}
        onClearFilters={handleClearFilters}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-12 px-4 py-8 sm:px-6">
        {!isAuthenticated ? (
          <HeroSection />
        ) : loading ? (
          <div className="space-y-4">
            {slowNotice && (
              <GlassCard className="px-4 py-3 text-xs text-amber-200">
                Server is waking up — this may take up to a minute on free-tier hosting.
              </GlassCard>
            )}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-64" />
              ))}
            </div>
          </div>
        ) : error ? (
          <GlassCard className="p-6 text-center">
            <p className="text-sm text-rose-200">{error}</p>
            <Button className="mt-4" size="sm" onClick={reload}>
              Retry
            </Button>
          </GlassCard>
        ) : filtering ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-white">
                Search results ({events.length})
              </h1>
              <Button size="sm" variant="secondary" onClick={handleClearFilters}>
                Clear filters
              </Button>
            </div>
            <EventGrid
              events={events}
              onBook={setSelectedEvent}
              onClearFilters={handleClearFilters}
            />
          </section>
        ) : (
          <div className="space-y-10">
            <EventCarousel
              title="Upcoming events"
              events={events}
              onBook={setSelectedEvent}
            />
            {EVENT_CATEGORIES.map((cat) => (
              <EventCarousel
                key={cat.value}
                title={cat.label}
                events={groupedByCategory[cat.value]}
                onBook={setSelectedEvent}
              />
            ))}
          </div>
        )}

        <FaqAccordion />
      </main>

      <Footer />

      <BookTicketsModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onBooked={handleBooked}
      />

      <Toast
        message={toast?.message}
        type={toast?.type}
        onDismiss={() => setToast(null)}
      />
    </div>
  );
}
