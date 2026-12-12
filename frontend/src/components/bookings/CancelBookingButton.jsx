import Button from "../ui/Button.jsx";

export default function CancelBookingButton({ canCancel, onClick, size = "sm" }) {
  if (!canCancel) return null;
  return (
    <Button variant="danger" size={size} onClick={onClick}>
      Cancel
    </Button>
  );
}
