import { Link } from "react-router-dom";
import TopBar from "../components/layout/TopBar.jsx";
import Footer from "../components/layout/Footer.jsx";
import GlassCard from "../components/ui/GlassCard.jsx";
import Button from "../components/ui/Button.jsx";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <main className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-16">
        <GlassCard className="w-full p-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-white/60">
            404
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-white">
            Page not found
          </h1>
          <p className="mt-2 text-sm text-white/75">
            The page you requested does not exist or has moved.
          </p>
          <div className="mt-6">
            <Link to="/">
              <Button>Back to home</Button>
            </Link>
          </div>
        </GlassCard>
      </main>
      <Footer />
    </div>
  );
}
