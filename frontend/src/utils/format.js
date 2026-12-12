export function formatCurrency(value) {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatEventDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatDateBadge(isoString) {
  if (!isoString) return { month: "", day: "" };
  const date = new Date(isoString);
  return {
    month: new Intl.DateTimeFormat("en-US", { month: "short" })
      .format(date)
      .toUpperCase(),
    day: String(date.getDate()),
  };
}

export function getInitial(name, email) {
  const source = (name || email || "U").trim();
  return source.charAt(0).toUpperCase();
}
