import { MONTHS } from "../constants/date";

export function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function label(value) {
  return String(value || "").replaceAll("_", " ");
}

export function monthName(value) {
  return (
    MONTHS.find((month) => Number(month.value) === Number(value))?.name || "-"
  );
}