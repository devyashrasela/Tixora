export const EVENT_CATEGORIES = [
  { value: "concert", label: "Concert" },
  { value: "conference", label: "Conference" },
  { value: "sports", label: "Sports" },
  { value: "theatre", label: "Theatre" },
];

export const CATEGORY_GRADIENTS = {
  concert: "from-fuchsia-500 via-purple-600 to-indigo-800",
  conference: "from-cyan-400 via-teal-600 to-slate-800",
  sports: "from-lime-400 via-emerald-600 to-teal-800",
  theatre: "from-rose-400 via-red-600 to-amber-800",
};

export const CATEGORY_EMOJIS = {
  concert: "🎵",
  conference: "🎤",
  sports: "🏏",
  theatre: "🎭",
};

export function getCategoryLabel(category) {
  const match = EVENT_CATEGORIES.find((c) => c.value === category);
  return match ? match.label : category;
}

export function getAdditionalCategoryOptions(events = []) {
  const knownCategories = new Set(EVENT_CATEGORIES.map(({ value }) => value));
  const extraCategories = new Set(
    events
      .map((event) => event?.category)
      .filter(
        (category) =>
          typeof category === "string" &&
          category.length > 0 &&
          !knownCategories.has(category)
      )
  );

  return [...extraCategories].map((value) => ({
    value,
    label: getCategoryLabel(value),
  }));
}

export function getBookButtonState(event) {
  if (event?.has_started) {
    return { disabled: true, label: "Started" };
  }
  if (event?.is_sold_out || (event?.seats_available ?? 0) <= 0) {
    return { disabled: true, label: "Sold out" };
  }
  return { disabled: false, label: "Book" };
}

export function getSeatBadge(event) {
  if (event?.has_started) {
    return { className: "bg-slate-600 text-white", text: "Started" };
  }
  const seats = event?.seats_available ?? 0;
  if (event?.is_sold_out || seats <= 0) {
    return { className: "bg-rose-700 text-white", text: "Sold out" };
  }
  if (seats <= 20) {
    return { className: "bg-amber-400 text-ink", text: `Only ${seats} left` };
  }
  return { className: "bg-emerald-700 text-white", text: `${seats} seats left` };
}

export function getSellingFastEvents(events) {
  return (events || []).filter(
    (e) =>
      !e.has_started &&
      !e.is_sold_out &&
      (e.seats_available ?? 0) > 0 &&
      e.seats_available <= 20
  );
}
