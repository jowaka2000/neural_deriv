import { useState, useEffect } from "react";
import axiosClient from "../axiosClient";
import toast from "react-hot-toast";
import AdminSystemSettings from "./components/admin/AdminSystemSettings";
import BotForm from "./components/admin/BotForm";
import BotList from "./components/admin/BotList";
import AdminTradeAnalytics from "./components/admin/AdminTradeAnalytics";

const EMPTY_FORM = {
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
  min_seconds_between_trades: 0,
};

export default function Admin() {
  const [tab, setTab] = useState("bots"); // "bots" | "analytics"
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingBot, setEditingBot] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [settings, setSettings] = useState({ app_id: "", active_symbols: [] });

  // ---------- Data fetching ----------
  const fetchBots = () =>
    axiosClient.get("/bots").then(({ data }) => setBots(data));

  const fetchSettings = () =>
    axiosClient.get("/admin/settings").then(({ data }) =>
      setSettings({
        app_id: data.app_id,
        active_symbols: Array.isArray(data.active_symbols) ? data.active_symbols : [],
      })
    );

  useEffect(() => {
    fetchBots();
    fetchSettings();
  }, []);

  // ---------- Bot form handlers ----------
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "win_probability") {
      let v = parseFloat(value);
      if (isNaN(v)) v = 0;
      v = Math.min(100, Math.max(0, v));
      setForm({ ...form, win_probability: v });
      return;
    }
    setForm({ ...form, [name]: value });
  };

  const handleSymbolsChange = (symbols) => setForm({ ...form, symbols });
  const handleToggleActive = (checked) => setForm({ ...form, is_active: checked });

  const resetForm = () => {
    setForm(EMPTY_FORM);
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
        symbols: form.symbols,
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
        await axiosClient.patch(`/bots/${editingBot.id}`, payload);
        toast.success("Bot updated successfully!");
      } else {
        await axiosClient.post("/bots", payload);
        toast.success("Bot strategy registered!");
      }
      resetForm();
      fetchBots();
    } catch (err) {
      const message = err.response?.data?.detail || "Failed to save bot. Check JSON format.";
      toast.error(typeof message === "object" ? JSON.stringify(message) : message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (bot) => {
    setEditingBot(bot);
    setForm({
      ...EMPTY_FORM,
      name: bot.name,
      strategy_key: bot.strategy_key,
      symbols: bot.symbols || [],
      description: bot.description || "",
      win_probability: bot.win_probability,
      parameters:
        typeof bot.parameters === "object"
          ? JSON.stringify(bot.parameters, null, 2)
          : bot.parameters,
      latency_limit_ms: bot.latency_limit_ms,
      is_active: bot.is_active,
      max_trades_per_window: bot.max_trades_per_window ?? 0,
      trade_window_minutes: bot.trade_window_minutes ?? 10,
      min_seconds_between_trades: bot.min_seconds_between_trades ?? 0,
    });
    setTab("bots");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (botId) => {
    if (!window.confirm("Are you sure you want to delete this bot?")) return;
    try {
      await axiosClient.delete(`/bots/${botId}`);
      toast.success("Bot deleted.");
      fetchBots();
    } catch {
      toast.error("Failed to delete bot.");
    }
  };

  // ---------- Settings handlers ----------
  const handleSettingsChange = (e) =>
    setSettings({ ...settings, [e.target.name]: e.target.value });

  const handleSettingsSymbolsChange = (symbols) =>
    setSettings({ ...settings, active_symbols: symbols });

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosClient.put("/admin/settings", settings);
      toast.success("Settings saved! Restart the backend to apply symbol changes.");
    } catch {
      toast.error("Failed to save settings.");
    } finally {
      setLoading(false);
    }
  };

  // ---------- Render ----------
  return (
    <div className="space-y-6 pb-10">
      {/* Header + Tabs */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Admin Panel</h2>
          <p className="text-gray-500 text-sm">System configuration, bots and performance monitoring</p>
        </div>
        <div className="grid grid-cols-2 gap-1 bg-gray-100 p-1 rounded-xl w-full sm:w-auto">
          {[
            { id: "bots", label: "Bot Management" },
            { id: "analytics", label: "Trade Analytics" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
                tab === t.id ? "bg-white text-cyan-700 shadow" : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "bots" ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            <AdminSystemSettings
              settings={settings}
              onChange={handleSettingsChange}
              onSymbolsChange={handleSettingsSymbolsChange}
              onSubmit={handleSaveSettings}
              loading={loading}
            />
            <BotForm
              form={form}
              handleChange={handleChange}
              onSymbolsChange={handleSymbolsChange}
              onToggleActive={handleToggleActive}
              handleSubmit={handleSubmit}
              loading={loading}
              editingBot={editingBot}
              resetForm={resetForm}
            />
          </div>
          <BotList bots={bots} onEdit={handleEdit} onDelete={handleDelete} />
        </>
      ) : (
        <AdminTradeAnalytics />
      )}
    </div>
  );
}