import { useEffect, useState } from "react";
import axiosClient from "../../../axiosClient";
import { getSymbolName } from "../../../utils/symbols";


const StatCard = ({ label, value, sub, color = "text-gray-900" }) => (
  <div className="bg-white p-3 sm:p-4 rounded-xl border border-gray-200 shadow-sm">
    <p className="text-[10px] sm:text-xs text-gray-400 uppercase font-semibold truncate">{label}</p>
    <p className={`text-lg sm:text-2xl font-bold mt-1 ${color}`}>{value}</p>
    {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
  </div>
);

const LatencyRow = ({ label, avg, p95, max }) => (
  <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
    <span className="text-sm text-gray-600">{label}</span>
    <span className="text-sm font-mono">
      <span className="font-bold text-gray-900">{avg ?? "—"}</span>
      <span className="text-gray-400"> avg</span>
      {p95 != null && <span className="text-gray-500"> · {p95} p95</span>}
    </span>
  </div>
);

export default function AdminTradeAnalytics() {
  const [ov, setOv] = useState(null);
  const [trades, setTrades] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const PAGE_SIZE = 15;

  useEffect(() => {
    let cancelled = false;
    const load = () =>
      axiosClient.get("/admin/analytics/overview")
        .then(({ data }) => { if (!cancelled) setOv(data); })
        .catch((e) => console.error(e));
    load();
    const i = setInterval(load, 10000);
    return () => { cancelled = true; clearInterval(i); };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = () =>
      axiosClient.get("/admin/analytics/trades", {
        params: { limit: PAGE_SIZE, offset: page * PAGE_SIZE, ...(statusFilter && { status: statusFilter }) },
      })
        .then(({ data }) => {
          if (cancelled) return;
          if (data.total > 0 && page * PAGE_SIZE >= data.total) { setPage(0); return; }
          setTrades(data.trades);
          setTotal(data.total);
        })
        .catch((e) => console.error(e));
    load();
    const i = setInterval(load, 5000);
    return () => { cancelled = true; clearInterval(i); };
  }, [page, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const t = ov?.totals;
  const lat = ov?.latency;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Platform Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
        <StatCard label="Total Trades" value={t?.trades ?? "—"} sub={`${t?.open ?? 0} open now`} />
        <StatCard label="Win Rate" value={t ? `${t.win_rate}%` : "—"}
          sub={t ? `${t.wins}W / ${t.losses}L` : ""} color="text-cyan-600" />
        <StatCard label="Net Profit" value={t ? `${t.net_profit >= 0 ? "+" : ""}${t.net_profit}` : "—"}
          sub={t ? `staked $${t.staked}` : ""} color={t?.net_profit >= 0 ? "text-emerald-600" : "text-red-600"} />
        <StatCard label="Today" value={ov ? `${ov.today.trades}` : "—"}
          sub={ov ? `${ov.today.wins}W / ${ov.today.losses}L · ${ov.today.net_profit >= 0 ? "+" : ""}${ov.today.net_profit}` : ""}
          color="text-blue-600" />
      </div>

      {/* Latency Telemetry */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-gray-900">Execution Latency</h3>
          <span className="text-xs text-gray-400">last {lat?.sample_size ?? 0} trades</span>
        </div>
        <p className="text-xs text-gray-400 mb-4">
          Signal → Deriv BUY pipeline. Proposal p95 is your true staleness exposure.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
          <div>
            <LatencyRow label="OTP request" avg={lat?.otp_avg != null ? `${lat.otp_avg}ms` : null} />
            <LatencyRow label="WS connect" avg={lat?.ws_avg != null ? `${lat.ws_avg}ms` : null} />
            <LatencyRow label="Proposal RTT" avg={lat?.proposal_avg != null ? `${lat.proposal_avg}ms` : null}
              p95={lat?.proposal_p95} />
          </div>
          <div>
            <LatencyRow label="Buy RTT" avg={lat?.buy_avg != null ? `${lat.buy_avg}ms` : null} p95={lat?.buy_p95} />
            <LatencyRow label="Total (OTP→BUY)" avg={lat?.total_avg != null ? `${lat.total_avg}ms` : null}
              p95={lat?.total_p95} />
          </div>
        </div>
      </div>

      {/* Per-bot / Per-symbol */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {[
          { title: "By Bot", rows: ov?.per_bot, key: "bot" },
          { title: "By Symbol", rows: ov?.per_symbol, key: "symbol" },
        ].map((tbl) => (
          <div key={tbl.title} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h3 className="font-bold text-gray-900">{tbl.title}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{tbl.title.slice(3)}</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Trades</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">W/L</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Win %</th>
                    <th className="px-4 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">P/L</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(tbl.rows || []).map((r) => (
                    <tr key={r[tbl.key]} className="hover:bg-gray-50">
                      <td className="px-4 sm:px-6 py-3 text-sm font-bold text-gray-900 whitespace-nowrap">
                        {tbl.key === "symbol" ? getSymbolName(r.symbol) : r.bot}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-600">{r.trades}</td>
                      <td className="px-4 py-3 text-sm text-right whitespace-nowrap">
                        <span className="text-emerald-600 font-semibold">{r.wins}</span>
                        <span className="text-gray-300"> / </span>
                        <span className="text-red-500 font-semibold">{r.losses}</span>
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-cyan-600 font-bold">{r.win_rate}%</td>
                      <td className={`px-4 sm:px-6 py-3 text-sm text-right font-bold ${r.net_profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                        {r.net_profit >= 0 ? "+" : ""}{r.net_profit}
                      </td>
                    </tr>
                  ))}
                  {(!tbl.rows || tbl.rows.length === 0) && (
                    <tr><td colSpan="5" className="px-6 py-8 text-center text-sm text-gray-400">No data yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* All-users trade log */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 bg-gray-50 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-gray-900">All Trades ({total})</h3>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white text-gray-700 outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="WON">Won</option>
            <option value="LOST">Lost</option>
            <option value="SOLD">Sold</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
                      <tr>
              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">User / Account</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bot / Market</th>
              <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Stake / P&amp;L</th>
              <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">Latency</th>
              <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
            </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {trades.length === 0 ? (
                <tr><td colSpan="10" className="px-6 py-10 text-center text-sm text-gray-400">No trades found.</td></tr>
              ) :               trades.map((tr) => {
                const isOpen = tr.status === "OPEN" || tr.status === "PENDING";
                const d = new Date(tr.start_time);
                const plColor = isOpen ? "text-gray-300" : tr.profit >= 0 ? "text-emerald-600" : "text-red-500";
                return (
                  <tr key={tr.id} className="hover:bg-gray-50">
                    <td className="px-3 sm:px-6 py-3 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">
                        {d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </div>
                      <div className="text-xs text-gray-400">
                        {d.toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" })}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="text-sm font-semibold text-gray-900">{tr.user}</div>
                      <div className="text-xs text-gray-400">{tr.account}</div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="text-sm font-semibold text-gray-900">{tr.bot}</div>
                      <div className="text-xs text-gray-400">
                        {getSymbolName(tr.symbol)} · {tr.contract_type}
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-3 text-right whitespace-nowrap">
                      <span className="text-sm font-bold text-gray-900">${tr.stake.toFixed(2)}</span>
                      <sup className={`ml-1 text-xs font-bold ${plColor}`}>
                        {isOpen ? "—" : `${tr.profit >= 0 ? "+" : ""}${tr.profit.toFixed(2)}`}
                      </sup>
                    </td>
                    <td className="px-3 py-3 text-right text-xs font-mono text-gray-500 whitespace-nowrap">
                      {tr.signal_to_buy_ms != null ? `${Math.round(tr.signal_to_buy_ms)}ms`
                        : tr.total_latency_ms != null ? `${Math.round(tr.total_latency_ms)}ms` : "—"}
                    </td>
                    <td className="px-3 py-3 text-center whitespace-nowrap">
                      {isOpen ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 animate-pulse">LIVE</span>
                      ) : tr.status === "LOST" ? (
                        <span className="text-[10px] font-bold text-red-500 uppercase">Lost</span>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-600 uppercase">
                          {tr.status === "SOLD" ? "Sold" : "Won"}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 sm:px-6 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
          <span className="text-xs text-gray-500">Page {page + 1} / {totalPages}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition">Prev</button>
            <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page + 1 >= totalPages}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}