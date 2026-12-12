import { NavLink, useNavigate } from "react-router-dom";
import { CalendarDays, LogOut, Ticket } from "lucide-react";
import GlassCard from "../ui/GlassCard.jsx";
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
    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive
        ? "bg-white text-aurora-ink shadow-sm"
        : "text-white/80 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <GlassCard as="aside" className="p-5">
      <div className="flex items-center gap-3 border-b border-white/15 pb-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/20 text-base font-bold text-white">
          {getInitial(user?.name, user?.email)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">{user?.name}</p>
          <p className="truncate text-xs text-white/70">{user?.email}</p>
        </div>
      </div>

      <nav
        aria-label="Account navigation"
        className="mt-4 flex flex-row gap-2 overflow-x-auto lg:flex-col"
      >
        <NavLink to="/account/bookings" className={linkClass}>
          <Ticket className="h-4 w-4 shrink-0" />
          <span>Bookings</span>
        </NavLink>
        {isAdmin && (
          <NavLink to="/account/admin" className={linkClass}>
            <CalendarDays className="h-4 w-4 shrink-0" />
            <span>Manage events</span>
          </NavLink>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-rose-300 transition hover:bg-white/10"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Log out</span>
        </button>
      </nav>
    </GlassCard>
  );
}
