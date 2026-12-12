import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link
      to="/"
      aria-label="Tixora home"
      className="mr-auto flex items-center font-brand text-3xl font-semibold text-ink"
    >
      Tixora
    </Link>
  );
}
