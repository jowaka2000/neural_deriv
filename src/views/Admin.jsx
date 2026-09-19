import { useState, useEffect } from "react";
import axiosClient from "../axiosClient";
import toast from "react-hot-toast";

// List of 1-second Volatility Indices
const VOLATILITY_SYMBOLS = [
  { code: "1HZ10V", name: "Vol 10 (1s)" },
  { code: "1HZ25V", name: "Vol 25 (1s)" },
  { code: "1HZ50V", name: "Vol 50 (1s)" },
  { code: "1HZ75V", name: "Vol 75 (1s)" },
  { code: "1HZ100V", name: "Vol 100 (1s)" },
];

// Reusable Symbol Selector Component
const SymbolSelector = ({ selectedSymbols, onChange, label, helperText }) => {
  const toggleSymbol = (code) => {
    if (selectedSymbols.includes(code)) {
      onChange(selectedSymbols.filter(s => s !== code));
    } else {
      onChange([...selectedSymbols, code]);
    }
  };

  const toggleAll = () => {
    if (selectedSymbols.length === VOLATILITY_SYMBOLS.length) {
      onChange([]);
    } else {
      onChange(VOLATILITY_SYMBOLS.map(s => s.code));
    }
  };

  const allSelected = selectedSymbols.length === VOLATILITY_SYMBOLS.length;

  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <label className="block text-sm font-medium text-gray-700">{label} <span className="text-red-500">*</span></label>
        <button 
          type="button" 
          onClick={toggleAll}
          className="text-xs font-semibold text-cyan-600 hover:text-cyan-800"
        >
          {allSelected ? "Deselect All" : "Select All"}
        </button>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {VOLATILITY_SYMBOLS.map((sym) => {
          const isSelected = selectedSymbols.includes(sym.code);
          return (
            <div
              key={sym.code}
              onClick={() => toggleSymbol(sym.code)}
              className={`
                relative flex items-center p-3 rounded-xl border-2 cursor-pointer transition-all
                ${isSelected 
                  ? 'border-cyan-500 bg-cyan-50 text-cyan-800' 
                  : 'border-gray-200 hover:border-gray-300 bg-white text-gray-600'}
              `}
            >
              <div className={`w-5 h-5 rounded border flex items-center justify-center mr-3 transition-colors
                ${isSelected ? 'border-cyan-500 bg-cyan-500' : 'border-gray-300 bg-white'}
              `}>
                {isSelected && (
                  <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                )}
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm">{sym.name}</div>
                <div className="text-xs opacity-70 font-mono">{sym.code}</div>
              </div>
              {isSelected && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-cyan-500"></div>
              )}
            </div>
          );
        })}
      </div>
      {helperText && <p className="text-xs text-gray-400 mt-2">{helperText}</p>}
    </div>
  );
};

export default function Admin() {
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingBot, setEditingBot] = useState(null);
  
  // Bot Form State
  const [form, setForm] = useState({
    name: "",
    strategy_key: "",
    symbols: [], // CHANGED: Now an array
    description: "",
    win_probability: 0,
    parameters: '{\n  "threshold": 10.0\n}',
    latency_limit_ms: 500,
    is_active: true,
    max_trades_per_window: 0,
    trade_window_minutes: 10,
    min_seconds_between_trades: 0
  });

  // Settings State
  const [settings, setSettings] = useState({
    app_id: "",
    active_symbols: [] // CHANGED: Now an array
  });

  const fetchBots = () => {
    axiosClient.get("/bots/").then(({ data }) => setBots(data));
  };

  const fetchSettings = () => {
    axiosClient.get("/admin/settings/").then(({ data }) => {
      setSettings({
        app_id: data.app_id,
        active_symbols: Array.isArray(data.active_symbols) ? data.active_symbols : []
      });
    });
  };

  useEffect(() => {
    fetchBots();
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    
    if (e.target.name === 'win_probability') {
      let val = parseFloat(value);
      if (val > 100) val = 100;
      if (val < 0) val = 0;
      setForm({ ...form, [e.target.name]: val });
      return;
    }
    
    setForm({ ...form, [e.target.name]: value });
  };

  const handleSettingsChange = (e) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({
      name: "",
      strategy_key: "",
      symbols: [],
      description: "",
      win_probability: 0,
      parameters: '{\n  "threshold": 10.0\n}',
      latency_limit_ms: 500,
      is_active: true,
      max_trades_per_window: 0,
      trade_window_minutes: 10,
      min_seconds_between_trades: 0
    });
    setEditingBot(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.symbols.length === 0) {
      toast.error("Please select at least one symbol.");
      return;
    }
    
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        strategy_key: form.strategy_key,
        symbols: form.symbols, // Sending array
        description: form.description,
        win_probability: parseFloat(form.win_probability),
        parameters: JSON.parse(form.parameters),
        latency_limit_ms: parseInt(form.latency_limit_ms),
        is_active: form.is_active,
        
        max_trades_per_window: parseInt(form.max_trades_per_window),
        trade_window_minutes: parseInt(form.trade_window_minutes),
        min_seconds_between_trades: parseInt(form.min_seconds_between_trades),
      };

      if (editingBot) {
        await axiosClient.patch(`/bots/${editingBot.id}/`, payload);
        toast.success("Bot updated successfully!");
      } else {
        await axiosClient.post("/bots/", payload);
        toast.success("Bot strategy registered!");
      }
      resetForm();
      fetchBots();
    } catch (err) {
      const message = err.response?.data?.detail || "Failed to save bot. Check JSON format.";
      toast.error(typeof message === 'object' ? JSON.stringify(message) : message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (bot) => {
    setEditingBot(bot);
    setForm({
      name: bot.name,
      strategy_key: bot.strategy_key,
      symbols: bot.symbols || [], // Handle array from DB
      description: bot.description || "",
      win_probability: bot.win_probability,
      parameters: typeof bot.parameters === 'object' 
        ? JSON.stringify(bot.parameters, null, 2) 
        : bot.parameters,
      latency_limit_ms: bot.latency_limit_ms,
      is_active: bot.is_active,
      
      max_trades_per_window: bot.max_trades_per_window ?? 0,
      trade_window_minutes: bot.trade_window_minutes ?? 10,
      min_seconds_between_trades: bot.min_seconds_between_trades ?? 0
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (botId) => {
    if (window.confirm("Are you sure you want to delete this bot?")) {
      try {
        await axiosClient.delete(`/bots/${botId}/`);
        toast.success("Bot deleted.");
        fetchBots();
      } catch (err) {
        toast.error("Failed to delete bot.");
      }
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosClient.put("/admin/settings/", settings);
      toast.success("Settings saved! Please restart the backend to apply symbol changes.");
    } catch (err) {
      toast.error("Failed to save settings.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Admin Panel</h2>
          <p className="text-gray-500 text-sm">Manage system configuration and trading bots</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* System Settings */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm h-fit sticky top-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            System Settings
          </h3>
          <form onSubmit={handleSaveSettings} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Deriv App ID</label>
              <div className="relative">
                <input 
                  type="text" 
                  name="app_id" 
                  required 
                  value={settings.app_id} 
                  onChange={handleSettingsChange} 
                  className="w-full pl-4 pr-10 py-2.5 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                />
                <div className="absolute right-3 top-3 text-gray-400 text-xs">App ID</div>
              </div>
            </div>

            <SymbolSelector
              label="Active Symbols"
              helperText="Select which volatility indices the system will monitor."
              selectedSymbols={settings.active_symbols}
              onChange={(symbols) => setSettings({ ...settings, active_symbols: symbols })}
            />

            <button type="submit" disabled={loading} className="w-full py-3 bg-gray-900 hover:bg-black text-white font-bold rounded-xl transition disabled:opacity-50 shadow-lg">
              {loading ? "Saving..." : "Save Settings"}
            </button>
          </form>
        </div>

        {/* Bot Form */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
            <div>
              <h3 className="text-xl font-bold text-gray-900">{editingBot ? "Edit Bot Strategy" : "Register New Bot"}</h3>
              <p className="text-sm text-gray-500 mt-1">Configure automated trading strategies</p>
            </div>
            {editingBot && (
              <button onClick={resetForm} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-800 font-medium hover:bg-gray-100 rounded-lg transition">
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
                    <div 
                        onClick={() => setForm({ ...form, is_active: !form.is_active })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ease-in-out cursor-pointer ${form.is_active ? 'bg-cyan-600' : 'bg-gray-200'}`}
                    >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ease-in-out ${form.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                    </div>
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
                  <input type="number" min="0" name="max_trades_per_window" required
                    value={form.max_trades_per_window} onChange={handleChange}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500" />
                  <p className="text-xs text-gray-400 mt-1">0 = unlimited</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Window Length (min)</label>
                  <input type="number" min="1" name="trade_window_minutes" required
                    value={form.trade_window_minutes} onChange={handleChange}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Min Seconds Between Trades</label>
                  <input type="number" min="0" name="min_seconds_between_trades" required
                    value={form.min_seconds_between_trades} onChange={handleChange}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500" />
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
                  onChange={(symbols) => setForm({ ...form, symbols })}
                />
            </div>

            <div className="pt-6 flex justify-end">
              <button 
                type="submit" 
                disabled={loading || form.symbols.length === 0} 
                className="px-8 py-3.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-200"
              >
                {loading ? "Saving..." : (editingBot ? "Update Bot" : "Register Bot")}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Registered Bots List */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-900">Registered Strategies</h3>
          <span className="text-xs text-gray-500 font-medium bg-white px-3 py-1 rounded-full border border-gray-200">
            {bots.length} Active
          </span>
        </div>
        
        {bots.length === 0 ? (
          <div className="py-12 text-center text-gray-400 flex flex-col items-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>
            </div>
            <p>No bots registered yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {bots.map(bot => (
              <div key={bot.id} className="p-6 hover:bg-gray-50 transition">
                <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-bold text-lg text-gray-900">{bot.name}</h4>
                      <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">{bot.strategy_key}</span>
                      <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${bot.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {bot.is_active ? 'Active' : 'Paused'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3 max-w-2xl">{bot.description}</p>
                    
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1.5">
                        <svg className="w-4 h-4 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                        Symbols: {bot.symbols ? bot.symbols.join(', ') : 'None'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                        Win Rate: <span className="font-bold text-gray-900">{bot.win_probability}%</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        Latency: <span className="font-bold text-gray-900">{bot.latency_limit_ms}ms</span>
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col md:flex-row gap-3 md:items-center">
                    <button onClick={() => handleEdit(bot)} className="px-4 py-2 bg-white border border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-700 font-medium rounded-lg text-sm transition shadow-sm">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(bot.id)} className="px-4 py-2 bg-red-50 border border-red-100 hover:bg-red-100 text-red-600 font-medium rounded-lg text-sm transition">
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}