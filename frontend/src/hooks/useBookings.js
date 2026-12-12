import { useCallback, useEffect, useState } from "react";
import { cancelBooking, fetchMyBookings } from "../api/bookingsApi.js";
import { extractApiError } from "../utils/validators.js";

export function useBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchMyBookings();
      setBookings(data);
    } catch (err) {
      setError(extractApiError(err, "Unable to load your bookings."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cancel = useCallback(async (bookingId) => {
    const updated = await cancelBooking(bookingId);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? updated : b))
    );
    return updated;
  }, []);

  return { bookings, loading, error, reload: load, cancel };
}
