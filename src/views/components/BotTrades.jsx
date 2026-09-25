import { useEffect, useState } from "react";
import axiosClient from "../../axiosClient";

const PAGE_SIZE = 15;

const SYMBOL_NAMES = {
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
  "CRASH1000": "Crash 1000 Index",
  "BOOM1000": "Boom 1000 Index",
  "CRASH500": "Crash 500 Index",
  "BOOM500": "Boom 500 Index",
  "frxEURUSD": "EUR/USD",
  "frxGBPUSD": "GBP/USD",
  "frxUSDJPY": "USD/JPY",
  "frxAUDUSD": "AUD/USD",
};

const getSymbolName = (symbol) => SYMBOL_NAMES[symbol] || symbol;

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

export default function BotTrades({ assignmentId }) {
  const [trades, setTrades] = useState([]);
  const [total, setTotal] = useState(0);
  const [openCount, setOpenCount] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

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

    fetchTrades(true);
    const interval = setInterval(() => fetchTrades(false), 5000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [assignmentId, page]);

  const from = total === 0 ? 0 : page * PAGE_SIZE + 1;
  const to = Math.min((page + 1) * PAGE_SIZE, total);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-4 sm:px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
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
              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Time
              </th>
              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Market
              </th>
              <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stake / P&amp;L
              </th>
              <th className="px-3 sm:px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan="4" className="px-6 py-10 text-center text-sm text-gray-400">
                  Loading trades...
                </td>
              </tr>
            ) : trades.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-10 text-center text-sm text-gray-400">
                  No trades executed yet.
                </td>
              </tr>
            ) : (
              trades.map((trade) => {
                const isOpen = trade.status === "OPEN" || trade.status === "PENDING";
                const d = new Date(trade.start_time);
                const plColor = isOpen
                  ? "text-gray-300"
                  : trade.profit >= 0
                  ? "text-emerald-600"
                  : "text-red-500";

                return (
                  <tr key={trade.id} className="hover:bg-gray-50 transition">
                    {/* Time: stacked — time on top, date below */}
                    <td className="px-3 sm:px-6 py-3 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">
                        {d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </div>
                      <div className="text-xs text-gray-400">
                        {d.toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" })}
                      </div>
                    </td>

                    {/* Market: symbol on top, contract type below */}
                    <td className="px-3 sm:px-6 py-3">
                      <div className="text-sm font-bold text-gray-900 truncate max-w-[140px] sm:max-w-none">
                        {getSymbolName(trade.symbol)}
                      </div>
                      <div className="text-xs text-gray-400">
                        {getContractName(trade.contract_type)}
                      </div>
                    </td>

                    {/* Stake / P&L: stake bold, result as colored superscript */}
                    <td className="px-3 sm:px-6 py-3 text-right whitespace-nowrap">
                      <span className="text-sm font-bold text-gray-900">
                        ${trade.stake.toFixed(2)}
                      </span>
                      <sup className={`ml-1 text-xs font-bold ${plColor}`}>
                        {isOpen ? "—" : `${trade.profit >= 0 ? "+" : ""}${trade.profit.toFixed(2)}`}
                      </sup>
                    </td>

                    {/* Status: compact — color lives in the P&L now */}
                    <td className="px-3 sm:px-6 py-3 text-center whitespace-nowrap">
                      {isOpen ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 animate-pulse">
                          LIVE
                        </span>
                      ) : trade.status === "LOST" ? (
                        <span className="text-[10px] font-bold text-red-500 uppercase">Lost</span>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-600 uppercase">
                          {trade.status === "SOLD" ? "Sold" : "Won"}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-4 sm:px-6 py-3 border-t border-gray-100 bg-gray-50 flex flex-wrap items-center justify-between gap-2">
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