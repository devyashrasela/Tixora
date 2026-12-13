import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import HomePage from "../pages/HomePage.jsx";
import { fetchUpcomingEvents, searchEvents } from "../api/eventsApi.js";

vi.mock("../api/eventsApi.js", () => ({
  fetchUpcomingEvents: vi.fn(),
  searchEvents: vi.fn(),
}));

vi.mock("../hooks/useAuth.js", () => ({
  useAuth: () => ({
    isAuthenticated: true,
    isAdmin: false,
    user: { name: "Test User", role: "user" },
    logout: vi.fn(),
  }),
}));

describe("HomePage loading transitions", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("keeps the previous view mounted while the next view transitions", async () => {
    vi.useFakeTimers();
    fetchUpcomingEvents.mockResolvedValue([]);

    let resolveSearch;
    searchEvents.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSearch = resolve;
        })
    );

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(
      screen.getByRole("heading", { name: "Upcoming events" })
    ).toBeInTheDocument();

    await act(async () => {
      fireEvent.change(screen.getByLabelText("Search events"), {
        target: { value: "Jazz" },
      });
      await vi.advanceTimersByTimeAsync(300);
    });

    expect(
      screen.getByRole("heading", { name: "Upcoming events" })
    ).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(180);
    });
    expect(
      screen.getByRole("status", { name: "Loading events" })
    ).toBeInTheDocument();

    await act(async () => {
      resolveSearch([]);
      await Promise.resolve();
    });
    expect(
      screen.getByRole("status", { name: "Loading events" })
    ).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(180);
    });
    expect(
      screen.queryByRole("status", { name: "Loading events" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Results (0)" })
    ).toBeInTheDocument();
  });
});
