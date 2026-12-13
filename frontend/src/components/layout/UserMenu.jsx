import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";

export default function UserMenu() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleLogout() {
    setOpen(false);
    logout();
    navigate("/");
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="group grid h-11 w-11 place-items-center rounded-full border-2 border-ink/25 bg-white text-ink"
      >
        <User
          className="h-5 w-5 transition-[fill] group-hover:fill-current"
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-14 z-40 w-52 rounded-2xl border border-line bg-white p-2 text-sm text-ink shadow-xl"
        >
          <div className="border-b border-line px-3 py-2">
            <p className="truncate font-bold text-ink">{user?.name}</p>
            <p className="truncate text-xs text-mute">{user?.email}</p>
          </div>
          <Link
            role="menuitem"
            to="/account/bookings"
            onClick={() => setOpen(false)}
            className="mt-1 block rounded-xl px-3 py-2 font-medium hover:bg-brand-tint"
          >
            My bookings
          </Link>
          {isAdmin && (
            <Link
              role="menuitem"
              to="/account/admin"
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2 font-medium hover:bg-brand-tint"
            >
              Manage events
            </Link>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="block w-full rounded-xl px-3 py-2 text-left font-medium text-rose-700 hover:bg-brand-tint"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
