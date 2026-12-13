import { useEffect, useState } from "react";
import Modal from "../ui/Modal.jsx";
import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";
import { EVENT_CATEGORIES } from "../../utils/eventStatus.js";
import {
  extractApiError,
  MAX_POSTGRES_INTEGER,
  validateEventForm,
} from "../../utils/validators.js";

function toLocalInputValue(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function EventForm({ isOpen, initialEvent, onClose, onSave }) {
  const isEdit = Boolean(initialEvent);
  const [values, setValues] = useState({
    event_code: "",
    name: "",
    venue: "",
    category: "concert",
    starts_at: "",
    ticket_price: "0.00",
    seats_available: "100",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFieldErrors({});
    setServerError("");
    if (initialEvent) {
      setValues({
        event_code: initialEvent.event_code || "",
        name: initialEvent.name || "",
        venue: initialEvent.venue || "",
        category: initialEvent.category || "concert",
        starts_at: toLocalInputValue(initialEvent.starts_at),
        ticket_price: String(initialEvent.ticket_price ?? "0.00"),
        seats_available: String(initialEvent.seats_available ?? "0"),
      });
    } else {
      setValues({
        event_code: "",
        name: "",
        venue: "",
        category: "concert",
        starts_at: "",
        ticket_price: "25.00",
        seats_available: "100",
      });
    }
  }, [isOpen, initialEvent]);

  function update(key, val) {
    setValues((prev) => ({ ...prev, [key]: val }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const errors = validateEventForm({ ...values, isCreate: !isEdit });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const payload = {
        event_code: values.event_code.trim().toUpperCase(),
        name: values.name.trim(),
        venue: values.venue.trim(),
        category: values.category,
        starts_at: new Date(values.starts_at).toISOString(),
        ticket_price: Number(values.ticket_price).toFixed(2),
      };
      if (!isEdit) {
        payload.seats_available = Number(values.seats_available);
      }
      await onSave(payload);
    } catch (err) {
      setServerError(extractApiError(err, "Unable to save event."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit event" : "Create event"}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm text-rose-800"
          >
            {serverError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            id="evt-code"
            label="Event code"
            value={values.event_code}
            onChange={(e) => update("event_code", e.target.value)}
            error={fieldErrors.event_code}
            placeholder="AURORA-26"
          />
          <Input
            id="evt-category"
            label="Category"
            list="event-category-suggestions"
            value={values.category}
            onChange={(e) => update("category", e.target.value)}
            error={fieldErrors.category}
          />
          <datalist id="event-category-suggestions">
            {EVENT_CATEGORIES.map(({ value, label }) => (
              <option key={value} value={value} label={label} />
            ))}
          </datalist>
        </div>

        <Input
          id="evt-name"
          label="Event name"
          value={values.name}
          onChange={(e) => update("name", e.target.value)}
          error={fieldErrors.name}
          placeholder="Midnight Synthwave Live"
        />

        <Input
          id="evt-venue"
          label="Venue"
          value={values.venue}
          onChange={(e) => update("venue", e.target.value)}
          error={fieldErrors.venue}
          placeholder="District Arena"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            id="evt-starts"
            label="Starts at"
            type="datetime-local"
            value={values.starts_at}
            onChange={(e) => update("starts_at", e.target.value)}
            error={fieldErrors.starts_at}
          />
          <Input
            id="evt-price"
            label="Ticket price (₹)"
            type="number"
            min="0"
            step="0.01"
            value={values.ticket_price}
            onChange={(e) => update("ticket_price", e.target.value)}
            error={fieldErrors.ticket_price}
          />
        </div>

        {!isEdit && (
          <Input
            id="evt-seats"
            label="Initial seats"
            type="number"
            min="0"
            max={MAX_POSTGRES_INTEGER}
            value={values.seats_available}
            onChange={(e) => update("seats_available", e.target.value)}
            error={fieldErrors.seats_available}
          />
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : isEdit ? "Save changes" : "Create event"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
