import { Pencil, Plus, Trash2 } from "lucide-react";
import GlassCard from "../ui/GlassCard.jsx";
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
    <GlassCard className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/15 bg-black/25 text-xs uppercase tracking-wider text-white/70">
            <tr>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Starts at</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Seats</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {events.map((ev) => (
              <tr key={ev.id} className="hover:bg-white/5">
                <td className="px-4 py-3">
                  <div className="font-bold text-white">{ev.name}</div>
                  <div className="text-xs text-white/65">{ev.venue}</div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-white/85">
                  {ev.event_code}
                </td>
                <td className="px-4 py-3 text-xs text-white/80">
                  {formatEventDate(ev.starts_at)}
                </td>
                <td className="px-4 py-3 font-semibold text-white">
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
                      <Plus className="h-3.5 w-3.5" />
                      Seats
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onEdit(ev)}
                      aria-label={`Edit ${ev.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDelete(ev)}
                      aria-label={`Delete ${ev.name}`}
                      className="text-rose-300 hover:text-rose-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
