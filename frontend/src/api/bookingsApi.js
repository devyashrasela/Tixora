import apiClient from "./client.js";

export async function bookTickets(eventId, tickets) {
  const { data } = await apiClient.post(`/api/events/${eventId}/book`, {
    tickets,
  });
  return data;
}

export async function fetchMyBookings() {
  const { data } = await apiClient.get("/api/bookings/me");
  return data;
}

export async function cancelBooking(bookingId) {
  const { data } = await apiClient.post(`/api/bookings/${bookingId}/cancel`);
  return data;
}
