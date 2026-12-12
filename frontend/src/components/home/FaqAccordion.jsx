import { useState } from "react";
import { ChevronDown } from "lucide-react";
import GlassCard from "../ui/GlassCard.jsx";

const FAQ_ITEMS = [
  {
    q: "How do I book tickets on Tixora?",
    a: "Log in to your account, pick an upcoming event, choose your ticket quantity, and confirm. Your digital ticket stub with a QR code is immediately available in My Bookings.",
  },
  {
    q: "Can I cancel a booking and get my seats released?",
    a: "Yes. You can cancel any confirmed booking before the event's scheduled start time from My Bookings or inside the ticket stub modal.",
  },
  {
    q: "Why does the first request sometimes take a few seconds?",
    a: "Our demo backend runs on free-tier hosting that scales down when idle. If the server is waking up, the first request may take up to a minute.",
  },
];

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold tracking-tight text-white">
        Frequently asked questions
      </h2>
      <div className="space-y-2.5">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <GlassCard key={item.q} className="overflow-hidden">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-white"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-white/10 px-5 py-3.5 text-sm text-white/80">
                  {item.a}
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>
    </section>
  );
}
