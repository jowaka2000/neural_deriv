import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../axiosClient";
import toast from "react-hot-toast";
import BotTrades from "./components/BotTrades";

// Deriv demo accounts start with VRT; real accounts don't (CR... etc.)
const isDemoAccount = (acc) =>
  acc?.account_type === "demo" || acc?.account_number?.startsWith("VRT");

export default function BotConfig() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bot, setBot] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Latest assignment for this bot (running OR stopped) — single source of truth
  const [assignment, setAssignment] = useState(null);

  const [config, setConfig] = useState({
    deriv_account_id: "",        // NEVER prefilled — user must actively select
    stake_amount: 1,
    max_trades_per_day: 50,
    max_daily_loss: 50,
    max_daily_profit: 100,
    trade_mode: "demo",
    is_enabled: true,
  });

  const isRunning = assignment?.is_enabled === true;

  // --- Live detection, split by context ---
  // FORM: only true when the user has actually picked a live account
  const selectedAccount = accounts.find((a) => a.id === config.deriv_account_id);
  const formIsLive =
    !!selectedAccount && (config.trade_mode === "live" || !isDemoAccount(selectedAccount));

  // RUNNING: derived from the assignment's own account (independent of form state)
  const runningAccount = accounts.find((a) => a.id === assignment?.deriv_account_id);
  const runningIsLive = !!runningAccount && !isDemoAccount(runningAccount);

  // Which one drives page-level styling
  const pageIsLive = isRunning ? runningIsLive : formIsLive;

  const getVolatilityName = (symbol) => {
    if (!symbol) return "Select an account...";
    if (symbol.includes("100V")) return "Volatility 100 (1s)";
    if (symbol.includes("50V")) return "Volatility 50 (1s)";
    if (symbol.includes("25V")) return "Volatility 25 (1s)";
    if (symbol.includes("10V")) return "Volatility 10 (1s)";
    if (symbol.includes("frx")) return "Forex";
    return symbol;
  };

  useEffect(() => {
    axiosClient.get("/bots").then(({ data }) => {
      const selectedBot = data.find((b) => b.id === id);
      if (selectedBot) setBot(selectedBot);
    });

    axiosClient.get("/accounts").then(({ data }) => setAccounts(data));

    axiosClient.get(`/assignments/bot/${id}`)
      .then(({ data }) => {
        setAssignment(data);
        if (data.is_enabled) {
          // RUNNING: prefill everything so the running view knows the account
          setConfig({
            deriv_account_id: data.deriv_account_id,
            stake_amount: data.stake_amount,
            max_trades_per_day: data.max_trades_per_day,
            max_daily_loss: data.max_daily_loss,
            max_daily_profit: data.max_daily_profit,
            trade_mode: data.trade_mode,
            is_enabled: data.is_enabled,
          });
        } else {
          // STOPPED: prefill the NUMBERS only. Account stays empty —
          // the user must actively re-select it (safety + fixes false red banner)
          setConfig((prev) => ({
            ...prev,
            stake_amount: data.stake_amount,
            max_trades_per_day: data.max_trades_per_day,
            max_daily_loss: data.max_daily_loss,
            max_daily_profit: data.max_daily_profit,
            deriv_account_id: "",
            trade_mode: "demo",
          }));
        }
      })
      .catch(() => setAssignment(null));
  }, [id]);

  const handleAccountChange = (e) => {
    const accountId = e.target.value;
    const selected = accounts.find((a) => a.id === accountId);
    const derivedType = selected
      ? selected.account_type || (isDemoAccount(selected) ? "demo" : "live")
      : "demo";
    setConfig({ ...config, deriv_account_id: accountId, trade_mode: derivedType });
  };

  const handleChange = (e) => {
    setConfig({ ...config, [e.target.name]: e.target.value });
  };

  const handleStartBot = async (e) => {
    e.preventDefault();
    if (!config.deriv_account_id) {
      toast.error("Please select a Deriv account to start trading.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await axiosClient.post("/assignments", {
        ...config,
        bot_id: id,
        stake_amount: parseFloat(config.stake_amount),
        max_trades_per_day: parseInt(config.max_trades_per_day),
        max_daily_loss: parseFloat(config.max_daily_loss),
        max_daily_profit: parseFloat(config.max_daily_profit),
      });
      setAssignment(data);
      setConfig((prev) => ({ ...prev, is_enabled: true }));
      toast.success("Bot activated! It will start trading on the next signal.");
    } catch (err) {
      const message = err.response?.data?.detail || "Failed to start bot.";
      toast.error(typeof message === "object" ? JSON.stringify(message) : message);
    } finally {
      setLoading(false);
    }
  };

  const handleStopBot = async () => {
    if (!assignment) return;
    setLoading(true);
    try {
      await axiosClient.delete(`/assignments/${assignment.id}`);
      setAssignment((prev) => ({ ...prev, is_enabled: false }));
      // Clear the account selection immediately — form keeps the saved
      // numbers but shows an empty dropdown (no phantom red banner)
      setConfig((prev) => ({ ...prev, deriv_account_id: "", trade_mode: "demo" }));
      toast.success("Bot stopped. Your settings are saved for next time.");
    } catch (err) {
      toast.error("Failed to stop bot.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen pb-10 ${pageIsLive && !isRunning ? "bg-red-50" : "bg-gray-50"}`}>
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">

        {/* HEADER */}
        <div className="mb-6 flex justify-between items-end">
          <div>
            <button onClick={() => navigate("/dashboard/bots")} className="text-sm text-gray-500 hover:text-gray-800 mb-2 flex items-center gap-1 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
              Back to Bots
            </button>
            <h2 className={`text-3xl font-bold ${pageIsLive ? "text-red-900" : "text-gray-900"}`}>
              {bot?.name || "Configure Bot"}
            </h2>
            <p className="text-gray-500 mt-1">{bot?.description}</p>
          </div>

          {isRunning && (
            <div className={`px-4 py-2 rounded-lg border flex items-center gap-2 ${runningIsLive ? "border-red-200 bg-red-50 text-red-700" : "border-green-200 bg-green-50 text-green-700"}`}>
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="font-bold text-sm">ACTIVE</span>
            </div>
          )}
        </div>

        {/* BOT PAUSED BY ADMIN */}
        {!bot?.is_active && (
          <div className="bg-white border-2 border-yellow-300 rounded-2xl p-12 text-center shadow-sm">
            <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Bot is Paused</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              This strategy is currently disabled by an administrator.
            </p>
            <button onClick={() => navigate("/dashboard/bots")}
              className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-xl transition">
              Back to Bots
            </button>
          </div>
        )}

        {bot?.is_active && (
          <>

            {/* LIVE WARNING — only shows when a live account is ACTIVELY selected */}
            {formIsLive && !isRunning && (
              <div className="mb-6 bg-red-600 border border-red-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-3 text-white">
                  <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                  <div>
                    <h4 className="font-bold">REAL MONEY ACCOUNT SELECTED</h4>
                    <p className="text-sm text-red-100">Starting this bot will trade with real funds. Double-check your stake and limits.</p>
                  </div>
                </div>
                <button
                  onClick={() => handleAccountChange({ target: { value: "" } })}
                  className="text-white bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-semibold transition shrink-0"
                >
                  Switch Account
                </button>
              </div>
            )}

            {/* BOT RUNNING VIEW */}
            {isRunning ? (
              <div className="bg-white rounded-2xl border shadow-sm overflow-hidden mb-8">
                <div className={`p-6 border-b ${runningIsLive ? "bg-red-50 border-red-100" : "bg-green-50 border-green-100"}`}>
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-full ${runningIsLive ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}`}>
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Bot is Running {runningIsLive ? "— LIVE" : "— DEMO"}
                      </h3>
                      <p className="text-sm text-gray-500">Actively monitoring market conditions and executing trades.</p>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-xs text-gray-400 uppercase">Stake</p>
                      <p className="text-xl font-bold text-gray-900">${assignment.stake_amount}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-xs text-gray-400 uppercase">Max Trades/Day</p>
                      <p className="text-xl font-bold text-gray-900">{assignment.max_trades_per_day}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-xs text-gray-400 uppercase">Stop Loss</p>
                      <p className="text-xl font-bold text-red-600">${assignment.max_daily_loss}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-xs text-gray-400 uppercase">Take Profit</p>
                      <p className="text-xl font-bold text-emerald-600">${assignment.max_daily_profit}</p>
                    </div>
                  </div>

                  <button onClick={handleStopBot} disabled={loading}
                    className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold rounded-xl border border-gray-300 transition disabled:opacity-50 flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                        <span>Stopping...</span>
                      </>
                    ) : (
                      "Stop Bot"
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* CONFIGURATION FORM VIEW — numbers prefilled, account empty */
              <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden mb-8 ${formIsLive ? "border-red-400" : "border-gray-200"}`}>
                <form onSubmit={handleStartBot} className="p-6 sm:p-8 space-y-6">

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Trading Account <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      name="deriv_account_id"
                      value={config.deriv_account_id}
                      onChange={handleAccountChange}
                      className={`w-full px-4 py-3 bg-white border rounded-xl outline-none transition focus:ring-2 ${formIsLive ? "border-red-300 focus:border-red-500 focus:ring-red-200 text-red-900" : "border-gray-300 focus:border-cyan-500 focus:ring-cyan-200 text-gray-900"}`}
                    >
                      <option value="">Choose an account to start...</option>
                      {accounts.map((acc) => {
                        const demo = isDemoAccount(acc);
                        return (
                          <option key={acc.id} value={acc.id}>
                            {acc.token_name} ({getVolatilityName(acc.account_number)}) — {demo ? "DEMO" : "LIVE"}
                          </option>
                        );
                      })}
                    </select>
                    {formIsLive && (
                      <p className="mt-2 text-xs font-semibold text-red-600 flex items-center gap-1">
                        ⚠️ Live account selected — trades will use REAL funds.
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Stake Amount ($)</label>
                      <input type="number" step="0.1" name="stake_amount" required
                        value={config.stake_amount} onChange={handleChange}
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-900" />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Max Trades / Day</label>
                      <input type="number" name="max_trades_per_day" required
                        value={config.max_trades_per_day} onChange={handleChange}
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-900" />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Stop Loss ($ / day)</label>
                      <input type="number" step="0.1" name="max_daily_loss" required
                        value={config.max_daily_loss} onChange={handleChange}
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-900" />
                      <p className="mt-1 text-xs text-gray-400">Halts new trades when today's NET P/L reaches −this amount.</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Take Profit ($ / day)</label>
                      <input type="number" step="0.1" name="max_daily_profit" required
                        value={config.max_daily_profit} onChange={handleChange}
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-900" />
                      <p className="mt-1 text-xs text-gray-400">Pauses new trades when today's NET P/L reaches +this amount.</p>
                    </div>
                  </div>

                  <div className="pt-4">
                    <button type="submit" disabled={loading || !config.deriv_account_id}
                      className={`w-full py-4 font-bold rounded-xl text-white shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${formIsLive ? "bg-red-600 hover:bg-red-700 shadow-red-200" : "bg-cyan-600 hover:bg-cyan-700 shadow-cyan-200"}`}>
                      {loading ? (
                        <>
                          <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                          <span>{formIsLive ? "Starting Live..." : "Starting Demo..."}</span>
                        </>
                      ) : (
                        formIsLive ? "Start Live Trading" : "Start Demo Trading"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </>
        )}

        {/* TRADE HISTORY — shows for running AND stopped assignments */}
        {assignment ? (
          <BotTrades assignmentId={assignment.id} />
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-6 text-center text-gray-400">
              Start a bot assignment to view trade history.
            </div>
          </div>
        )}

      </div>
    </div>
  );
}