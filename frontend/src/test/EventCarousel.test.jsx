import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import EventCarousel from "../components/events/EventCarousel.jsx";

const sampleEvents = [
  {
    id: "e1",
    name: "Event One",
    venue: "Venue A",
    category: "concert",
    starts_at: "2027-06-15T20:00:00Z",
    ticket_price: "999.00",
    seats_available: 10,
    has_started: false,
    is_sold_out: false,
  },
  {
    id: "e2",
    name: "Event Two",
    venue: "Venue B",
    category: "sports",
    starts_at: "2027-06-16T20:00:00Z",
    ticket_price: "499.00",
    seats_available: 50,
    has_started: false,
    is_sold_out: false,
  },
];

describe("EventCarousel controls", () => {
  it("disables previous button at start and next button at end when overflowing", () => {
    const { container } = render(
      <EventCarousel title="Upcoming events" events={sampleEvents} onBook={vi.fn()} />
    );

    const track = container.querySelector('[data-testid="carousel-track"]');
    Object.defineProperty(track, "clientWidth", { value: 300, configurable: true });
    Object.defineProperty(track, "scrollWidth", { value: 900, configurable: true });
    Object.defineProperty(track, "scrollLeft", {
      value: 0,
      writable: true,
      configurable: true,
    });

    fireEvent(window, new Event("resize"));

    const prevBtn = screen.getByRole("button", { name: /scroll left/i });
    const nextBtn = screen.getByRole("button", { name: /scroll right/i });
    expect(prevBtn).toBeDisabled();
    expect(nextBtn).toBeEnabled();

    track.scrollLeft = 600;
    fireEvent.scroll(track);

    expect(prevBtn).toBeEnabled();
    expect(nextBtn).toBeDisabled();
  });
});
