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

describe("HomePage search debounce", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("waits for the latest search text before requesting results", async () => {
    vi.useFakeTimers();
    fetchUpcomingEvents.mockResolvedValue([]);
    searchEvents.mockResolvedValue([]);

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    await act(async () => {
      await Promise.resolve();
    });

    const searchInput = screen.getByLabelText("Search events");
    await act(async () => {
      fireEvent.change(searchInput, {
        target: { value: "Jazz" },
      });
      await Promise.resolve();
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    expect(searchEvents).toHaveBeenCalledTimes(1);
    expect(searchEvents).toHaveBeenLastCalledWith(
      expect.objectContaining({ q: "Jazz" })
    );

    searchEvents.mockClear();
    await act(async () => {
      fireEvent.change(searchInput, {
        target: { value: "Jazz night" },
      });
      await Promise.resolve();
    });

    expect(searchEvents).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(299);
    });
    expect(searchEvents).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(searchEvents).toHaveBeenCalledTimes(1);
    expect(searchEvents).toHaveBeenLastCalledWith(
      expect.objectContaining({ q: "Jazz night" })
    );
  });
});
