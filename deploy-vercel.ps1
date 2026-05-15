export function currency(value: number | null | undefined, maximumFractionDigits = 0) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits,
    minimumFractionDigits: maximumFractionDigits
  }).format(Number.isFinite(value ?? 0) ? Number(value) : 0);
}

export function percent(value: number | null | undefined, fractionDigits = 2) {
  return `${(Number.isFinite(value ?? 0) ? Number(value) : 0).toFixed(fractionDigits)}%`;
}

export function numberInput(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "";
  }

  return String(value);
}

export function compactDate(value: string | null | undefined) {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}
