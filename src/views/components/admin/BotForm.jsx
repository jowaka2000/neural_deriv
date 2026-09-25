import SymbolSelector from "./SymbolSelector";

export default function BotForm({
  form,
  handleChange,
  onSymbolsChange,
  onToggleActive,
  handleSubmit,
  loading,
  editingBot,
  resetForm,
}) {
  return (
    <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-sm">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-900">
            {editingBot ? "Edit Bot Strategy" : "Register New Bot"}
          </h3>
          <p className="text-sm text-gray-500 mt-1">Configure automated trading strategies</p>
        </div>
        {editingBot && (
          <button
            onClick={resetForm}
            className="px-4 py-2 text-sm text-gray-500 hover:text-gray-800 font-medium hover:bg-gray-100 rounded-lg transition"
          >
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Bot Name</label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Volatility 100 Scalper"
              value={form.name}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 placeholder:text-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Strategy Key (Code)</label>
            <input
              type="text"
              name="strategy_key"
              required
              placeholder="e.g. under_seven_strategy"
              value={form.strategy_key}
              onChange={handleChange}
              disabled={editingBot ? true : false}
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 disabled:bg-gray-100 disabled:text-gray-500 placeholder:text-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Latency Limit (ms)</label>
            <input
              type="number"
              name="latency_limit_ms"
              required
              value={form.latency_limit_ms}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              rows="2"
              placeholder="Briefly describe the strategy logic..."
              value={form.description}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 placeholder:text-gray-400"
            ></textarea>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Win Probability (0 - 100%)</label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                name="win_probability"
                required
                value={form.win_probability}
                onChange={handleChange}
                className="w-full pl-4 pr-10 py-3 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              />
              <span className="absolute right-4 top-3.5 text-gray-400 font-bold">%</span>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Default Parameters (JSON)</label>
            <textarea
              name="parameters"
              rows="4"
              value={form.parameters}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl outline-none text-gray-900 font-mono text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            ></textarea>
          </div>

          <div className="md:col-span-2">
            <div className="flex items-center justify-between py-2">
              <label className="block text-sm font-medium text-gray-700">Enable this bot</label>
              <button
                type="button"
                onClick={() => onToggleActive(!form.is_active)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ease-in-out cursor-pointer ${
                  form.is_active ? "bg-cyan-600" : "bg-gray-200"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ease-in-out ${
                    form.is_active ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Trade Pacing — Admin controlled */}
        <div className="pt-4 border-t border-gray-100">
          <p className="text-sm font-semibold text-gray-700">Trade Pacing</p>
          <p className="text-xs text-gray-400 mb-4">
            Platform-level limits applied to every account running this bot. Clients cannot change these.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Trades / Window</label>
              <input
                type="number"
                min="0"
                name="max_trades_per_window"
                required
                value={form.max_trades_per_window}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              />
              <p className="text-xs text-gray-400 mt-1">0 = unlimited</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Window Length (min)</label>
              <input
                type="number"
                min="1"
                name="trade_window_minutes"
                required
                value={form.trade_window_minutes}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Seconds Between Trades</label>
              <input
                type="number"
                min="0"
                name="min_seconds_between_trades"
                required
                value={form.min_seconds_between_trades}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              />
              <p className="text-xs text-gray-400 mt-1">0 = no minimum spacing</p>
            </div>
          </div>
        </div>

        {/* Multi-Symbol Selector */}
        <div className="pt-4 border-t border-gray-100">
          <SymbolSelector
            label="Select Trading Symbols"
            helperText="This bot will run on all selected symbols."
            selectedSymbols={form.symbols}
            onChange={onSymbolsChange}
          />
        </div>

        <div className="pt-6 flex justify-end">
          <button
            type="submit"
            disabled={loading || form.symbols.length === 0}
            className="px-8 py-3.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-200"
          >
            {loading ? "Saving..." : editingBot ? "Update Bot" : "Register Bot"}
          </button>
        </div>
      </form>
    </div>
  );
}