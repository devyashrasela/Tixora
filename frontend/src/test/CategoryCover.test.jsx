import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import CategoryCover from "../components/events/CategoryCover.jsx";

describe("CategoryCover", () => {
  it("uses neutral artwork and keeps the category chip for unknown categories", () => {
    const { container } = render(
      <CategoryCover
        category="workshop"
        startsAt="2027-06-15T20:00:00Z"
      />
    );

    expect(container.firstChild.className).toContain(
      "from-slate-500 via-slate-700 to-slate-900"
    );
    expect(screen.getByText("🎟️")).toBeInTheDocument();
    expect(screen.getByText("workshop")).toBeInTheDocument();
  });
});
