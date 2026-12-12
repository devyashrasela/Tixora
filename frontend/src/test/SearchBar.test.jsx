import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import SearchBar from "../components/search/SearchBar.jsx";
import CategoryTabs from "../components/search/CategoryTabs.jsx";

describe("SearchBar and FilterPopover", () => {
  const emptyFilters = {
    q: "",
    category: "",
    venue: "",
    date_from: "",
    date_to: "",
    min_price: "",
    max_price: "",
  };

  it("updates category and search query filters", () => {
    const onChange = vi.fn();
    render(
      <SearchBar filters={emptyFilters} onChange={onChange} onClear={vi.fn()} />
    );

    fireEvent.change(screen.getByLabelText(/category/i), {
      target: { value: "concert" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ category: "concert" })
    );

    fireEvent.change(screen.getByLabelText(/search events/i), {
      target: { value: "Jazz" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ q: "Jazz" })
    );
  });

  it("opens filter popover and updates venue, date range, and price filters", () => {
    const onChange = vi.fn();
    const onClear = vi.fn();
    render(
      <SearchBar filters={emptyFilters} onChange={onChange} onClear={onClear} />
    );

    fireEvent.click(screen.getByRole("button", { name: /more filters/i }));

    fireEvent.change(screen.getByLabelText(/venue/i), {
      target: { value: "Skyline Arena" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ venue: "Skyline Arena" })
    );

    fireEvent.change(screen.getByLabelText(/from date/i), {
      target: { value: "2027-01-10" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ date_from: "2027-01-10" })
    );

    fireEvent.change(screen.getByLabelText(/min price/i), {
      target: { value: "500" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ min_price: "500" })
    );

    fireEvent.click(screen.getByRole("button", { name: /clear filters/i }));
    expect(onClear).toHaveBeenCalled();
  });
});

describe("CategoryTabs", () => {
  it("renders all five category tabs and selects category on click", () => {
    const onSelect = vi.fn();
    render(<CategoryTabs activeCategory="" onSelect={onSelect} />);

    const concertsTab = screen.getByRole("button", { name: "Concerts" });
    fireEvent.click(concertsTab);
    expect(onSelect).toHaveBeenCalledWith("concert");

    const allTab = screen.getByRole("button", { name: "All events" });
    expect(allTab).toHaveAttribute("aria-current", "true");
  });
});
