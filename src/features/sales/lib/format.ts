/** Formats a whole-unit money amount with its currency code. */
export function formatMoney(value: number | null | undefined, currency = "USD"): string {
  const v = value ?? 0;
  return `${currency} ${v.toLocaleString("en-US")}`;
}

/** Compact money for KPI tiles (e.g. USD 1.2M). */
export function formatMoneyCompact(value: number | null | undefined, currency = "USD"): string {
  const v = value ?? 0;
  return `${currency} ${new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v)}`;
}
