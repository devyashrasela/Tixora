import { useEffect, useState } from "react";
import Modal from "../ui/Modal.jsx";
import Button from "../ui/Button.jsx";
import TicketCounter from "./TicketCounter.jsx";
import { bookTickets } from "../../api/bookingsApi.js";
import { formatCurrency } from "../../utils/format.js";
import { extractApiError } from "../../utils/validators.js";

export default function BookTicketsModal({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1);
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setTickets(1);
    setServerError(null);
  }, [event?.id]);

  if (!event) return null;

  const total = Number(event.ticket_price) * tickets;

  async function handleConfirm() {
    setServerError(null);
    setSubmitting(true);
    try {
      const booking = await bookTickets(event.id, tickets);
      onBooked(booking);
    } catch (err) {
      setServerError({
        code: err?.response?.data?.code || "",
        detail: extractApiError(err, "Could not complete booking."),
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={Boolean(event)}
      onClose={onClose}
      title="Book tickets"
      maxWidth="max-w-md"
    >
      <div className="space-y-5 text-ink">
        <p className="text-sm text-mute">
          {event.name}, {formatCurrency(event.ticket_price)} per ticket
        </p>

        <div className="flex items-center justify-between">
          <span className="font-semibold text-ink">Tickets</span>
          <TicketCounter
            value={tickets}
            max={event.seats_available}
            onChange={setTickets}
          />
        </div>

        <p className="text-xs text-mute">
          {event.seats_available} seats available
        </p>

        <div className="flex items-center justify-between border-t border-line pt-4">
          <span className="font-medium text-ink">Total</span>
          <strong className="text-2xl font-extrabold text-brand">
            {formatCurrency(total)}
          </strong>
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm text-rose-800"
          >
            {serverError.code && (
              <span className="mr-1.5 font-mono text-xs font-bold">
                [{serverError.code}]
              </span>
            )}
            <span>{serverError.detail}</span>
          </div>
        )}

        <div className="flex gap-3 pt-1">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={submitting}
            className="flex-1 py-3"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={submitting}
            className="flex-1 py-3"
          >
            {submitting ? "Booking..." : "Confirm booking"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
