import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#1d1d20] text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div>
          <Link
            to="/"
            aria-label="Tixora home"
            className="flex items-center font-brand text-3xl font-semibold text-white"
          >
            Tixora
          </Link>
          <p className="mt-2 text-sm text-white/70">
            Your next great night starts here.
          </p>
        </div>
        <p className="text-sm text-white/70">
          &copy; 2026 Tixora. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
