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

  it("allows an admin to edit an event without changing its seat inventory", async () => {
    const event = {
      id: "event-1",
      event_code: "WORKSHOP-2027",
      name: "Creative workshop",
      venue: "Bengaluru",
      category: "conference",
      starts_at: "2027-06-15T20:00:00Z",
      ticket_price: "25.00",
      seats_available: 85,
      is_sold_out: false,
    };
    const fetchEvents = vi
      .spyOn(eventsApi, "fetchUpcomingEvents")
      .mockResolvedValue([event]);
    const updateEvent = vi
      .spyOn(eventsApi, "updateEvent")
      .mockResolvedValue({ ...event, name: "Updated workshop" });

    render(
      <MemoryRouter>
        <AuthProvider>
          <AdminEventsPage />
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.click(
      await screen.findByRole("button", { name: "Edit Creative workshop" })
    );
    fireEvent.change(screen.getByLabelText("Event name"), {
      target: { value: "Updated workshop" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(updateEvent).toHaveBeenCalledWith(
        event.id,
        expect.objectContaining({ name: "Updated workshop" })
      )
    );
    expect(updateEvent.mock.calls[0][1]).not.toHaveProperty("seats_available");
    expect(await screen.findByText("Event updated.")).toBeInTheDocument();
    expect(fetchEvents).toHaveBeenCalledTimes(2);
  });

  it("allows an admin to add seats to an event", async () => {
    const event = {
      id: "event-1",
      event_code: "WORKSHOP-2027",
      name: "Creative workshop",
      venue: "Bengaluru",
      category: "conference",
      starts_at: "2027-06-15T20:00:00Z",
      ticket_price: "25.00",
      seats_available: 85,
      is_sold_out: false,
    };
    const fetchEvents = vi
      .spyOn(eventsApi, "fetchUpcomingEvents")
      .mockResolvedValue([event]);
    const addEventSeats = vi
      .spyOn(eventsApi, "addEventSeats")
      .mockResolvedValue({ ...event, seats_available: 110 });

    render(
      <MemoryRouter>
        <AuthProvider>
          <AdminEventsPage />
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Add seats to Creative workshop",
      })
    );
    fireEvent.click(screen.getByRole("button", { name: "Add seats" }));

    await waitFor(() =>
      expect(addEventSeats).toHaveBeenCalledWith(event.id, 25)
    );
    expect(await screen.findByText("Added 25 seats.")).toBeInTheDocument();
    expect(fetchEvents).toHaveBeenCalledTimes(2);
  });

  it("allows an admin to delete an event after confirmation", async () => {
    const event = {
      id: "event-1",
      event_code: "WORKSHOP-2027",
      name: "Creative workshop",
      venue: "Bengaluru",
      category: "conference",
      starts_at: "2027-06-15T20:00:00Z",
      ticket_price: "25.00",
      seats_available: 85,
      is_sold_out: false,
    };
    const fetchEvents = vi
      .spyOn(eventsApi, "fetchUpcomingEvents")
      .mockResolvedValue([event]);
    const deleteEvent = vi
      .spyOn(eventsApi, "deleteEvent")
      .mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <AuthProvider>
          <AdminEventsPage />
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.click(
      await screen.findByRole("button", { name: "Delete Creative workshop" })
    );
    fireEvent.click(screen.getByRole("button", { name: "Delete event" }));

    await waitFor(() => expect(deleteEvent).toHaveBeenCalledWith(event.id));
    expect(await screen.findByText("Event deleted.")).toBeInTheDocument();
    expect(fetchEvents).toHaveBeenCalledTimes(2);
  });
});
