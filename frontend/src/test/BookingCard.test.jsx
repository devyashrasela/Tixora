import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import BookingCard from "../components/bookings/BookingCard.jsx";

const baseBooking = {
  id: "bk-1",
  user_id: "u-1",
  event_id: "evt-1",
  tickets: 2,
  total_price: "98.00",
  booked_at: "2026-12-01T10:00:00Z",
  status: "confirmed",
  cancelled_at: null,
  can_cancel: true,
  event: {
    id: "evt-1",
    event_code: "TIX-01",
    name: "Aurora Synth Night",
    venue: "District Hall",
    category: "concert",
    starts_at: "2027-06-15T20:00:00Z",
    ticket_price: "49.00",
  },
};

describe("BookingCard", () => {
  it("shows Cancel button when can_cancel is true", () => {
    const onCancel = vi.fn();
    render(
      <BookingCard
        booking={baseBooking}
        onViewDetails={vi.fn()}
        onCancel={onCancel}
      />
    );

    const cancelBtn = screen.getByRole("button", { name: /cancel/i });
    expect(cancelBtn).toBeInTheDocument();
    fireEvent.click(cancelBtn);
    expect(onCancel).toHaveBeenCalledWith(baseBooking);
  });

  it("hides Cancel button when can_cancel is false", () => {
    render(
      <BookingCard
        booking={{ ...baseBooking, status: "cancelled", can_cancel: false }}
        onViewDetails={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(
      screen.queryByRole("button", { name: /cancel/i })
    ).not.toBeInTheDocument();
  });
});
