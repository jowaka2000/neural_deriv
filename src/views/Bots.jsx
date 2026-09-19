import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../axiosClient";
import { motion } from "framer-motion";

export default function Bots() {
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      axiosClient.get("/bots"),
      Promise.resolve({ data: { total_trades_today: 142, total_profit: 124.50 } })
    ]).then(([{ data: botsData }]) => {
      setBots(botsData);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Trading Bots</h2>
          <p className="text-gray-500 text-sm mt-1">
            Select a strategy to configure and start automated trading
          </p>
        </div>
      </div>

      {/* Quick Stats Banner — 3 across on all screens, compact on mobile */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="bg-white p-3 sm:p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-[10px] sm:text-xs text-gray-400 uppercase font-semibold">
            Active
          </p>
          <p className="text-lg sm:text-2xl font-bold text-gray-900 mt-1">
            {bots.filter(b => b.is_active).length}
            <span className="text-xs sm:text-sm text-gray-400 font-normal">/{bots.length}</span>
          </p>
        </div>
        <div className="bg-white p-3 sm:p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-[10px] sm:text-xs text-gray-400 uppercase font-semibold">
            Trades (24h)
          </p>
          <p className="text-lg sm:text-2xl font-bold text-cyan-600 mt-1">142</p>
        </div>
        <div className="bg-white p-3 sm:p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-[10px] sm:text-xs text-gray-400 uppercase font-semibold">
            Profit (24h)
          </p>
          <p className="text-lg sm:text-2xl font-bold text-emerald-600 mt-1">+$124.50</p>
        </div>
      </div>

      {/* Bots Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-8 h-8 border-4 border-cyan-200 border-t-cyan-600 rounded-full animate-spin" />
        </div>
      ) : bots.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center">
          <div className="text-5xl mb-4">🤖</div>
          <h3 className="text-lg font-medium text-gray-900">No bots configured</h3>
          <p className="text-gray-500 mt-2">Contact your administrator to register trading strategies.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {bots.map((bot, index) => (
            <motion.div
              key={bot.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -4, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(`/dashboard/bots/${bot.id}`)}
              className="bg-white rounded-xl border border-gray-200 shadow-sm cursor-pointer transition-all duration-200 overflow-hidden group"
            >
              {/* Header */}
              <div className="p-4 sm:p-6 border-b border-gray-50">
                <div className="flex justify-between items-start mb-2 gap-2">
                  <div className="min-w-0">
                    <h4 className="font-bold text-gray-900 text-base sm:text-lg group-hover:text-cyan-600 transition-colors truncate">
                      {bot.name}
                    </h4>
                    <p className="text-xs text-gray-400 font-mono mt-0.5 truncate">{bot.strategy_key}</p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold border shrink-0 ${
                      bot.is_active
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-gray-50 text-gray-500 border-gray-200'
                    }`}
                  >
                    {bot.is_active ? 'ACTIVE' : 'PAUSED'}
                  </span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed line-clamp-2 h-10">
                  {bot.description}
                </p>
              </div>

              {/* Footer Stats */}
              <div className="bg-gray-50 px-4 sm:px-6 py-3 sm:py-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase">Win Rate</p>
                  <p className="text-base sm:text-lg font-bold text-cyan-600">{bot.win_probability}%</p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400 uppercase">Asset</p>
                  <p className="text-sm font-bold text-gray-900 truncate">{bot.symbols?.[0] || bot.symbol || "—"}</p>
                </div>
              </div>

              {/* Action Row */}
              <div className="px-4 sm:px-6 py-3 bg-white border-t border-gray-100 flex justify-between items-center">
                <span className="text-xs text-gray-400 font-mono truncate">
                  {bot.symbols?.length > 1 ? `+${bot.symbols.length - 1} more symbols` : ""}
                </span>
                <span className="text-sm font-semibold text-cyan-600 flex items-center gap-1 group-hover:underline">
                  Configure
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}