import { useMemo, useState } from "react";
import AccountLayout from "../components/layout/AccountLayout.jsx";
import StatusPills from "../components/bookings/StatusPills.jsx";
import BookingGrid from "../components/bookings/BookingGrid.jsx";
import TicketStubModal from "../components/bookings/TicketStubModal.jsx";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import GlassCard from "../components/ui/GlassCard.jsx";
import Button from "../components/ui/Button.jsx";
import Toast from "../components/ui/Toast.jsx";
import { useBookings } from "../hooks/useBookings.js";
import { extractApiError } from "../utils/validators.js";

export default function MyBookingsPage() {
  const { bookings, loading, error, reload, cancel } = useBookings();
  const [statusFilter, setStatusFilter] = useState("all");
  const [stubBooking, setStubBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [toast, setToast] = useState(null);

  const filteredBookings = useMemo(() => {
    if (statusFilter === "all") return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const updated = await cancel(cancelTarget.id);
      if (stubBooking?.id === updated.id) {
        setStubBooking(updated);
      }
      setCancelTarget(null);
      setToast({
        type: "success",
        message: "Booking cancelled and seats released.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message: extractApiError(err, "Could not cancel booking."),
      });
    } finally {
      setCancelling(false);
    }
  }

  return (
    <AccountLayout
      title="All bookings"
      action={<StatusPills active={statusFilter} onChange={setStatusFilter} />}
    >
      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-44" />
          ))}
        </div>
      ) : error ? (
        <GlassCard className="p-6 text-center">
          <p className="text-sm text-rose-200">{error}</p>
          <Button className="mt-4" size="sm" onClick={reload}>
            Retry
          </Button>
        </GlassCard>
      ) : (
        <BookingGrid
          bookings={filteredBookings}
          onViewDetails={setStubBooking}
          onCancel={setCancelTarget}
        />
      )}

      <TicketStubModal
        booking={stubBooking}
        onClose={() => setStubBooking(null)}
        onCancel={(b) => setCancelTarget(b)}
      />

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Cancel this booking?"
        description={`Release ${cancelTarget?.tickets || 0} ticket(s) for ${
          cancelTarget?.event?.name || "this event"
        }? This action cannot be undone.`}
        confirmLabel="Yes, cancel booking"
        isLoading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />

      <Toast
        message={toast?.message}
        type={toast?.type}
        onDismiss={() => setToast(null)}
      />
    </AccountLayout>
  );
}
