const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatCurrency(value) {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return "₹0";
  return inrFormatter.format(num);
}

export function formatEventDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatWeekdayTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  const weekday = date.toLocaleDateString("en-IN", { weekday: "short" });
  const time = date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${weekday}, ${time}`;
}

export function formatDateBadge(isoString) {
  if (!isoString) return { month: "", day: "" };
  const date = new Date(isoString);
  return {
    month: date.toLocaleString("en", { month: "short" }),
    day: String(date.getDate()),
  };
}

export function getInitial(name, email) {
  const source = (name || email || "U").trim();
  return source.charAt(0).toUpperCase();
}
