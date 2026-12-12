import { useState } from "react";
import { Plus } from "lucide-react";
import AccountLayout from "../components/layout/AccountLayout.jsx";
import AdminEventTable from "../components/admin/AdminEventTable.jsx";
import EventForm from "../components/admin/EventForm.jsx";
import AddSeatsModal from "../components/admin/AddSeatsModal.jsx";
import DeleteEventDialog from "../components/admin/DeleteEventDialog.jsx";
import Button from "../components/ui/Button.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import GlassCard from "../components/ui/GlassCard.jsx";
import Toast from "../components/ui/Toast.jsx";
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  updateEvent,
} from "../api/eventsApi.js";
import { EMPTY_FILTERS, useEvents } from "../hooks/useEvents.js";
import { extractApiError } from "../utils/validators.js";

export default function AdminEventsPage() {
  const { events, loading, error, reload } = useEvents(true, EMPTY_FILTERS);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [seatsTarget, setSeatsTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  function openCreate() {
    setEditingEvent(null);
    setFormOpen(true);
  }

  function openEdit(ev) {
    setEditingEvent(ev);
    setFormOpen(true);
  }

  async function handleSaveEvent(payload) {
    if (editingEvent) {
      await updateEvent(editingEvent.id, payload);
      setToast({ type: "success", message: "Event updated." });
    } else {
      await createEvent(payload);
      setToast({ type: "success", message: "Event created." });
    }
    setFormOpen(false);
    setEditingEvent(null);
    reload();
  }

  async function handleAddSeats(eventId, seats) {
    await addEventSeats(eventId, seats);
    setSeatsTarget(null);
    setToast({ type: "success", message: `Added ${seats} seats.` });
    reload();
  }

  async function handleDelete(eventId) {
    setDeleting(true);
    try {
      await deleteEvent(eventId);
      setDeleteTarget(null);
      setToast({ type: "success", message: "Event deleted." });
      reload();
    } catch (err) {
      setToast({
        type: "error",
        message: extractApiError(err, "Unable to delete event."),
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AccountLayout
      title="Manage events"
      action={
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add event
        </Button>
      }
    >
      {loading ? (
        <Skeleton className="h-64" />
      ) : error ? (
        <GlassCard className="p-6 text-center">
          <p className="text-sm text-rose-200">{error}</p>
          <Button className="mt-4" size="sm" onClick={reload}>
            Retry
          </Button>
        </GlassCard>
      ) : (
        <AdminEventTable
          events={events}
          onCreate={openCreate}
          onEdit={openEdit}
          onAddSeats={setSeatsTarget}
          onDelete={setDeleteTarget}
        />
      )}

      <EventForm
        isOpen={formOpen}
        initialEvent={editingEvent}
        onClose={() => {
          setFormOpen(false);
          setEditingEvent(null);
        }}
        onSave={handleSaveEvent}
      />

      <AddSeatsModal
        event={seatsTarget}
        onClose={() => setSeatsTarget(null)}
        onConfirm={handleAddSeats}
      />

      <DeleteEventDialog
        event={deleteTarget}
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast
        message={toast?.message}
        type={toast?.type}
        onDismiss={() => setToast(null)}
      />
    </AccountLayout>
  );
}
