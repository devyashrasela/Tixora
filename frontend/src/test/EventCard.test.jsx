import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import EventCard from "../components/events/EventCard.jsx";
import { getSellingFastEvents } from "../utils/eventStatus.js";

const baseEvent = {
  id: "evt-1",
  event_code: "TIX-01",
  name: "Aurora Synth Night",
  venue: "District Hall",
  category: "concert",
  starts_at: "2027-06-15T20:00:00Z",
  ticket_price: "1499.00",
  seats_available: 25,
  has_started: false,
  is_sold_out: false,
};

describe("EventCard", () => {
  it("shows emerald seats badge and enables Book when > 20 seats left", () => {
    const onBook = vi.fn();
    render(<EventCard event={baseEvent} onBook={onBook} />);

    const badge = screen.getByText("25 seats left");
    expect(badge.className).toContain("bg-emerald-700");

    const btn = screen.getByRole("button", { name: /book/i });
    expect(btn).toBeEnabled();
    fireEvent.click(btn);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
  });

  it("shows amber 'Only N left' badge when 1..20 seats remain", () => {
    render(
      <EventCard
        event={{ ...baseEvent, seats_available: 12 }}
        onBook={vi.fn()}
      />
    );

    const badge = screen.getByText("Only 12 left");
    expect(badge.className).toContain("bg-amber-400");
    expect(badge.className).toContain("text-ink");
  });

  it("disables Book button and shows rose 'Sold out' badge when sold out", () => {
    render(
      <EventCard
        event={{ ...baseEvent, seats_available: 0, is_sold_out: true }}
        onBook={vi.fn()}
      />
    );

    const btn = screen.getByRole("button", { name: /sold out/i });
    expect(btn).toBeDisabled();
    const badges = screen.getAllByText("Sold out");
    expect(badges.some((el) => el.className.includes("bg-rose-700"))).toBe(true);
  });

  it("disables Book button and shows slate 'Started' badge when started", () => {
    render(
      <EventCard
        event={{ ...baseEvent, has_started: true }}
        onBook={vi.fn()}
      />
    );

    const btn = screen.getByRole("button", { name: /started/i });
    expect(btn).toBeDisabled();
    const badges = screen.getAllByText("Started");
    expect(badges.some((el) => el.className.includes("bg-slate-600"))).toBe(true);
  });
});

describe("getSellingFastEvents", () => {
  it("keeps only upcoming events with 1..20 seats available", () => {
    const events = [
      { id: "1", seats_available: 25, has_started: false, is_sold_out: false },
      { id: "2", seats_available: 20, has_started: false, is_sold_out: false },
      { id: "3", seats_available: 1, has_started: false, is_sold_out: false },
      { id: "4", seats_available: 0, has_started: false, is_sold_out: true },
      { id: "5", seats_available: 5, has_started: true, is_sold_out: false },
    ];

    expect(getSellingFastEvents(events).map((e) => e.id)).toEqual(["2", "3"]);
  });
});
