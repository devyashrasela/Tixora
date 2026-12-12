import { NavLink, useNavigate } from "react-router-dom";
import { CalendarDays, LogOut, Ticket } from "lucide-react";
import Card from "../ui/Card.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { getInitial } from "../../utils/format.js";

export default function AccountSidebar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  const linkClass = ({ isActive }) =>
    `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive
        ? "bg-brand-tint text-brand"
        : "text-ink hover:bg-brand-wash hover:text-brand"
    }`;

  return (
    <Card as="aside" className="p-5">
      <div className="flex items-center gap-3 border-b border-line pb-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-base font-bold text-white">
          {getInitial(user?.name, user?.email)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{user?.name}</p>
          <p className="truncate text-xs text-mute">{user?.email}</p>
        </div>
      </div>

      <nav
        aria-label="Account navigation"
        className="mt-4 flex flex-row gap-2 overflow-x-auto lg:flex-col"
      >
        <NavLink to="/account/bookings" className={linkClass}>
          <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Bookings</span>
        </NavLink>
        {isAdmin && (
          <NavLink to="/account/admin" className={linkClass}>
            <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Manage events</span>
          </NavLink>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Log out</span>
        </button>
      </nav>
    </Card>
  );
}
