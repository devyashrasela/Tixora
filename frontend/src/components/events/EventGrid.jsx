import EventCard from "./EventCard.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Button from "../ui/Button.jsx";

export default function EventGrid({ events, onBook, onClearFilters }) {
  if (!events?.length) {
    return (
      <EmptyState
        title="No matching events"
        description="Try adjusting your search query, category, dates, or price range."
        action={
          onClearFilters && (
            <Button variant="secondary" onClick={onClearFilters}>
              Clear filters
            </Button>
          )
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {events.map((event) => (
        <EventCard key={event.id} event={event} onBook={onBook} />
      ))}
    </div>
  );
}
