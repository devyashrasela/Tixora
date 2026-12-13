const SIMPLE_FAQS = [
  {
    q: "How do I cancel a booking?",
    a: "Open My bookings and press Cancel on the booking. You can cancel only your own bookings, only before the event starts, and only once. The tickets return to the event right away.",
  },
  {
    q: "Why is the Book button disabled?",
    a: "The event is either sold out or has already started. Both are shown on the card, so you can see which one applies.",
  },
  {
    q: "How do I search and filter events?",
    a: "Type a name in the search bar, pick a category, or open the filter icon to narrow results by venue, date range and price range. Press Clear filters to start over.",
  },
  {
    q: "How is the total price calculated?",
    a: "The total is the ticket price at the moment you book, multiplied by the number of tickets. If the price changes later, your existing bookings keep the price you paid.",
  },
  {
    q: "Why was my booking rejected?",
    a: "Someone may have booked the last seats first, or you asked for more tickets than are left. Refresh the page and try again with fewer tickets.",
  },
  {
    q: "How do I add events or seats?",
    a: "Admin accounts can add, edit and delete events, and add seats, from Manage events in the account menu.",
  },
];

export default function FaqAccordion() {
  return (
    <section id="h-faq" className="scroll-mt-24 pt-4" aria-labelledby="h-faq-heading">
      <h2
        id="h-faq-heading"
        className="mb-6 text-3xl font-extrabold text-ink sm:text-4xl"
      >
        Frequently asked questions
      </h2>

      <div className="rounded-3xl border border-line bg-white px-5 sm:px-9">
        <details
          name="faq"
          open
          className="border-t border-line py-5 first:border-t-0 sm:py-6"
        >
          <summary className="text-lg text-ink">
            How do I book tickets on Tixora?
          </summary>
          <div className="mt-5 space-y-4 text-mute">
            <p>
              Booking takes about a minute, and your tickets are reserved as soon
              as you confirm.
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-ink">Log in or create an account:</strong>{" "}
                Events are visible to logged-in users only.
              </li>
              <li>
                <strong className="text-ink">Find an event:</strong> Browse the
                carousels, pick a category tab, or search by name, venue, date
                and price.
              </li>
              <li>
                <strong className="text-ink">Check availability:</strong> The
                badge on each card shows how many seats are left.
              </li>
              <li>
                <strong className="text-ink">Choose your tickets:</strong> Press
                Book and pick how many tickets you need. The total updates as
                you choose.
              </li>
              <li>
                <strong className="text-ink">Confirm:</strong> Your booking
                appears in My bookings with its status and total price.
              </li>
              <li>
                <strong className="text-ink">Change of plans:</strong> Press
                Cancel in My bookings before the event starts and your tickets
                go back on sale.
              </li>
            </ul>
            <p>
              That&apos;s it. Your seats are booked and your ticket is waiting in
              My bookings.
            </p>
          </div>
        </details>

        {SIMPLE_FAQS.map((item) => (
          <details
            key={item.q}
            name="faq"
            className="border-t border-line py-5 sm:py-6"
          >
            <summary className="text-lg text-ink">{item.q}</summary>
            <p className="mt-4 text-mute">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
