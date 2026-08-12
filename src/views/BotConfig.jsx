import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../axiosClient";
import toast from "react-hot-toast";

export default function BotConfig() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bot, setBot] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeAssignment, setActiveAssignment] = useState(null);
  
  const [config, setConfig] = useState({
    deriv_account_id: "",
    stake_amount: 1,
    max_trades_per_day: 5,
    max_daily_loss: 50,
    max_daily_profit: 100,
    trade_mode: "demo",
    is_enabled: true
  });

  useEffect(() => {
    axiosClient.get(`/bots/`).then(({ data }) => {
      const selectedBot = data.find(b => b.id === id);
      if (selectedBot) setBot(selectedBot);
    });
    axiosClient.get("/accounts/").then(({ data }) => setAccounts(data));
    
    // Check if bot is already running
    axiosClient.get(`/assignments/bot/${id}`)
      .then(({ data }) => setActiveAssignment(data))
      .catch(() => setActiveAssignment(null)); // 404 means it's not running
  }, [id]);

  const handleChange = (e) => {
    setConfig({ ...config, [e.target.name]: e.target.value });
  };

  const handleModeToggle = (mode) => {
    setConfig({ ...config, trade_mode: mode });
  };

  const handleStartBot = async (e) => {
    e.preventDefault();
    if (!config.deriv_account_id) {
      toast.error("Please select a Deriv account to start trading.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await axiosClient.post("/assignments/", {
        ...config,
        bot_id: id,
        stake_amount: parseFloat(config.stake_amount),
        max_trades_per_day: parseInt(config.max_trades_per_day),
        max_daily_loss: parseFloat(config.max_daily_loss),
        max_daily_profit: parseFloat(config.max_daily_profit),
      });
      setActiveAssignment(data);
      toast.success("Bot activated! It will start trading on the next signal.");
    } catch (err) {
      const message = err.response?.data?.detail || "Failed to start bot.";
      toast.error(typeof message === 'object' ? JSON.stringify(message) : message);
    } finally {
      setLoading(false);
    }
  };

  const handleStopBot = async () => {
    if (!activeAssignment) return;
    setLoading(true);
    try {
      await axiosClient.delete(`/assignments/${activeAssignment.id}`);
      setActiveAssignment(null);
      toast.success("Bot stopped. It will no longer place trades.");
    } catch (err) {
      toast.error("Failed to stop bot.");
    } finally {
      setLoading(false);
    }
  };

  const isLive = config.trade_mode === 'live';

  return (
    <div className={`min-h-[80vh] ${isLive && !activeAssignment ? 'bg-red-50' : 'bg-gray-50'}`}>
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 flex justify-between items-center">
          <div>
            <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-gray-800 mb-2 flex items-center gap-1">
              ← Back to Bots
            </button>
            <h2 className="text-3xl font-bold text-gray-800">{bot?.name || "Configure Bot"}</h2>
            <p className="text-gray-500 mt-1">{bot?.description}</p>
          </div>
        </div>

        {/* BOT IS RUNNING VIEW */}
        {activeAssignment ? (
          <div className="bg-white p-8 rounded-xl border-2 border-green-500 shadow-sm text-center">
            <div className="inline-block p-3 bg-green-100 rounded-full mb-4">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Bot is Currently Running</h3>
            <p className="text-gray-500 mb-6">This bot is actively monitoring the market and will execute trades automatically based on your settings.</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 text-left bg-gray-50 p-4 rounded-lg">
              <div><span className="text-xs text-gray-400">Stake:</span> <br/> <span className="font-bold">${activeAssignment.stake_amount}</span></div>
              <div><span className="text-xs text-gray-400">Max Trades/Day:</span> <br/> <span className="font-bold">{activeAssignment.max_trades_per_day}</span></div>
              <div><span className="text-xs text-gray-400">Max Loss:</span> <br/> <span className="font-bold text-red-600">${activeAssignment.max_daily_loss}</span></div>
              <div><span className="text-xs text-gray-400">Mode:</span> <br/> <span className={`font-bold ${activeAssignment.trade_mode === 'live' ? 'text-red-600' : 'text-cyan-600'}`}>{activeAssignment.trade_mode.toUpperCase()}</span></div>
            </div>

            <button 
              onClick={handleStopBot} 
              disabled={loading}
              className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-md transition disabled:opacity-50"
            >
              {loading ? "Stopping..." : "Stop Bot"}
            </button>
          </div>
        ) : (
          /* CONFIGURATION FORM VIEW */
          <div className={`bg-white p-8 rounded-xl border shadow-sm ${isLive ? 'border-red-500 border-2' : 'border-gray-200'}`}>
            <form onSubmit={handleStartBot} className="space-y-6">
              
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Trading Mode</label>
                <div className="flex gap-4">
                  <button 
                    type="button" 
                    onClick={() => handleModeToggle("demo")} 
                    className={`flex-1 py-3 rounded-lg font-semibold border-2 transition ${!isLive ? 'bg-cyan-50 border-cyan-500 text-cyan-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                  >
                    Demo Trading
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleModeToggle("live")} 
                    className={`flex-1 py-3 rounded-lg font-semibold border-2 transition ${isLive ? 'bg-red-50 border-red-500 text-red-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                  >
                    Live Trading
                  </button>
                </div>
              </div>

              {isLive && (
                <div className="bg-red-600 text-white p-4 rounded-lg flex items-center justify-between font-semibold shadow-lg">
                  <span>⚠️ LIVE MODE ACTIVE</span>
                  <span>Real funds will be at risk.</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Deriv Account</label>
                  <select required name="deriv_account_id" value={config.deriv_account_id} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg outline-none text-gray-900">
                    <option value="">Select Account...</option>
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>{acc.token_name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Stake Amount ($)</label>
                  <input type="number" step="0.1" name="stake_amount" required value={config.stake_amount} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg outline-none text-gray-900" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Max Trades / Day</label>
                  <input type="number" name="max_trades_per_day" required value={config.max_trades_per_day} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg outline-none text-gray-900" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Max Daily Loss ($)</label>
                  <input type="number" step="0.1" name="max_daily_loss" required value={config.max_daily_loss} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg outline-none text-gray-900" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Max Daily Profit ($)</label>
                  <input type="number" step="0.1" name="max_daily_profit" required value={config.max_daily_profit} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg outline-none text-gray-900" />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button 
                  type="submit" 
                  disabled={loading} 
                  className={`px-10 py-3.5 font-bold rounded-lg text-white shadow-md transition disabled:opacity-50 ${isLive ? 'bg-red-600 hover:bg-red-700' : 'bg-cyan-600 hover:bg-cyan-700'}`}
                >
                  {loading ? "Starting..." : (isLive ? "Start Live Trading" : "Start Demo Trading")}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}