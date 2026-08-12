import { useState, useEffect } from "react";
import axiosClient from "../axiosClient";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

// List of 1-second Volatility Indices
const VOLATILITY_SYMBOLS = [
  { code: "1HZ10V", name: "Volatility 10 (1s) Index" },
  { code: "1HZ25V", name: "Volatility 25 (1s) Index" },
  { code: "1HZ50V", name: "Volatility 50 (1s) Index" },
  { code: "1HZ75V", name: "Volatility 75 (1s) Index" },
  { code: "1HZ100V", name: "Volatility 100 (1s) Index" },
];

export default function Admin() {
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingBot, setEditingBot] = useState(null); // Tracks if we are editing a bot
  
  const [form, setForm] = useState({
    name: "",
    strategy_key: "",
    symbol: "1HZ100V",
    description: "",
    win_probability: 0,
    parameters: '{\n  "rsi_period": 14\n}',
    latency_limit_ms: 500,
    is_active: true
  });

  const [settings, setSettings] = useState({
    app_id: "",
    active_symbols: "1HZ100V,1HZ10V,frxEURUSD"
  });

  const fetchBots = () => {
    axiosClient.get("/bots/").then(({ data }) => setBots(data));
  };

  const fetchSettings = () => {
    axiosClient.get("/admin/settings/").then(({ data }) => {
      setSettings({
        app_id: data.app_id,
        active_symbols: Array.isArray(data.active_symbols) ? data.active_symbols.join(",") : ""
      });
    });
  };

  useEffect(() => {
    fetchBots();
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    
    // Restrict Win Probability to 0-100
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
      symbol: "1HZ100V",
      description: "",
      win_probability: 0,
      parameters: '{\n  "rsi_period": 14\n}',
      latency_limit_ms: 500,
      is_active: true
    });
    setEditingBot(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        strategy_key: form.strategy_key,
        symbol: form.symbol,
        description: form.description,
        win_probability: parseFloat(form.win_probability),
        parameters: JSON.parse(form.parameters),
        latency_limit_ms: parseInt(form.latency_limit_ms),
        is_active: form.is_active
      };

      if (editingBot) {
        // Update existing bot
        await axiosClient.patch(`/bots/${editingBot.id}/`, payload);
        toast.success("Bot updated successfully!");
      } else {
        // Create new bot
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
      symbol: bot.symbol,
      description: bot.description || "",
      win_probability: bot.win_probability,
      parameters: JSON.stringify(bot.parameters, null, 2),
      latency_limit_ms: bot.latency_limit_ms,
      is_active: bot.is_active
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (botId) => {
    if (window.confirm("Are you sure you want to delete this bot? This will also remove all user assignments for this bot.")) {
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
      const symbolsArray = settings.active_symbols.split(",").map(s => s.trim()).filter(s => s);
      await axiosClient.put("/admin/settings/", {
        app_id: settings.app_id,
        active_symbols: symbolsArray
      });
      toast.success("Settings saved! Please restart the backend server to apply symbol changes.");
    } catch (err) {
      toast.error("Failed to save settings.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Admin Panel</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        {/* System Settings Form */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-fit">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">System Settings</h3>
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Deriv App ID</label>
              <input type="text" name="app_id" required value={settings.app_id} onChange={handleSettingsChange} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Active Symbols (comma separated)</label>
              <input type="text" name="active_symbols" required value={settings.active_symbols} onChange={handleSettingsChange} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500" />
              <p className="text-xs text-gray-400 mt-1">e.g., 1HZ100V,1HZ10V,frxEURUSD</p>
            </div>
            <button type="submit" disabled={loading} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition disabled:opacity-50">
              {loading ? "Saving..." : "Save Settings"}
            </button>
          </form>
        </div>

        {/* Bot Form (Add / Edit) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-700">{editingBot ? "Edit Bot" : "Register New Bot"}</h3>
            {editingBot && (
              <button onClick={resetForm} className="text-sm text-gray-500 hover:text-gray-800 font-medium">
                Cancel Edit
              </button>
            )}
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Bot Name</label>
              <input type="text" name="name" required value={form.name} onChange={handleChange} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Strategy Key</label>
              <input type="text" name="strategy_key" required value={form.strategy_key} onChange={handleChange} placeholder="rsi_strategy" disabled={editingBot ? true : false} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500 disabled:bg-gray-100" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Symbol</label>
              <select name="symbol" required value={form.symbol} onChange={handleChange} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500">
                {VOLATILITY_SYMBOLS.map(sym => (
                  <option key={sym.code} value={sym.code}>{sym.name} ({sym.code})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Latency Limit (ms)</label>
              <input type="number" name="latency_limit_ms" required value={form.latency_limit_ms} onChange={handleChange} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg outline-none text-gray-900" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
              <textarea name="description" rows="2" value={form.description} onChange={handleChange} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500"></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Win Probability (0 - 100%)</label>
              <input type="number" min="0" max="100" step="0.1" name="win_probability" required value={form.win_probability} onChange={handleChange} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg outline-none text-gray-900" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Default Parameters (JSON)</label>
              <textarea name="parameters" rows="4" value={form.parameters} onChange={handleChange} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg outline-none text-gray-900 font-mono text-sm"></textarea>
            </div>
            <div className="md:col-span-2">
              <button type="submit" disabled={loading} className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg transition disabled:opacity-50">
                {loading ? "Saving..." : (editingBot ? "Update Bot" : "Register Bot")}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Registered Bots List */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Registered Strategies</h3>
        <div className="space-y-4">
          {bots.length === 0 ? (
            <div className="py-6 text-center text-gray-400">No bots registered yet.</div>
          ) : (
            bots.map(bot => (
              <div key={bot.id} className="border border-gray-200 p-4 rounded-lg flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-gray-800">{bot.name} <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{bot.strategy_key}</span></h4>
                  <p className="text-sm text-gray-500 mt-1">{bot.description}</p>
                  <div className="mt-2 flex gap-4 text-xs text-gray-500">
                    <span>Symbol: <span className="font-bold text-cyan-600">{bot.symbol}</span></span>
                    <span>Win Rate: {bot.win_probability}%</span>
                    <span>Latency Limit: {bot.latency_limit_ms}ms</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-2 py-1 text-xs rounded ${bot.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {bot.is_active ? 'Available' : 'Disabled'}
                  </span>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => handleEdit(bot)} className="text-xs text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                    <button onClick={() => handleDelete(bot.id)} className="text-xs text-red-500 hover:text-red-700 font-medium">Delete</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}