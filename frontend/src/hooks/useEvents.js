import { useCallback, useEffect, useState } from "react";
import { fetchUpcomingEvents, searchEvents } from "../api/eventsApi.js";
import { extractApiError } from "../utils/validators.js";

export const EMPTY_FILTERS = {
  q: "",
  category: "",
  venue: "",
  date_from: "",
  date_to: "",
  min_price: "",
  max_price: "",
};

export function hasActiveFilters(filters) {
  return Object.values(filters || {}).some((val) => String(val).trim() !== "");
}

export function useEvents(enabled, debouncedFilters) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [slowNotice, setSlowNotice] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!enabled) {
      setEvents([]);
      return;
    }
    setLoading(true);
    setError("");
    const timer = setTimeout(() => setSlowNotice(true), 4000);
    try {
      const data = hasActiveFilters(debouncedFilters)
        ? await searchEvents(debouncedFilters)
        : await fetchUpcomingEvents();
      setEvents(data);
    } catch (err) {
      setError(extractApiError(err, "Unable to load events."));
    } finally {
      clearTimeout(timer);
      setSlowNotice(false);
      setLoading(false);
    }
  }, [enabled, debouncedFilters]);

  useEffect(() => {
    load();
  }, [load]);

  return { events, loading, slowNotice, error, reload: load };
}
