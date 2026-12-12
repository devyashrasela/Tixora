import apiClient from "./client.js";

export async function fetchUpcomingEvents() {
  const { data } = await apiClient.get("/api/events");
  return data;
}

export async function searchEvents(params) {
  const clean = {};
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      clean[key] = value;
    }
  });
  const { data } = await apiClient.get("/api/events/search", { params: clean });
  return data;
}

export async function createEvent(payload) {
  const { data } = await apiClient.post("/api/events", payload);
  return data;
}

export async function updateEvent(eventId, payload) {
  const { data } = await apiClient.put(`/api/events/${eventId}`, payload);
  return data;
}

export async function deleteEvent(eventId) {
  await apiClient.delete(`/api/events/${eventId}`);
}

export async function addEventSeats(eventId, seats) {
  const { data } = await apiClient.post(`/api/events/${eventId}/add-seats`, {
    seats,
  });
  return data;
}
