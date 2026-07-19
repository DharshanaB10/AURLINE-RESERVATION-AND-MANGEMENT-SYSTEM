// Static, approximate FX rates for display purposes only (base: INR).
// Not live rates - clearly a client-side convenience feature for a capstone demo.
export const CURRENCIES = {
  INR: { symbol: "₹", rate: 1, label: "Indian Rupee" },
  USD: { symbol: "$", rate: 0.012, label: "US Dollar" },
  EUR: { symbol: "€", rate: 0.011, label: "Euro" },
  GBP: { symbol: "£", rate: 0.0095, label: "British Pound" },
};

export function convert(amountInInr, currencyCode) {
  const cfg = CURRENCIES[currencyCode] || CURRENCIES.INR;
  return Number(amountInInr) * cfg.rate;
}

export function formatMoney(amountInInr, currencyCode) {
  const cfg = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const value = convert(amountInInr, currencyCode);
  const decimals = currencyCode === "INR" ? 0 : 2;
  return `${cfg.symbol}${value.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}
