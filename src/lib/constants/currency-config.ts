export const DEFAULT_COUNTRY = "IN" as const;
export const DEFAULT_COUNTRY_NAME = "India" as const;
export const DEFAULT_CURRENCY = "INR" as const;
export const DEFAULT_CURRENCY_SYMBOL = "₹" as const;
export const DEFAULT_LOCALE = "en-IN" as const;

export function formatInr(amount: number, showDecimals = false): string {
  return new Intl.NumberFormat(DEFAULT_LOCALE, {
    style: "currency",
    currency: DEFAULT_CURRENCY,
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
}
