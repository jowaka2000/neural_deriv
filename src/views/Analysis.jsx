import { useState, useEffect, useRef } from "react";

const VOLATILITY_SYMBOLS = [
  { code: "1HZ10V", name: "Volatility 10 (1s)" },
  { code: "1HZ25V", name: "Volatility 25 (1s)" },
  { code: "1HZ50V", name: "Volatility 50 (1s)" },
  { code: "1HZ75V", name: "Volatility 75 (1s)" },
  { code: "1HZ100V", name: "Volatility 100 (1s)" },
];

export default function Analysis() {
  const [selectedSymbol, setSelectedSymbol] = useState("1HZ100V");
  const [analytics, setAnalytics] = useState(null);
  const wsRef = useRef(null);

  useEffect(() => {
    // Connect to the existing Dashboard WebSocket
    const ws = new WebSocket("ws://localhost:8000/ws/dashboard");
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("Analysis WS connected");
      // Start the polling loop
      requestAnalytics();
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      // If we receive analytics data, update the state
      if (data.type === "analytics") {
        setAnalytics(data);
      }
    };

    return () => ws.close();
  }, []);

  // Function to ask backend for data every 2 seconds
  const requestAnalytics = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ action: "get_analytics", symbol: selectedSymbol }));
    }
    setTimeout(requestAnalytics, 2000);
  };

  // When dropdown changes, update the state and immediately request new data
  const handleSymbolChange = (e) => {
    setSelectedSymbol(e.target.value);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ action: "get_analytics", symbol: e.target.value }));
    }
  };

  const maxPct = analytics?.digits ? Math.max(...Object.values(analytics.digits).map(d => d.percentage), 10) : 10;
console.log(analytics)
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Market Analytics (Live WebSocket)</h2>
        <select 
          value={selectedSymbol} 
          onChange={handleSymbolChange}
          className="px-4 py-2 bg-white border border-gray-300 rounded-lg outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500"
        >
          {VOLATILITY_SYMBOLS.map(sym => (
            <option key={sym.code} value={sym.code}>{sym.name}</option>
          ))}
        </select>
      </div>

      {/* Live Accumulator Barriers Card */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Live Accumulator Barriers</h3>
        {analytics?.accu_barriers ? (
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-red-50 p-4 rounded-lg border border-red-200 text-center">
              <p className="text-sm text-red-500 font-medium">Upper Bound (High)</p>
              <p className="text-2xl font-bold text-red-700 mt-1">{analytics.accu_barriers.high}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
              <p className="text-sm text-green-500 font-medium">Lower Bound (Low)</p>
              <p className="text-2xl font-bold text-green-700 mt-1">{analytics.accu_barriers.low}</p>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-400 py-4">
            No active ACCU barrier stream for this symbol. Start an Accumulator bot to view live barriers.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Digit Frequencies */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Last 1000 Ticks Digit Frequency</h3>
          <div className="space-y-3">
            {analytics?.digits ? (
              Object.entries(analytics.digits).map(([digit, data]) => (
                <div key={digit} className="flex items-center gap-4">
                  <span className="text-2xl font-bold w-8 text-gray-800">{digit}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                    <div 
                      className="bg-cyan-500 h-full rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                      style={{ width: `${(data.percentage / maxPct) * 100}%` }}
                    >
                      <span className="text-xs font-bold text-white">{data.percentage}%</span>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 w-16 text-right">{data.count} ticks</span>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-400 py-10">Waiting for tick data...</div>
            )}
          </div>
        </div>

        {/* Accumulator Round History */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Accumulator Round History (Ticks)</h3>
          
          <div className="mb-4 p-4 bg-cyan-50 rounded-lg flex justify-between items-center">
            <span className="text-sm text-gray-600 font-medium">Average Round Length:</span>
            <span className="text-xl font-bold text-cyan-700">
              {analytics?.accu_avg_round ? `${analytics.accu_avg_round} ticks` : "N/A"}
            </span>
          </div>

          <div className="max-h-80 overflow-y-auto pr-2">
            {analytics?.accu_history && analytics.accu_history.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {analytics.accu_history.slice().reverse().map((ticks, index) => (
                  <span 
                    key={index} 
                    className={`px-3 py-1 rounded-lg text-sm font-medium ${
                      ticks > 20 ? 'bg-green-100 text-green-700' : ticks > 10 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {ticks}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-10">
                No ACCU rounds recorded yet. Start an Accumulator bot to track rounds.
              </div>
            )}
          </div>
        </div>


        {/* Accumulator Round History */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Accumulator Round History (Ticks)</h3>
          
          <div className="mb-4 p-4 bg-cyan-50 rounded-lg flex justify-between items-center">
            <span className="text-sm text-gray-600 font-medium">Average Round Length:</span>
            <span className="text-xl font-bold text-cyan-700">
              {analytics?.accu_avg_round ? `${analytics.accu_avg_round} ticks` : "N/A"}
            </span>
          </div>

          <div className="max-h-80 overflow-y-auto pr-2">
            {analytics?.accu_history && analytics.accu_history.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {/* This maps over the array of past rounds provided by Deriv */}
                {analytics.accu_history.slice().reverse().map((ticks, index) => (
                  <span 
                    key={index} 
                    className={`px-3 py-1 rounded-lg text-sm font-medium ${
                      ticks > 20 ? 'bg-green-100 text-green-700' : ticks > 10 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {ticks}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-10">
                No ACCU rounds recorded yet.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}