import ConfirmDialog from "../ui/ConfirmDialog.jsx";

export default function DeleteEventDialog({
  event,
  isLoading,
  onConfirm,
  onCancel,
}) {
  return (
    <ConfirmDialog
      isOpen={Boolean(event)}
      title="Delete event?"
      description={`Permanently delete "${event?.name || ""}" (${
        event?.event_code || ""
      })? Events with existing bookings cannot be deleted.`}
      confirmLabel="Delete event"
      cancelLabel="Cancel"
      isLoading={isLoading}
      onConfirm={() => onConfirm(event.id)}
      onCancel={onCancel}
    />
  );
}
