import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import SearchBar from "../components/search/SearchBar.jsx";

describe("SearchBar", () => {
  it("updates category and search query filters", () => {
    const onChange = vi.fn();
    const filters = {
      q: "",
      category: "",
      venue: "",
      date_from: "",
      date_to: "",
      min_price: "",
      max_price: "",
    };

    render(<SearchBar filters={filters} onChange={onChange} onClear={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/category/i), {
      target: { value: "concert" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ category: "concert" })
    );

    fireEvent.change(screen.getByPlaceholderText(/search events/i), {
      target: { value: "Jazz" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ q: "Jazz" })
    );
  });
});
