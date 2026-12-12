import { QRCodeSVG } from "qrcode.react";
import Modal from "../ui/Modal.jsx";
import CancelBookingButton from "./CancelBookingButton.jsx";
import { formatCurrency, formatEventDate } from "../../utils/format.js";

export default function TicketStubModal({ booking, onClose, onCancel }) {
  if (!booking) return null;

  const isCancelled = booking.status === "cancelled";
  const event = booking.event;

  return (
    <Modal isOpen={Boolean(booking)} onClose={onClose} title="Ticket stub" maxWidth="max-w-md">
      <div
        className={`relative overflow-hidden rounded-2xl border border-line bg-brand-wash/40 p-6 text-ink ${
          isCancelled ? "opacity-75 grayscale" : ""
        }`}
      >
        {isCancelled && (
          <div className="pointer-events-none absolute right-4 top-4 rotate-[-12deg] rounded-lg border-2 border-rose-700 px-3 py-1 text-xs font-extrabold tracking-widest text-rose-700">
            CANCELLED
          </div>
        )}

        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-mute">
            {event?.event_code} &middot; {event?.category}
          </p>
          <h3 className="text-xl font-extrabold text-ink">{event?.name}</h3>
          <p className="text-xs font-medium text-mute">{event?.venue}</p>
          <p className="text-xs text-mute">{formatEventDate(event?.starts_at)}</p>
        </div>

        <div className="relative my-5 border-t-2 border-dashed border-line">
          <span className="absolute -left-9 -top-3 h-6 w-6 rounded-full border border-line bg-white" />
          <span className="absolute -right-9 -top-3 h-6 w-6 rounded-full border border-line bg-white" />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1.5 text-xs">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Tickets
              </span>
              <span className="font-bold text-slate-900">
                {booking.tickets} {booking.tickets === 1 ? "seat" : "seats"}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Total paid
              </span>
              <span className="font-bold text-slate-900">
                {formatCurrency(booking.total_price)}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Booked at
              </span>
              <span className="text-slate-600">
                {formatEventDate(booking.booked_at)}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-2">
            <QRCodeSVG value={String(booking.id)} size={88} />
          </div>
        </div>
      </div>

      {booking.can_cancel && (
        <div className="mt-4 flex justify-end">
          <CancelBookingButton
            canCancel={booking.can_cancel}
            size="md"
            onClick={() => onCancel(booking)}
          />
        </div>
      )}
    </Modal>
  );
}
