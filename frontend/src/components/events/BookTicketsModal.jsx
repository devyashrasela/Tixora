import { useEffect, useState } from "react";
import Modal from "../ui/Modal.jsx";
import Button from "../ui/Button.jsx";
import TicketCounter from "./TicketCounter.jsx";
import { bookTickets } from "../../api/bookingsApi.js";
import { formatCurrency, formatEventDate } from "../../utils/format.js";
import { extractApiError } from "../../utils/validators.js";

export default function BookTicketsModal({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setTickets(1);
    setError("");
  }, [event?.id]);

  if (!event) return null;

  const total = Number(event.ticket_price) * tickets;

  async function handleConfirm() {
    setError("");
    setSubmitting(true);
    try {
      const booking = await bookTickets(event.id, tickets);
      onBooked(booking);
    } catch (err) {
      setError(extractApiError(err, "Could not complete booking."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal isOpen={Boolean(event)} onClose={onClose} title="Book tickets">
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-white">{event.name}</h3>
          <p className="text-xs text-white/75">
            {event.venue} &middot; {formatEventDate(event.starts_at)}
          </p>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-black/25 p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
              Tickets
            </p>
            <p className="text-xs text-white/60">
              {event.seats_available} seats available
            </p>
          </div>
          <TicketCounter
            value={tickets}
            max={event.seats_available}
            onChange={setTickets}
          />
        </div>

        <div className="flex items-center justify-between border-t border-white/15 pt-3 text-sm">
          <span className="text-white/75">Total</span>
          <span className="text-lg font-extrabold text-white">
            {formatCurrency(total)}
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-400/40 bg-rose-500/20 px-4 py-2.5 text-sm text-rose-100"
          >
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={submitting}>
            {submitting ? "Booking..." : "Confirm booking"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
