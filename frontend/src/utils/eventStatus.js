export const EVENT_CATEGORIES = [
  { value: "concert", label: "Concert" },
  { value: "conference", label: "Conference" },
  { value: "sports", label: "Sports" },
  { value: "theatre", label: "Theatre" },
];

export const CATEGORY_GRADIENTS = {
  concert: "from-fuchsia-600/80 via-purple-600/80 to-indigo-700/85",
  conference: "from-cyan-600/80 via-teal-600/80 to-emerald-700/85",
  sports: "from-amber-500/80 via-orange-600/80 to-rose-600/85",
  theatre: "from-rose-600/80 via-pink-600/80 to-purple-800/85",
};

export function getCategoryLabel(category) {
  const match = EVENT_CATEGORIES.find((c) => c.value === category);
  return match ? match.label : category;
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
