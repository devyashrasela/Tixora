import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import EventCard from "../components/events/EventCard.jsx";

const baseEvent = {
  id: "evt-1",
  event_code: "TIX-01",
  name: "Aurora Synth Night",
  venue: "District Hall",
  category: "concert",
  starts_at: "2027-06-15T20:00:00Z",
  ticket_price: "49.00",
  seats_available: 25,
  has_started: false,
  is_sold_out: false,
};

describe("EventCard", () => {
  it("enables Book button when event is upcoming and has seats", () => {
    const onBook = vi.fn();
    render(<EventCard event={baseEvent} onBook={onBook} />);

    const btn = screen.getByRole("button", { name: /book/i });
    expect(btn).toBeEnabled();
    fireEvent.click(btn);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
  });

  it("disables Book button with 'Sold out' label when sold out", () => {
    render(
      <EventCard
        event={{ ...baseEvent, seats_available: 0, is_sold_out: true }}
        onBook={vi.fn()}
      />
    );

    const btn = screen.getByRole("button", { name: /sold out/i });
    expect(btn).toBeDisabled();
  });

  it("disables Book button with 'Started' label when event has started", () => {
    render(
      <EventCard
        event={{ ...baseEvent, has_started: true }}
        onBook={vi.fn()}
      />
    );

    const btn = screen.getByRole("button", { name: /started/i });
    expect(btn).toBeDisabled();
  });
});
