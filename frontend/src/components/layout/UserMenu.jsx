import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { getInitial } from "../../utils/format.js";

export default function UserMenu() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    setOpen(false);
    logout();
    navigate("/");
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => navigate("/account/bookings")}
        aria-label="Account menu"
        aria-expanded={open}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/20 text-sm font-bold text-white transition hover:bg-white/30"
      >
        {getInitial(user?.name, user?.email)}
      </button>

      {open && (
        <div className="tixora-glass absolute right-0 top-full z-40 mt-2 w-48 rounded-2xl p-2 shadow-2xl">
          <div className="border-b border-white/15 px-3 py-2">
            <p className="truncate text-xs font-bold text-white">{user?.name}</p>
            <p className="truncate text-[11px] text-white/70">{user?.email}</p>
          </div>
          <Link
            to="/account/bookings"
            onClick={() => setOpen(false)}
            className="mt-1 block rounded-xl px-3 py-2 text-xs font-semibold text-white/90 hover:bg-white/10"
          >
            My bookings
          </Link>
          {isAdmin && (
            <Link
              to="/account/admin"
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2 text-xs font-semibold text-white/90 hover:bg-white/10"
            >
              Manage events
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="block w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-300 hover:bg-white/10"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
