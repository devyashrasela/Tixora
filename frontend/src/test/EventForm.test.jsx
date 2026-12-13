import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import EventForm from "../components/admin/EventForm.jsx";

const categorySuggestions = [
  "concert",
  "conference",
  "sports",
  "theatre",
];

function fillRequiredFields() {
  fireEvent.change(screen.getByLabelText("Event code"), {
    target: { value: "WORKSHOP-2027" },
  });
  fireEvent.change(screen.getByLabelText("Event name"), {
    target: { value: "Creative workshop" },
  });
  fireEvent.change(screen.getByLabelText("Venue"), {
    target: { value: "Bengaluru" },
  });
  fireEvent.change(screen.getByLabelText("Starts at"), {
    target: { value: "2027-06-15T20:00" },
  });
}

describe("EventForm category", () => {
  it("is a free-text input with the four known categories as suggestions", () => {
    const { container } = render(
      <EventForm
        isOpen
        initialEvent={null}
        onClose={vi.fn()}
        onSave={vi.fn()}
      />
    );

    const categoryInput = screen.getByLabelText("Category");
    expect(categoryInput.tagName).toBe("INPUT");
    expect(categoryInput).toHaveAttribute("list", "event-category-suggestions");
    expect(
      Array.from(
        container.querySelectorAll("#event-category-suggestions option")
      ).map((option) => option.value)
    ).toEqual(categorySuggestions);
  });

  it.each(["", "x".repeat(51)])(
    "rejects a category that is empty or over 50 characters",
    async (category) => {
      const onSave = vi.fn();
      render(
        <EventForm
          isOpen
          initialEvent={null}
          onClose={vi.fn()}
          onSave={onSave}
        />
      );
      fillRequiredFields();
      fireEvent.change(screen.getByLabelText("Category"), {
        target: { value: category },
      });

      fireEvent.click(screen.getByRole("button", { name: "Create event" }));

      expect(
        await screen.findByText(
          "Category must be between 1 and 50 characters."
        )
      ).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();
    }
  );
});

describe("EventForm initial seats", () => {
  it("rejects an empty seat count", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(
      <EventForm
        isOpen
        initialEvent={null}
        onClose={vi.fn()}
        onSave={onSave}
      />
    );
    fillRequiredFields();
    fireEvent.change(screen.getByLabelText("Initial seats"), {
      target: { value: "" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create event" }));

    expect(
      await screen.findByText(
        "Seats must be a whole number between 0 and 2,147,483,647."
      )
    ).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("allows the PostgreSQL INTEGER maximum", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(
      <EventForm
        isOpen
        initialEvent={null}
        onClose={vi.fn()}
        onSave={onSave}
      />
    );
    fillRequiredFields();
    fireEvent.change(screen.getByLabelText("Initial seats"), {
      target: { value: "2147483647" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create event" }));

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ seats_available: 2147483647 })
      )
    );
    expect(screen.getByLabelText("Initial seats")).toHaveAttribute(
      "max",
      "2147483647"
    );
  });
});
