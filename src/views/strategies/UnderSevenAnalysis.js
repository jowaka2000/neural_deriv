import { useState, useEffect, useCallback } from "react";
import { Link, useParams } from "react-router-dom";

const VOLATILITY_SYMBOLS = [
  { code: "1HZ10V", name: "Volatility 10 (1s)" },
  { code: "1HZ25V", name: "Volatility 25 (1s)" },
  { code: "1HZ50V", name: "Volatility 50 (1s)" },
  { code: "1HZ75V", name: "Volatility 75 (1s)" },
  { code: "1HZ100V", name: "Volatility 100 (1s)" },
];

export default function UnderSevenAnalysis() {
  const { symbol: urlSymbol } = useParams();
  const [selectedSymbol, setSelectedSymbol] = useState(urlSymbol || "1HZ100V");
  const [distribution, setDistribution] = useState(null);
  const [strategy, setStrategy] = useState(null);
  const [rawDigits, setRawDigits] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [distRes, stratRes, rawRes] = await Promise.all([
        fetch(`http://localhost:8000/api/analytics/${selectedSymbol}/distribution`),
        fetch(`http://localhost:8000/api/analytics/${selectedSymbol}/strategy/under-seven`),
        fetch(`http://localhost:8000/api/analytics/${selectedSymbol}/raw?last_n=30`),
      ]);

      const distData = await distRes.json();
      const stratData = await stratRes.json();
      const rawData = await rawRes.json();

      if (distData.symbol) setDistribution(distData);
      if (stratData.symbol) setStrategy(stratData);
      if (rawData.symbol) setRawDigits(rawData);

      setLastUpdate(new Date());
      setLoading(false);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  }, [selectedSymbol]);

  useEffect(() => {
    setLoading(true);
    setDistribution(null);
    setStrategy(null);
    setRawDigits(null);
    fetchData();
    const interval = setInterval(fetchData, 1000);
    return () => clearInterval(interval);
  }, [selectedSymbol, fetchData]);

  const getBarColor = (digit, pct) => {
    if ([7, 8, 9].includes(digit)) {
      return pct < 10 ? "bg-emerald-500" : "bg-rose-500";
    }
    return "bg-blue-500";
  };

  const getDeviationColor = (deviation) => {
    if (deviation > 2) return "text-rose-600";
    if (deviation < -2) return "text-emerald-600";
    return "text-gray-500";
  };

  const getDeviationBg = (deviation) => {
    if (deviation > 2) return "bg-rose-50 border-rose-200";
    if (deviation < -2) return "bg-emerald-50 border-emerald-200";
    return "bg-gray-50 border-gray-200";
  };

  const getUnderTotal = () => {
    if (!distribution?.digits) return "—";
    let total = 0;
    for (let d = 0; d < 7; d++) {
      const data = distribution.digits[String(d)];
      if (data) total += data.percentage;
    }
    return total.toFixed(1);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Link
          to="/dashboard/analysis"
          className="text-blue-600 hover:text-blue-800 font-medium"
        >
          ← Strategy Hub
        </Link>
        <span className="text-gray-400">/</span>
        <span className="text-gray-700 font-medium">Under Seven</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <span className="text-4xl">7️⃣</span>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Under Seven Strategy</h1>
            <p className="text-gray-500 mt-1">
              Trade DIGITUNDER 7 when digits 7, 8, 9 are cold and digit 9 appears
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdate && (
            <span className="text-xs text-gray-400">
              Updated: {lastUpdate.toLocaleTimeString()}
            </span>
          )}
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
      </div>

      {/* Strategy Status Banner */}
      <div
        className={`p-5 rounded-2xl border-2 transition-all duration-500 ${
          strategy?.signal_ready
            ? "bg-emerald-50 border-emerald-400 shadow-lg shadow-emerald-100"
            : "bg-gray-50 border-gray-200"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-5 h-5 rounded-full ${strategy?.signal_ready ? "bg-emerald-500 animate-pulse" : "bg-gray-300"}`}
            />
            <div>
              <h3 className="font-bold text-gray-900 text-lg">
                {strategy?.signal_ready ? "⚡ SIGNAL READY - Waiting for Digit 9" : "⏸ Conditions Not Met"}
              </h3>
              <p className="text-sm text-gray-500">
                All three conditions must be true for signal to arm
              </p>
            </div>
          </div>
          <div
            className={`px-5 py-2.5 rounded-xl font-bold text-sm ${
              strategy?.signal_ready
                ? "bg-emerald-500 text-white"
                : "bg-gray-200 text-gray-500"
            }`}
          >
            {strategy?.signal_ready ? "ARMED" : "DISABLED"}
          </div>
        </div>

        {/* Condition Cards */}
        <div className="grid grid-cols-3 gap-4 mt-5">
          {[7, 8, 9].map((d) => {
            const pct = strategy?.conditions?.[`digit_${d}_pct`] || 0;
            const under = strategy?.conditions?.[`${d}_under`];
            const threshold = strategy?.conditions?.threshold || 10;
            const barWidth = Math.min((pct / 15) * 100, 100);
            return (
              <div
                key={d}
                className={`rounded-xl p-4 border-2 transition-all ${
                  under
                    ? "bg-white border-emerald-300"
                    : "bg-white border-rose-300"
                }`}
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="font-mono font-bold text-xl text-gray-700">Digit {d}</span>
                  <span
                    className={`text-2xl font-bold ${
                      under ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {pct.toFixed(1)}%
                  </span>
                </div>
                <div className="relative h-4 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-gray-400 z-10"
                    style={{ left: `${(threshold / 15) * 100}%` }}
                  />
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      under ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-xs text-gray-400">0%</span>
                  <span className="text-xs text-gray-500">
                    Must be &lt; {threshold}%
                  </span>
                  <span className="text-xs text-gray-400">15%</span>
                </div>
                <div className="mt-2 text-center">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold ${
                      under
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {under ? "✅ PASS" : "❌ FAIL"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Digit Distribution - 2 columns */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-gray-900">Digit Distribution</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {distribution?.total_samples || 0} samples • Expected: 10.00% each
              </p>
            </div>
            {distribution && (
              <div className="flex gap-4 text-xs">
                <span className="text-gray-400">
                  Most: <span className="font-bold text-rose-600">{distribution.most_frequent.digit} ({distribution.most_frequent.pct}%)</span>
                </span>
                <span className="text-gray-400">
                  Least: <span className="font-bold text-emerald-600">{distribution.least_frequent.digit} ({distribution.least_frequent.pct}%)</span>
                </span>
              </div>
            )}
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : distribution?.digits ? (
              <div className="space-y-2.5">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                  const data = distribution.digits[String(d)];
                  if (!data) return null;
                  const barWidth = Math.min((data.percentage / 15) * 100, 100);
                  return (
                    <div key={d} className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
                          [7, 8, 9].includes(d)
                            ? data.percentage < 10
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {d}
                      </div>
                      <div className="flex-1 relative">
                        <div className="h-8 bg-gray-50 rounded-lg overflow-hidden">
                          <div
                            className={`h-full rounded-lg transition-all duration-500 flex items-center px-3 ${getBarColor(d, data.percentage)}`}
                            style={{ width: `${barWidth}%` }}
                          >
                            {barWidth > 20 && (
                              <span className="text-white font-bold text-sm">{data.percentage.toFixed(1)}%</span>
                            )}
                          </div>
                        </div>
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-gray-300"
                          style={{ left: `${(10 / 15) * 100}%` }}
                        />
                      </div>
                      <div
                        className={`w-20 text-right text-sm font-mono font-medium px-2 py-1 rounded-lg border ${getDeviationBg(data.deviation)} ${getDeviationColor(data.deviation)}`}
                      >
                        {data.deviation > 0 ? "+" : ""}{data.deviation.toFixed(1)}%
                      </div>
                      <div className="w-16 text-right text-xs text-gray-400 font-mono">
                        {data.count}×
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-16">Waiting for data...</div>
            )}
          </div>

          <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex gap-6 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-blue-500" />
              <span>Normal (0-6)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-emerald-500" />
              <span>Cold (7-9 under 10%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-rose-500" />
              <span>Hot (7-9 over 10%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-0.5 h-3 bg-gray-400" />
              <span>Expected 10%</span>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* How It Works */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <h3 className="font-bold text-gray-900 mb-3">How It Works</h3>
            <ol className="space-y-2 text-sm text-gray-600">
              <li className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                <span>Monitor digits 7, 8, 9 frequency</span>
              </li>
              <li className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                <span>Wait for all three to drop below 10%</span>
              </li>
              <li className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                <span>Signal arms - ready for trigger</span>
              </li>
              <li className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
                <span>Digit 9 appears → INSTANT trade</span>
              </li>
              <li className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center text-xs font-bold flex-shrink-0">5</span>
                <span>Bet next digit will be 0-6 (UNDER 7)</span>
              </li>
            </ol>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <h3 className="font-bold text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">Total Samples</span>
                <span className="font-bold text-gray-900">
                  {distribution?.total_samples?.toLocaleString() || "—"}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">Max Deviation</span>
                <span className={`font-bold ${getDeviationColor(distribution?.max_deviation || 0)}`}>
                  {distribution?.max_deviation
                    ? `${distribution.max_deviation > 0 ? "+" : ""}${distribution.max_deviation.toFixed(2)}%`
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">Under 7 Total</span>
                <span className="font-bold text-blue-600">{getUnderTotal()}%</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-gray-500">Over 6 Total</span>
                <span className="font-bold text-gray-600">
                  {distribution?.digits ? (100 - parseFloat(getUnderTotal())).toFixed(1) : "—"}%
                </span>
              </div>
            </div>
          </div>

          {/* Last 30 Digits */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Last 30 Digits</h3>
              <p className="text-xs text-gray-400 mt-0.5">Most recent first</p>
            </div>
            <div className="p-4">
              {rawDigits?.digits?.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {rawDigits.digits.slice().reverse().map((d, i) => (
                    <div
                      key={i}
                      className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm ${
                        i === 0
                          ? "bg-gray-900 text-white ring-2 ring-blue-500 ring-offset-1"
                          : d === 9
                          ? "bg-amber-100 text-amber-700 ring-1 ring-amber-300"
                          : [7, 8, 9].includes(d)
                          ? "bg-rose-100 text-rose-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                      title={i === 0 ? "LATEST" : d === 9 ? "TRIGGER DIGIT" : `Digit ${d}`}
                    >
                      {d}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-400 py-8 text-sm">Waiting for digits...</div>
              )}
            </div>
            <div className="px-5 py-2 bg-gray-50 border-t border-gray-100 flex gap-4 text-[10px] text-gray-400">
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-gray-900" /> Latest
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded bg-amber-300" /> Trigger (9)
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded bg-rose-200" /> High (7-9)
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded bg-gray-200" /> Low (0-6)
              </span>
            </div>
          </div>

          {/* Trade Specs */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <h3 className="font-bold text-gray-900 mb-3">Trade Specification</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-1.5 border-b border-gray-50">
                <span className="text-gray-500">Contract Type</span>
                <span className="font-mono font-medium text-gray-900">DIGITUNDER</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-50">
                <span className="text-gray-500">Barrier</span>
                <span className="font-mono font-medium text-gray-900">7</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-50">
                <span className="text-gray-500">Duration</span>
                <span className="font-mono font-medium text-gray-900">1 tick</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-gray-500">Payout</span>
                <span className="font-mono font-medium text-emerald-600">~88%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}