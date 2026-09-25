export const VOLATILITY_SYMBOLS = [
  { code: "1HZ10V", name: "Vol 10 (1s)" },
  { code: "1HZ25V", name: "Vol 25 (1s)" },
  { code: "1HZ50V", name: "Vol 50 (1s)" },
  { code: "1HZ75V", name: "Vol 75 (1s)" },
  { code: "1HZ100V", name: "Vol 100 (1s)" },
];

export const SYMBOL_NAMES = {
  "1HZ10V": "Volatility 10 (1s)",
  "1HZ25V": "Volatility 25 (1s)",
  "1HZ50V": "Volatility 50 (1s)",
  "1HZ75V": "Volatility 75 (1s)",
  "1HZ100V": "Volatility 100 (1s)",
  "R_10": "Volatility 10",
  "R_25": "Volatility 25",
  "R_50": "Volatility 50",
  "R_75": "Volatility 75",
  "R_100": "Volatility 100",
  "CRASH1000": "Crash 1000",
  "BOOM1000": "Boom 1000",
  "frxEURUSD": "EUR/USD",
  "frxGBPUSD": "GBP/USD",
};

export const getSymbolName = (symbol) => SYMBOL_NAMES[symbol] || symbol;