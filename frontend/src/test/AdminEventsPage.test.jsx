import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext.jsx";
import * as eventsApi from "../api/eventsApi.js";
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from "../api/client.js";
import AdminEventsPage from "../pages/AdminEventsPage.jsx";

describe("AdminEventsPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.setItem(TOKEN_STORAGE_KEY, "admin-token");
    localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({
        id: "admin-1",
        name: "Admin",
        email: "admin@example.com",
        role: "admin",
      })
    );
  });

  it("allows an admin to create an event from the empty state", async () => {
    const fetchEvents = vi
      .spyOn(eventsApi, "fetchUpcomingEvents")
      .mockResolvedValue([]);
    const createEvent = vi
      .spyOn(eventsApi, "createEvent")
      .mockResolvedValue({ id: "event-1" });

    render(
      <MemoryRouter>
        <AuthProvider>
          <AdminEventsPage />
        </AuthProvider>
      </MemoryRouter>
    );

    const addEventButtons = await screen.findAllByRole("button", {
      name: "Add event",
    });
    fireEvent.click(addEventButtons[0]);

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
    fireEvent.click(screen.getByRole("button", { name: "Create event" }));

    await waitFor(() =>
      expect(createEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          event_code: "WORKSHOP-2027",
          name: "Creative workshop",
          venue: "Bengaluru",
          category: "concert",
          seats_available: 100,
        })
      )
    );
    expect(await screen.findByText("Event created.")).toBeInTheDocument();
    expect(fetchEvents).toHaveBeenCalledTimes(2);
  });
});
