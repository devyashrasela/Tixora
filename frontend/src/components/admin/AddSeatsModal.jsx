import { useEffect, useState } from "react";
import Modal from "../ui/Modal.jsx";
import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";
import {
  extractApiError,
  MAX_POSTGRES_INTEGER,
} from "../../utils/validators.js";

export default function AddSeatsModal({ event, onClose, onConfirm }) {
  const [seats, setSeats] = useState("25");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSeats("25");
    setError("");
  }, [event?.id]);

  if (!event) return null;

  const maxSeatsToAdd = MAX_POSTGRES_INTEGER - event.seats_available;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const count = Number(seats);
    if (!Number.isInteger(count) || count < 1 || count > maxSeatsToAdd) {
      setError(
        `Enter a whole number between 1 and ${maxSeatsToAdd.toLocaleString("en-IN")}.`
      );
      return;
    }
    setSubmitting(true);
    try {
      await onConfirm(event.id, count);
    } catch (err) {
      setError(extractApiError(err, "Unable to add seats."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal isOpen={Boolean(event)} onClose={onClose} title="Add seats" maxWidth="max-w-sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-mute">
          Add capacity to <span className="font-bold text-ink">{event.name}</span>{" "}
          (currently {event.seats_available} left).
        </p>

        <Input
          id="add-seats-input"
          label="Seats to add"
          type="number"
          min="1"
          max={maxSeatsToAdd}
          value={seats}
          onChange={(e) => setSeats(e.target.value)}
          error={error}
        />

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Adding..." : "Add seats"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
