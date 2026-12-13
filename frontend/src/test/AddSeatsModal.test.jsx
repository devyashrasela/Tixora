import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AddSeatsModal from "../components/admin/AddSeatsModal.jsx";

describe("AddSeatsModal", () => {
  it("allows adding seats up to the PostgreSQL INTEGER capacity", async () => {
    const event = { id: "event-1", name: "Creative workshop", seats_available: 10 };
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const maxSeatsToAdd = 2_147_483_647 - event.seats_available;
    render(
      <AddSeatsModal
        event={event}
        onClose={vi.fn()}
        onConfirm={onConfirm}
      />
    );

    const seatsInput = screen.getByLabelText("Seats to add");
    fireEvent.change(seatsInput, {
      target: { value: String(maxSeatsToAdd) },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add seats" }));

    await waitFor(() =>
      expect(onConfirm).toHaveBeenCalledWith(event.id, maxSeatsToAdd)
    );
    expect(seatsInput).toHaveAttribute("max", String(maxSeatsToAdd));
  });
});
