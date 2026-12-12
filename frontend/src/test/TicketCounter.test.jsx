import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TicketCounter from "../components/events/TicketCounter.jsx";

describe("TicketCounter", () => {
  it("disables decrement at 1 and increment at max seats", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <TicketCounter value={1} max={3} onChange={onChange} />
    );

    const dec = screen.getByRole("button", { name: /decrease/i });
    const inc = screen.getByRole("button", { name: /increase/i });
    expect(dec).toBeDisabled();
    expect(inc).toBeEnabled();

    fireEvent.click(inc);
    expect(onChange).toHaveBeenCalledWith(2);

    rerender(<TicketCounter value={3} max={3} onChange={onChange} />);
    expect(screen.getByRole("button", { name: /increase/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /decrease/i })).toBeEnabled();
  });
});
