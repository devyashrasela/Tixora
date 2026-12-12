import { Link } from "react-router-dom";
import GlassCard from "../ui/GlassCard.jsx";
import Button from "../ui/Button.jsx";

export default function HeroSection() {
  return (
    <GlassCard className="p-8 text-center sm:p-12">
      <span className="inline-block rounded-pill border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white/90">
        Live Events &amp; Instant Tickets
      </span>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
        Discover unforgettable nights, booked in seconds.
      </h1>
      <p className="mx-auto mt-3 max-w-2xl text-sm text-white/80 sm:text-base">
        Log in to browse upcoming concerts, conferences, sports fixtures, and
        theatre performances, reserve seats atomically, and manage your digital
        ticket stubs.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/login">
          <Button size="lg">Log in to browse events</Button>
        </Link>
        <Link to="/register">
          <Button size="lg" variant="secondary">
            Create an account
          </Button>
        </Link>
      </div>
    </GlassCard>
  );
}
