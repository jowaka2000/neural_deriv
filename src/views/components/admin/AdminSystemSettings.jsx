import SymbolSelector from "./SymbolSelector";

export default function AdminSystemSettings({ settings, onChange, onSymbolsChange, onSubmit, loading }) {
  return (
    <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm h-fit lg:sticky lg:top-6">
      <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        System Settings
      </h3>

      <form onSubmit={onSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Deriv App ID</label>
          <div className="relative">
            <input
              type="text"
              name="app_id"
              required
              value={settings.app_id}
              onChange={onChange}
              className="w-full pl-4 pr-10 py-2.5 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <div className="absolute right-3 top-3 text-gray-400 text-xs">App ID</div>
          </div>
        </div>

        <SymbolSelector
          label="Active Symbols"
          helperText="Select which volatility indices the system will monitor."
          selectedSymbols={settings.active_symbols}
          onChange={onSymbolsChange}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gray-900 hover:bg-black text-white font-bold rounded-xl transition disabled:opacity-50 shadow-lg"
        >
          {loading ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}