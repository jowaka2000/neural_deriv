export default function BotList({ bots, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-4 sm:px-6 py-5 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
        <h3 className="font-bold text-gray-900">Registered Strategies</h3>
        <span className="text-xs text-gray-500 font-medium bg-white px-3 py-1 rounded-full border border-gray-200">
          {bots.length} Registered
        </span>
      </div>

      {bots.length === 0 ? (
        <div className="py-12 text-center text-gray-400 flex flex-col items-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <p>No bots registered yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {bots.map((bot) => (
            <div key={bot.id} className="p-4 sm:p-6 hover:bg-gray-50 transition">
              <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                    <h4 className="font-bold text-base sm:text-lg text-gray-900">{bot.name}</h4>
                    <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                      {bot.strategy_key}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                        bot.is_active ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {bot.is_active ? "Active" : "Paused"}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3 max-w-2xl">{bot.description}</p>

                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <svg className="w-4 h-4 text-cyan-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                      Symbols: {bot.symbols ? bot.symbols.join(", ") : "None"}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <svg className="w-4 h-4 text-blue-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      Win Rate: <span className="font-bold text-gray-900">{bot.win_probability}%</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <svg className="w-4 h-4 text-orange-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Latency: <span className="font-bold text-gray-900">{bot.latency_limit_ms}ms</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      ⏱ Pacing:{" "}
                      <span className="font-bold text-gray-900">
                        {bot.max_trades_per_window
                          ? `${bot.max_trades_per_window} / ${bot.trade_window_minutes}min`
                          : "unlimited"}
                        {bot.min_seconds_between_trades ? ` · ${bot.min_seconds_between_trades}s spacing` : ""}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col gap-3 md:items-end shrink-0">
                  <button
                    onClick={() => onEdit(bot)}
                    className="px-4 py-2 bg-white border border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-700 font-medium rounded-lg text-sm transition shadow-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(bot.id)}
                    className="px-4 py-2 bg-red-50 border border-red-100 hover:bg-red-100 text-red-600 font-medium rounded-lg text-sm transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}