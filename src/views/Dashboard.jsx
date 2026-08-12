import { motion } from "framer-motion";
import { useAuthContextProvider } from "../contexts/AuthContextProvider";
import { useWebSocket } from "../contexts/WebSocketContext";

export default function Dashboard() {
  const { user } = useAuthContextProvider();
  const { logs, isConnected } = useWebSocket();

  // Calculate mock stats based on logs
  const signalsCount = logs.filter(log => log.type === "signal").length;
  const tradesCount = logs.filter(log => log.type === "execution").length;

  const stats = [
    { name: "Live Signals", value: signalsCount, color: "text-cyan-600" },
    { name: "Executed Trades", value: tradesCount, color: "text-blue-600" },
    { name: "WS Status", value: isConnected ? "Connected" : "Connecting...", color: isConnected ? "text-green-600" : "text-yellow-600" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800">Welcome back, {user?.name}</h2>
        <p className="text-gray-500 mt-1">Live trading terminal & execution monitor.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((stat, index) => (
          <motion.div 
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white border border-gray-200 p-6 rounded-xl shadow-sm"
          >
            <p className="text-sm text-gray-500 font-medium">{stat.name}</p>
            <p className={`text-3xl font-bold mt-2 ${stat.color}`}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Live Execution Log */}
      <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Live Execution Stream</h3>
          <div className={`px-3 py-1 text-xs rounded-full font-medium ${isConnected ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
            {isConnected ? "LIVE" : "CONNECTING..."}
          </div>
        </div>

        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
          {logs.length === 0 ? (
            <div className="text-center text-gray-400 py-10">
              Waiting for live market signals and trades...
            </div>
          ) : (
            logs.map((log, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-4 rounded-lg border flex items-center justify-between ${
                  log.type === 'signal' ? 'bg-cyan-50 border-cyan-200' : 'bg-green-50 border-green-200'
                }`}
              >
                {log.type === 'signal' ? (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🚨</span>
                      <div>
                        <p className="font-semibold text-gray-800">SIGNAL DETECTED</p>
                        <p className="text-sm text-gray-500">{log.data.action} on {log.data.symbol}</p>
                      </div>
                    </div>
                    <span className="text-sm font-mono text-cyan-700">RSI: {log.data.rsi.toFixed(2)}</span>
                  </>
                ) : (
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">✅</span>
                      <div>
                        <p className="font-semibold text-gray-800">TRADE EXECUTED</p>
                        <p className="text-sm text-gray-500">{log.data.action} on {log.data.symbol} via {log.data.account}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-mono text-green-700">ID: {log.data.contract_id}</p>
                      <p className="text-xs text-gray-400">Bal: ${log.data.balance}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}