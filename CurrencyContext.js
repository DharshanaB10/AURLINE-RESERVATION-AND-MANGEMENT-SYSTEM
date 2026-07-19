import { createContext, useContext, useEffect, useState } from "react";

const CurrencyContext = createContext(null);
const KEY = "skybook_currency";

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState(() => localStorage.getItem(KEY) || "INR");

  useEffect(() => {
    localStorage.setItem(KEY, currency);
  }, [currency]);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
