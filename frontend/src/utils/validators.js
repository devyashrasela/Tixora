const EVENT_CODE_RE = /^[A-Z0-9][A-Z0-9_-]{1,31}$/;

export function validateEventForm(values) {
  const errors = {};
  const code = (values.event_code || "").trim().toUpperCase();
  if (!EVENT_CODE_RE.test(code)) {
    errors.event_code =
      "Code must be 2-32 chars (A-Z, 0-9, _ or -) starting with letter/digit.";
  }
  if (!(values.name || "").trim()) {
    errors.name = "Event name is required.";
  }
  if (!(values.venue || "").trim()) {
    errors.venue = "Venue is required.";
  }
  const category = (values.category || "").trim();
  if (!category || [...category].length > 50) {
    errors.category = "Category must be between 1 and 50 characters.";
  }
  if (!values.starts_at) {
    errors.starts_at = "Start date and time are required.";
  }
  const price = Number(values.ticket_price);
  if (Number.isNaN(price) || price < 0) {
    errors.ticket_price = "Ticket price must be 0 or greater.";
  }
  if (values.isCreate) {
    const seats = Number(values.seats_available);
    if (!Number.isInteger(seats) || seats < 1 || seats > 1000000) {
      errors.seats_available = "Seats must be a whole number between 1 and 1,000,000.";
    }
  }
  return errors;
}

export function extractApiError(err, fallback = "Something went wrong.") {
  return err?.response?.data?.detail || err?.message || fallback;
}
