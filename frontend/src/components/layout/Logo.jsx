import { Link } from "react-router-dom";
import { Ticket } from "lucide-react";

export default function Logo() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2 text-lg font-extrabold tracking-tight text-white"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-aurora-ink shadow-sm">
        <Ticket className="h-4 w-4" />
      </span>
      <span>Tixora</span>
    </Link>
  );
}
