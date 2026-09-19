import { useEffect, useState } from "react";
import axiosClient from "../../axiosClient";

const PAGE_SIZE = 15;

// ============================================================
// SYMBOL NAME MAP
// Add new symbols here as the platform expands.
// Unknown codes automatically fall back to the raw symbol.
// ============================================================
const SYMBOL_NAMES = {
  // 1-second volatility indices
  "1HZ10V": "Volatility 10 (1s)",
  "1HZ25V": "Volatility 25 (1s)",
  "1HZ50V": "Volatility 50 (1s)",
  "1HZ75V": "Volatility 75 (1s)",
  "1HZ100V": "Volatility 100 (1s)",
  // Standard volatility indices (2 ticks/sec)
  "R_10": "Volatility 10",
  "R_25": "Volatility 25",
  "R_50": "Volatility 50",
  "R_75": "Volatility 75",
  "R_100": "Volatility 100",
  // Crash / Boom
  "CRASH1000": "Crash 1000 Index",
  "BOOM1000": "Boom 1000 Index",
  "CRASH500": "Crash 500 Index",
  "BOOM500": "Boom 500 Index",
  // Forex
  "frxEURUSD": "EUR/USD",
  "frxGBPUSD": "GBP/USD",
  "frxUSDJPY": "USD/JPY",
  "frxAUDUSD": "AUD/USD",
};

const getSymbolName = (symbol) => SYMBOL_NAMES[symbol] || symbol;

// Optional: friendlier contract type labels
const CONTRACT_NAMES = {
  CALL: "Call",
  PUT: "Put",
  ACCU: "Accumulator",
  DIGITUNDER: "Digit Under",
  DIGITOVER: "Digit Over",
  DIGITMATCH: "Digit Match",
  DIGITDIFF: "Digit Diff",
  DIGITEVEN: "Digit Even",
  DIGITODD: "Digit Odd",
};

const getContractName = (type) => CONTRACT_NAMES[type] || type;

const STATUS_STYLES = {
  OPEN: "bg-blue-50 text-blue-700 border border-blue-200 animate-pulse",
  PENDING: "bg-blue-50 text-blue-700 border border-blue-200 animate-pulse",
  SOLD: "bg-emerald-100 text-emerald-700",
  WON: "bg-emerald-100 text-emerald-700",
  LOST: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-500",
};

export default function BotTrades({ assignmentId }) {
  const [trades, setTrades] = useState([]);
  const [total, setTotal] = useState(0);
  const [openCount, setOpenCount] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Reset to first page when switching assignment
  useEffect(() => {
    setPage(0);
  }, [assignmentId]);

  useEffect(() => {
    if (!assignmentId) return;
    let cancelled = false;

    const fetchTrades = (showLoader) => {
      if (showLoader) setLoading(true);
      axiosClient
        .get(`/trades/assignment/${assignmentId}`, {
          params: { limit: PAGE_SIZE, offset: page * PAGE_SIZE },
        })
        .then(({ data }) => {
          if (cancelled) return;
          // Safety: if the current page fell out of range, snap back to page 1
          if (data.total > 0 && page * PAGE_SIZE >= data.total) {
            setPage(0);
            return;
          }
          setTrades(data.trades || []);
          setTotal(data.total || 0);
          setOpenCount(data.open_count || 0);
          setLastUpdated(new Date());
        })
        .catch((err) => console.error(err))
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    fetchTrades(true);                                  // initial load (with spinner)
    const interval = setInterval(() => fetchTrades(false), 5000);  // silent refresh

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [assignmentId, page]);

  const from = total === 0 ? 0 : page * PAGE_SIZE + 1;
  const to = Math.min((page + 1) * PAGE_SIZE, total);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <h3 className="font-bold text-gray-900">Recent Trades</h3>
        <div className="flex items-center gap-3 text-xs text-gray-400">
          {openCount > 0 && (
            <span className="flex items-center gap-1.5 text-blue-600 font-semibold">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              {openCount} live
            </span>
          )}
          {lastUpdated && (
            <span>Updated {lastUpdated.toLocaleTimeString()}</span>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Symbol</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Stake</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Profit</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan="6" className="px-6 py-10 text-center text-sm text-gray-400">
                  Loading trades...
                </td>
              </tr>
            ) : trades.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-10 text-center text-sm text-gray-400">
                  No trades executed yet.
                </td>
              </tr>
            ) : (
              trades.map((trade) => {
                const isOpen = trade.status === "OPEN" || trade.status === "PENDING";
                const badgeClass = STATUS_STYLES[trade.status] || "bg-gray-100 text-gray-700";
                return (
                  <tr key={trade.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                      {new Date(trade.start_time).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-bold">
                        {getSymbolName(trade.symbol)}
                      </div>
                      
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {getContractName(trade.contract_type)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      ${trade.stake.toFixed(2)}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-bold ${
                      isOpen ? "text-gray-400" : trade.profit >= 0 ? "text-emerald-600" : "text-red-600"
                    }`}>
                      {isOpen ? "—" : `${trade.profit >= 0 ? "+" : ""}${trade.profit.toFixed(2)}`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${badgeClass}`}>
                        {trade.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-6 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
        <span className="text-xs text-gray-500">
          Showing <span className="font-semibold text-gray-700">{from}–{to}</span> of{" "}
          <span className="font-semibold text-gray-700">{total}</span> trades
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0 || loading}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Previous
          </button>
          <span className="text-xs text-gray-500 font-medium px-2">
            Page {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page + 1 >= totalPages || loading}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}