import { useMemo, useState } from "react";
import TopBar from "../components/layout/TopBar.jsx";
import Footer from "../components/layout/Footer.jsx";
import HeroSection from "../components/home/HeroSection.jsx";
import FaqAccordion from "../components/home/FaqAccordion.jsx";
import EventCarousel from "../components/events/EventCarousel.jsx";
import BookTicketsModal from "../components/events/BookTicketsModal.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";
import Toast from "../components/ui/Toast.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useDebounce } from "../hooks/useDebounce.js";
import { EMPTY_FILTERS, hasActiveFilters, useEvents } from "../hooks/useEvents.js";
import { getSellingFastEvents } from "../utils/eventStatus.js";

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const debouncedQ = useDebounce(filters.q, 300);

  const effectiveFilters = useMemo(
    () => ({ ...filters, q: debouncedQ }),
    [
      debouncedQ,
      filters.category,
      filters.venue,
      filters.date_from,
      filters.date_to,
      filters.min_price,
      filters.max_price,
    ]
  );

  const { events, loading, slowNotice, error, reload } = useEvents(
    isAuthenticated,
    effectiveFilters
  );

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [toast, setToast] = useState(null);

  const filtering = hasActiveFilters(effectiveFilters);
  const sellingFast = useMemo(() => getSellingFastEvents(events), [events]);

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

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 py-10 sm:px-6">
        {!isAuthenticated ? (
          <HeroSection />
        ) : loading ? (
          <div className="space-y-4">
            {slowNotice && (
              <Card className="px-4 py-3 text-xs text-amber-800">
                Server is waking up — this may take up to a minute on free-tier hosting.
              </Card>
            )}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-72" />
              ))}
            </div>
          </div>
        ) : error ? (
          <Card className="p-6 text-center">
            <p className="text-sm text-rose-700">{error}</p>
            <Button className="mt-4" size="sm" onClick={reload}>
              Retry
            </Button>
          </Card>
        ) : (
          <div className="space-y-14">
            <EventCarousel
              title={filtering ? `Results (${events.length})` : "Upcoming events"}
              events={events}
              onBook={setSelectedEvent}
            />
            {sellingFast.length > 0 && (
              <EventCarousel
                title="Selling fast"
                events={sellingFast}
                onBook={setSelectedEvent}
              />
            )}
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
