import { Link } from "react-router-dom";
import { Smartphone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#1d1d20] text-white">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1fr_1.5fr]">
          <div>
            <Link
              to="/"
              aria-label="Tixora home"
              className="flex items-center font-brand text-3xl font-semibold text-white"
            >
              Tixora
            </Link>
            <div className="mt-6 flex gap-4">
              <a
                href="#facebook"
                aria-label="Facebook"
                onClick={(e) => e.preventDefault()}
                className="text-white transition hover:text-[#a78bfa]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="#instagram"
                aria-label="Instagram"
                onClick={(e) => e.preventDefault()}
                className="text-white transition hover:text-[#a78bfa]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" />
                  <path d="M16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4z" />
                  <path d="M17.5 6.5h.01" />
                </svg>
              </a>
              <a
                href="#x"
                aria-label="X"
                onClick={(e) => e.preventDefault()}
                className="text-white transition hover:text-[#a78bfa]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 4l11.7 16H20L8.3 4z" />
                  <path d="M4 20l6.8-6.8M13.2 10.8 20 4" />
                </svg>
              </a>
              <a
                href="#youtube"
                aria-label="YouTube"
                onClick={(e) => e.preventDefault()}
                className="text-white transition hover:text-[#a78bfa]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3z" />
                </svg>
              </a>
            </div>
          </div>

          <nav aria-labelledby="f-prod" className="space-y-4">
            <h3 id="f-prod" className="text-lg font-bold">
              Our products
            </h3>
            <ul className="space-y-3 text-white/70">
              <li>
                <Link to="/" className="hover:text-white">
                  Concerts
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-white">
                  Conferences
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-white">
                  Sports
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-white">
                  Theatre
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="f-help" className="space-y-4">
            <h3 id="f-help" className="text-lg font-bold">
              Help
            </h3>
            <ul className="space-y-3 text-white/70">
              <li>
                <a href="#h-faq" className="hover:text-white">
                  Contact us
                </a>
              </li>
              <li>
                <a href="#h-faq" className="hover:text-white">
                  FAQs
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="f-quick" className="space-y-4">
            <h3 id="f-quick" className="text-lg font-bold">
              Quick links
            </h3>
            <ul className="space-y-3 text-white/70">
              <li>
                <Link to="/" className="hover:text-white">
                  List your events
                </Link>
              </li>
              <li>
                <Link to="/account/bookings" className="hover:text-white">
                  My bookings
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="f-use" className="space-y-4">
            <h3 id="f-use" className="text-lg font-bold">
              Useful links
            </h3>
            <ul className="space-y-3 text-white/70">
              <li>
                <Link to="/" className="hover:text-white">
                  About Tixora
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white">
                  Create an account
                </Link>
              </li>
              <li>
                <Link to="/account/admin" className="hover:text-white">
                  Manage events
                </Link>
              </li>
            </ul>
          </nav>

          <div className="space-y-4">
            <h3 className="text-lg font-bold">Use on any device</h3>
            <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/5 p-5">
              <Smartphone
                className="h-10 w-10 shrink-0 text-[#a78bfa]"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold">Book from your browser</p>
                <p className="mt-1 text-sm text-white/70">
                  Tixora works on phones, tablets and desktops. No download
                  needed.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-white/70">
          <p>&copy; 2026 Tixora. All rights reserved.</p>
          <div className="flex gap-8">
            <a
              href="#terms"
              onClick={(e) => e.preventDefault()}
              className="hover:text-white"
            >
              Terms &amp; Conditions
            </a>
            <a
              href="#privacy"
              onClick={(e) => e.preventDefault()}
              className="hover:text-white"
            >
              Privacy Policy
            </a>
          </div>
        </div>
        <p className="mt-5 text-sm text-white/55">
          By using this site, you confirm that you have read and agreed to our
          Terms and Conditions and Privacy Policy.
        </p>
      </div>
    </footer>
  );
}
