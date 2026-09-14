import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const STRATEGIES = [
  {
    id: "under-seven",
    name: "Under Seven",
    icon: "7️⃣",
    tagline: "Digit prediction when 7, 8, 9 go cold",
    description:
      "Monitors digit frequency of last 1,000 ticks. When digits 7, 8, and 9 all fall below 10% and digit 9 appears, instantly places a DIGITUNDER 7 trade for the next tick.",
    conditions: ["Digit 7 < 10%", "Digit 8 < 10%", "Digit 9 < 10%", "Trigger: Last digit = 9"],
    contractType: "DIGITUNDER",
    barrier: 7,
    duration: "1 tick",
    expectedWinRate: "70%",
    riskLevel: "Medium",
    riskColor: "yellow",
    statusEndpoint: "/api/analytics/{symbol}/strategy/under-seven",
    link: "/dashboard/analysis/under-seven",
    available: true,
  },
  {
    id: "over-seven",
    name: "Over Seven",
    icon: "7⬆️",
    tagline: "Digit prediction when 0-6 go cold",
    description:
      "Opposite of Under Seven. When digits 0 through 6 are underrepresented and specific trigger appears, places a DIGITOVER 7 trade.",
    conditions: ["Digits 0-6 avg < 10%", "Trigger: Last digit = 0"],
    contractType: "DIGITOVER",
    barrier: 7,
    duration: "1 tick",
    expectedWinRate: "70%",
    riskLevel: "Medium",
    riskColor: "yellow",
    link: "/dashboard/analysis/over-seven",
    available: false,
  },
  {
    id: "rsi",
    name: "RSI Reversal",
    icon: "📈",
    tagline: "Trade RSI overbought/oversold reversals",
    description:
      "Uses Relative Strength Index on 500-tick buffer. Enters CALL when RSI drops below oversold threshold and starts recovering, or PUT when RSI falls from overbought.",
    conditions: ["RSI < 30 (oversold)", "RSI > 70 (overbought)", "Reversal confirmation"],
    contractType: "CALL/PUT",
    barrier: null,
    duration: "5 ticks",
    expectedWinRate: "60-65%",
    riskLevel: "Medium-High",
    riskColor: "orange",
    link: "/dashboard/analysis/rsi",
    available: false,
  },
  {
    id: "accumulator",
    name: "Accumulator Hunter",
    icon: "🎯",
    tagline: "Ride accumulator rounds based on history",
    description:
      "Tracks live ACCU barrier distances and historical round lengths. Enters when conditions suggest a long round is likely, then auto-sells at target profit.",
    conditions: ["Barriers far from price", "Avg round > threshold", "Low volatility"],
    contractType: "ACCU",
    barrier: "Dynamic",
    duration: "Variable",
    expectedWinRate: "65-75%",
    riskLevel: "High",
    riskColor: "red",
    link: "/dashboard/analysis/accumulator",
    available: false,
  },
  {
    id: "even-odd",
    name: "Even/Odd Streak",
    icon: "🔄",
    tagline: "Fade long even or odd digit streaks",
    description:
      "Counts consecutive even or odd digits. After a long streak (e.g., 5+ same parity), bets the streak will break on the next tick.",
    conditions: ["Streak >= 5", "Even or Odd", "Mean reversion"],
    contractType: "DIGITEVEN/DIGITODD",
    barrier: null,
    duration: "1 tick",
    expectedWinRate: "55-60%",
    riskLevel: "Low",
    riskColor: "green",
    link: "/dashboard/analysis/even-odd",
    available: false,
  },
  {
    id: "digit-match",
    name: "Digit Match",
    icon: "🎯",
    tagline: "Predict the most frequent digit",
    description:
      "Identifies the hottest digit (most frequent) and places a DIGITMATCH trade when conditions align for the trend to continue.",
    conditions: ["Hottest digit > 12%", "Price in range", "Momentum confirmed"],
    contractType: "DIGITMATCH",
    barrier: "Dynamic",
    duration: "1 tick",
    expectedWinRate: "55-60%",
    riskLevel: "Medium",
    riskColor: "yellow",
    link: "/dashboard/analysis/digit-match",
    available: false,
  },
];

const VOLATILITY_SYMBOLS = [
  { code: "1HZ10V", name: "Vol 10" },
  { code: "1HZ25V", name: "Vol 25" },
  { code: "1HZ50V", name: "Vol 50" },
  { code: "1HZ75V", name: "Vol 75" },
  { code: "1HZ100V", name: "Vol 100" },
];

export default function Analysis() {
  const [selectedSymbol, setSelectedSymbol] = useState("1HZ100V");
  const [statuses, setStatuses] = useState({});

  // Fetch status for available strategies
  useEffect(() => {
    const fetchStatuses = async () => {
      const newStatuses = {};
      for (const strategy of STRATEGIES) {
        if (strategy.available && strategy.statusEndpoint) {
          try {
            const endpoint = strategy.statusEndpoint.replace("{symbol}", selectedSymbol);
            const res = await fetch(`http://localhost:8000${endpoint}`);
            const data = await res.json();
            newStatuses[strategy.id] = data;
          } catch (err) {
            newStatuses[strategy.id] = null;
          }
        }
      }
      setStatuses(newStatuses);
    };

    fetchStatuses();
    const interval = setInterval(fetchStatuses, 2000);
    return () => clearInterval(interval);
  }, [selectedSymbol]);

  const getRiskBadge = (level, color) => {
    const colors = {
      green: "bg-emerald-100 text-emerald-700 border-emerald-200",
      yellow: "bg-amber-100 text-amber-700 border-amber-200",
      orange: "bg-orange-100 text-orange-700 border-orange-200",
      red: "bg-rose-100 text-rose-700 border-rose-200",
    };
    return colors[color] || colors.yellow;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Strategy Hub</h1>
          <p className="text-gray-500 mt-1">
            Select a strategy to view detailed analysis and live signals
          </p>
        </div>
        <select
          value={selectedSymbol}
          onChange={(e) => setSelectedSymbol(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-900 font-medium focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
        >
          {VOLATILITY_SYMBOLS.map((sym) => (
            <option key={sym.code} value={sym.code}>
              {sym.name}
            </option>
          ))}
        </select>
      </div>

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wide">Total Strategies</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{STRATEGIES.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wide">Active</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {STRATEGIES.filter((s) => s.available).length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wide">Ready Signals</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {Object.values(statuses).filter((s) => s?.signal_ready).length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wide">Monitoring</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{selectedSymbol}</p>
        </div>
      </div>

      {/* Strategy Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {STRATEGIES.map((strategy) => {
          const status = statuses[strategy.id];
          const isReady = status?.signal_ready;
          const isActive = strategy.available;

          return (
            <Link
              key={strategy.id}
              to={strategy.available ? strategy.link : "#"}
              className={`block rounded-2xl border-2 transition-all duration-300 ${
                !isActive
                  ? "bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed"
                  : isReady
                  ? "bg-white border-emerald-400 shadow-lg shadow-emerald-50 hover:shadow-xl hover:border-emerald-500"
                  : "bg-white border-gray-200 hover:border-blue-300 hover:shadow-md"
              }`}
              onClick={(e) => {
                if (!isActive) e.preventDefault();
              }}
            >
              {/* Card Header */}
              <div className="p-5 pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{strategy.icon}</span>
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">{strategy.name}</h3>
                      <p className="text-sm text-gray-500">{strategy.tagline}</p>
                    </div>
                  </div>
                  {isActive && (
                    <div
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        isReady
                          ? "bg-emerald-500 text-white animate-pulse"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {isReady ? "READY" : "WAITING"}
                    </div>
                  )}
                  {!isActive && (
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-gray-200 text-gray-400">
                      SOON
                    </span>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="px-5 pb-4">
                <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
                  {strategy.description}
                </p>
              </div>

              {/* Conditions */}
              <div className="px-5 pb-4">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">
                  Entry Conditions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {strategy.conditions.map((cond, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium"
                    >
                      {cond}
                    </span>
                  ))}
                </div>
              </div>

              {/* Live Status (for active strategies) */}
              {isActive && status && (
                <div className="px-5 pb-4">
                  <div className="bg-gray-50 rounded-xl p-3 space-y-2">
                    {strategy.id === "under-seven" && (
                      <div className="grid grid-cols-3 gap-2">
                        {[7, 8, 9].map((d) => {
                          const pct = status.conditions?.[`digit_${d}_pct`] || 0;
                          const under = status.conditions?.[`${d}_under`];
                          return (
                            <div key={d} className="text-center">
                              <div className="text-xs text-gray-400">D{d}</div>
                              <div
                                className={`text-sm font-bold ${
                                  under ? "text-emerald-600" : "text-rose-600"
                                }`}
                              >
                                {pct.toFixed(1)}%
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="px-5 py-3 bg-gray-50 rounded-b-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium border ${getRiskBadge(
                      strategy.riskLevel,
                      strategy.riskColor
                    )}`}
                  >
                    {strategy.riskLevel}
                  </span>
                  <span className="text-xs text-gray-400">
                    {strategy.contractType} • {strategy.duration}
                  </span>
                </div>
                <span className="text-xs text-gray-400">
                  Est. {strategy.expectedWinRate}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Info Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <span className="text-blue-500 text-lg">💡</span>
        <div>
          <p className="text-sm text-blue-800 font-medium">
            Strategies marked "SOON" are in development
          </p>
          <p className="text-sm text-blue-600 mt-1">
            Active strategies show live data. Click to view detailed analysis, digit distribution, and trade signals.
          </p>
        </div>
      </div>
    </div>
  );
}