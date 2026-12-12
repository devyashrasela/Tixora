import { Pencil, Plus, Trash2 } from "lucide-react";
import Card from "../ui/Card.jsx";
import Button from "../ui/Button.jsx";
import Badge from "../ui/Badge.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import { formatCurrency, formatEventDate } from "../../utils/format.js";

export default function AdminEventTable({
  events,
  onEdit,
  onAddSeats,
  onDelete,
  onCreate,
}) {
  if (!events?.length) {
    return (
      <EmptyState
        title="No upcoming events"
        description="Create your first event to start selling tickets."
        action={<Button onClick={onCreate}>Add event</Button>}
      />
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-brand-wash text-xs uppercase tracking-wider text-mute">
            <tr>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Starts at</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Seats</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {events.map((ev) => (
              <tr key={ev.id} className="hover:bg-brand-wash/50">
                <td className="px-4 py-3">
                  <div className="font-bold text-ink">{ev.name}</div>
                  <div className="text-xs text-mute">{ev.venue}</div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-ink">
                  {ev.event_code}
                </td>
                <td className="px-4 py-3 text-xs text-mute">
                  {formatEventDate(ev.starts_at)}
                </td>
                <td className="px-4 py-3 font-semibold text-ink">
                  {formatCurrency(ev.ticket_price)}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={ev.is_sold_out ? "danger" : "neutral"}>
                    {ev.seats_available}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onAddSeats(ev)}
                      aria-label={`Add seats to ${ev.name}`}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Seats
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onEdit(ev)}
                      aria-label={`Edit ${ev.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDelete(ev)}
                      aria-label={`Delete ${ev.name}`}
                      className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
