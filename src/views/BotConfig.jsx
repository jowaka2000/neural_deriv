// import { useState, useEffect } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import axiosClient from "../axiosClient";
// import toast from "react-hot-toast";

// export default function BotConfig() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [bot, setBot] = useState(null);
//   const [accounts, setAccounts] = useState([]);
//   const [trades, setTrades] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [activeAssignment, setActiveAssignment] = useState(null);
  
//   const [config, setConfig] = useState({
//     deriv_account_id: "",
//     stake_amount: 1,
//     max_trades_per_day: 5,
//     max_daily_loss: 50,
//     max_daily_profit: 100,
//     trade_mode: "demo",
//     is_enabled: true
//   });

//   const mockTrades = [
//     { id: 1, contract_id: "12345678", time: "2023-10-25 14:32:05", symbol: "1HZ100V", type: "DIGITUNDER", stake: 10.00, profit: 8.50, status: "WIN" },
//     { id: 2, contract_id: "12345679", time: "2023-10-25 14:30:12", symbol: "1HZ100V", type: "DIGITUNDER", stake: 10.00, profit: -10.00, status: "LOSS" },
//     { id: 3, contract_id: "12345680", time: "2023-10-25 14:28:45", symbol: "1HZ100V", type: "DIGITUNDER", stake: 10.00, profit: 8.50, status: "WIN" },
//     { id: 4, contract_id: "12345681", time: "2023-10-25 14:25:30", symbol: "1HZ100V", type: "DIGITUNDER", stake: 10.00, profit: -10.00, status: "LOSS" },
//   ];

//   useEffect(() => {
//     // Fetch Bot Details
//     axiosClient.get(`/bots/`).then(({ data }) => {
//       const selectedBot = data.find(b => b.id === id);
//       if (selectedBot) setBot(selectedBot);
//     });

//     // Fetch Accounts
//     axiosClient.get("/accounts/").then(({ data }) => setAccounts(data));
    
//     // Fetch Active Assignment
//     axiosClient.get(`/assignments/bot/${id}`)
//       .then(({ data }) => {
//         setActiveAssignment(data);
//         setConfig({
//           ...config,
//           deriv_account_id: data.deriv_account_id,
//           stake_amount: data.stake_amount,
//           trade_mode: data.trade_mode
//         });
//       })
//       .catch(() => setActiveAssignment(null));

//     setTrades(mockTrades);

//   }, [id]);

//   const handleAccountChange = (e) => {
//     const accountId = e.target.value;
//     const selectedAccount = accounts.find(a => a.id === accountId);
//     setConfig({
//       ...config,
//       deriv_account_id: accountId,
//       trade_mode: selectedAccount ? (selectedAccount.account_type || 'demo') : 'demo'
//     });
//   };

//   const handleChange = (e) => {
//     setConfig({ ...config, [e.target.name]: e.target.value });
//   };

//   const handleStartBot = async (e) => {
//     e.preventDefault();
//     if (!config.deriv_account_id) {
//       toast.error("Please select a Deriv account to start trading.");
//       return;
//     }
//     setLoading(true);
//     try {
//       const { data } = await axiosClient.post("/assignments/", {
//         ...config,
//         bot_id: id,
//         stake_amount: parseFloat(config.stake_amount),
//         max_trades_per_day: parseInt(config.max_trades_per_day),
//         max_daily_loss: parseFloat(config.max_daily_loss),
//         max_daily_profit: parseFloat(config.max_daily_profit),
//       });
//       setActiveAssignment(data);
//       toast.success("Bot activated! It will start trading on the next signal.");
//     } catch (err) {
//       const message = err.response?.data?.detail || "Failed to start bot.";
//       toast.error(typeof message === 'object' ? JSON.stringify(message) : message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleStopBot = async () => {
//     if (!activeAssignment) return;
//     setLoading(true);
//     try {
//       await axiosClient.delete(`/assignments/${activeAssignment.id}`);
//       setActiveAssignment(null);
//       toast.success("Bot stopped.");
//     } catch (err) {
//       toast.error("Failed to stop bot.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const isLive = config.trade_mode === 'live';

//   return (
//     <div className={`min-h-screen pb-10 ${isLive && !activeAssignment ? 'bg-red-50' : 'bg-gray-50'}`}>
//       <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        
//         {/* HEADER */}
//         <div className="mb-6 flex justify-between items-end">
//           <div>
//             <button onClick={() => navigate("/dashboard/bots")} className="text-sm text-gray-500 hover:text-gray-800 mb-2 flex items-center gap-1 transition">
//               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
//               Back to Bots
//             </button>
//             <h2 className={`text-3xl font-bold ${isLive ? 'text-red-900' : 'text-gray-900'}`}>
//               {bot?.name || "Configure Bot"}
//             </h2>
//             <p className="text-gray-500 mt-1">{bot?.description}</p>
//           </div>
          
//           {/* Status Indicator */}
//           {activeAssignment && (
//             <div className={`px-4 py-2 rounded-lg border flex items-center gap-2 ${isLive ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'}`}>
//               {/* SPINNER HERE */}
//               <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V8a8 8 0 018 8v4a8 8 0 018 8 8 0 00-8 8v4a8 8 0 018 8z"></path>
//               </svg>
//               <span className="font-bold text-sm">ACTIVE</span>
//             </div>
//           )}
//         </div>

//         {/* ================================================================= */}
//         {/* CONDITION: BOT PAUSED BY ADMIN */}
//         {/* ================================================================= */}
//         {!bot?.is_active && (
//           <div className="bg-white border-2 border-yellow-300 rounded-2xl p-12 text-center shadow-sm">
//             <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
//               <svg className="w-10 h-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 9v6a4 4 0 00-8 0 4 4 0 008 0 4 4 0 00-8 0 6v6"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 1120 6.343 15.657 18.657A8 8 0 009.757 17.657 18.657A8 8 0 006.343 20 12 20a8 8 0 00-5.657 2.343A8 8 0 004.343 20 12a8 8 0 001.657 18.657z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 8h.01"></path></svg>
//             </div>
//             <h3 className="text-2xl font-bold text-gray-900 mb-2">Bot is Paused</h3>
//             <p className="text-gray-500 mb-6 max-w-md mx-auto">
//               This strategy is currently disabled by an administrator. You cannot start or configure it until it is re-activated.
//             </p>
//             <button 
//               onClick={() => navigate("/dashboard/bots")}
//               className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-xl transition"
//             >
//               Back to Bots
//             </button>
//           </div>
//         )}

//         {/* Only show content if bot is active */}
//         {bot?.is_active && (
//           <>

//         {/* LIVE WARNING BANNER */}
//         {isLive && !activeAssignment && (
//           <div className="mb-6 bg-red-600 border border-red-700 rounded-xl p-4 flex items-center justify-between shadow-lg animate-pulse">
//             <div className="flex items-center gap-3 text-white">
//               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
//               <div>
//                 <h4 className="font-bold">LIVE TRADING MODE ACTIVE</h4>
//                 <p className="text-sm text-red-100">You are about to trade with real funds. Proceed with caution.</p>
//               </div>
//             </div>
//             <button 
//               onClick={() => handleAccountChange({ target: { value: "" }})}
//               className="text-white bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-semibold transition"
//             >
//               Cancel
//             </button>
//           </div>
//         )}

//         {/* BOT RUNNING VIEW */}
//         {activeAssignment ? (
//           <div className="bg-white rounded-2xl border shadow-sm overflow-hidden mb-8">
//             <div className={`p-6 border-b ${isLive ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
//               <div className="flex items-center gap-4">
//                 <div className={`p-3 rounded-full ${isLive ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
//                   <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
//                 </div>
//                 <div>
//                   <h3 className="text-xl font-bold text-gray-900">Bot is Running</h3>
//                   <p className="text-sm text-gray-500">Actively monitoring market conditions and executing trades.</p>
//                 </div>
//               </div>
//             </div>
            
//             <div className="p-6">
//               <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
//                 <div className="bg-gray-50 p-4 rounded-lg">
//                   <p className="text-xs text-gray-400 uppercase">Stake</p>
//                   <p className="text-xl font-bold text-gray-900">${activeAssignment.stake_amount}</p>
//                 </div>
//                 <div className="bg-gray-50 p-4 rounded-lg">
//                   <p className="text-xs text-gray-400 uppercase">Max Trades/Day</p>
//                   <p className="text-xl font-bold text-gray-900">{activeAssignment.max_trades_per_day}</p>
//                 </div>
//                 <div className="bg-gray-50 p-4 rounded-lg">
//                   <p className="text-xs text-gray-400 uppercase">Max Loss</p>
//                   <p className="text-xl font-bold text-red-600">${activeAssignment.max_daily_loss}</p>
//                 </div>
//                 <div className="bg-gray-50 p-4 rounded-lg">
//                   <p className="text-xs text-gray-400 uppercase">Mode</p>
//                   <p className={`text-xl font-bold ${isLive ? 'text-red-600' : 'text-cyan-600'}`}>
//                     {config.trade_mode.toUpperCase()}
//                   </p>
//                 </div>
//               </div>

//               <button 
//                 onClick={handleStopBot} 
//                 disabled={loading}
//                 className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold rounded-xl border border-gray-300 transition disabled:opacity-50 flex items-center justify-center gap-2"
//               >
//                 {loading ? (
//                   <>
//                     <svg className="animate-spin h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V8a8 8 0 018 8v4a8 8 0 018 8 8 0 00-8 8v4a8 8 0 018 8z"></path></svg>
//                     <span>Stopping...</span>
//                   </>
//                 ) : (
//                   "Stop Bot"
//                 )}
//               </button>
//             </div>
//           </div>
//         ) : (
//           /* CONFIGURATION FORM VIEW */
//           <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden mb-8 ${isLive ? 'border-red-400' : 'border-gray-200'}`}>
//             <form onSubmit={handleStartBot} className="p-8 space-y-6">
              
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Select Trading Account <span className="text-red-500">*</span>
//                 </label>
//                 <select 
//                   required 
//                   name="deriv_account_id" 
//                   value={config.deriv_account_id} 
//                   onChange={handleAccountChange}
//                   className={`w-full px-4 py-3 bg-white border rounded-xl outline-none transition focus:ring-2 ${isLive ? 'border-red-300 focus:border-red-500 focus:ring-red-200 text-red-900 placeholder-red-300' : 'border-gray-300 focus:border-cyan-500 focus:ring-cyan-200 text-gray-900'}`}
//                 >
//                   <option value="">Choose an account to start...</option>
//                   {accounts.map(acc => (
//                     <option key={acc.id} value={acc.id}>
//                       {acc.token_name} {acc.account_type ? `(${acc.account_type.toUpperCase()})` : ''}
//                     </option>
//                   ))}
//                 </select>
//                 <p className="mt-2 text-xs text-gray-500">
//                   Selecting a Live account will enable real-money trading.
//                 </p>
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Stake Amount ($)</label>
//                   <input 
//                     type="number" 
//                     step="0.1" 
//                     name="stake_amount" 
//                     required 
//                     value={config.stake_amount} 
//                     onChange={handleChange} 
//                     className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-900" 
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Max Trades / Day</label>
//                   <input 
//                     type="number" 
//                     name="max_trades_per_day" 
//                     required 
//                     value={config.max_trades_per_day} 
//                     onChange={handleChange} 
//                     className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-900" 
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Stop Loss ($)</label>
//                   <input 
//                     type="number" 
//                     step="0.1" 
//                     name="max_daily_loss" 
//                     required 
//                     value={config.max_daily_loss} 
//                     onChange={handleChange} 
//                     className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-900" 
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Take Profit ($)</label>
//                   <input 
//                     type="number" 
//                     step="0.1" 
//                     name="max_daily_profit" 
//                     required 
//                     value={config.max_daily_profit} 
//                     onChange={handleChange} 
//                     className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-900" 
//                   />
//                 </div>
//               </div>

//               <div className="pt-4">
//                 <button 
//                   type="submit" 
//                   disabled={loading || !config.deriv_account_id} 
//                   className={`w-full py-4 font-bold rounded-xl text-white shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${isLive ? 'bg-red-600 hover:bg-red-700 shadow-red-200' : 'bg-cyan-600 hover:bg-cyan-700 shadow-cyan-200'}`}
//                 >
//                   {loading ? (
//                     <>
//                       <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V8a8 8 0 018 8v4a8 8 0 018 8 8 0 00-8 8v4a8 8 0 018 8z"></path></svg>
//                       <span>{isLive ? "Starting Live..." : "Starting Demo..."}</span>
//                     </>
//                   ) : (
//                     isLive ? "Start Live Trading" : "Start Demo Trading"
//                   )}
//                 </button>
//               </div>
//             </form>
//           </div>
//         )}
        
//         </>)}

//         {/* TRADE HISTORY TABLE */}
//         <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
//           <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
//             <h3 className="font-bold text-gray-900">Recent Trades</h3>
//           </div>
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Symbol</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
//                   <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Stake</th>
//                   <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Profit</th>
//                   <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {trades.length === 0 ? (
//                   <tr>
//                     <td colSpan="6" className="px-6 py-10 text-center text-sm text-gray-400">
//                       No trades executed yet.
//                     </td>
//                   </tr>
//                 ) : (
//                   trades.map((trade) => (
//                     <tr key={trade.id} className="hover:bg-gray-50 transition">
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
//                         {trade.time}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">
//                         {trade.symbol}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
//                         {trade.type}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
//                         ${trade.stake.toFixed(2)}
//                       </td>
//                       <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-bold ${trade.profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
//                         {trade.profit >= 0 ? '+' : ''}{trade.profit.toFixed(2)}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-center">
//                         <span className={`px-3 py-1 rounded-full text-xs font-bold ${
//                           trade.status === 'WIN' 
//                             ? 'bg-emerald-100 text-emerald-700' 
//                             : trade.status === 'LOSS' 
//                             ? 'bg-red-100 text-red-700' 
//                             : 'bg-gray-100 text-gray-700'
//                         }`}>
//                           {trade.status}
//                         </span>
//                       </td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//       </div>
//     </div>
//   );
// }


import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../axiosClient";
import toast from "react-hot-toast";
import BotTrades from "./components/BotTrades"; 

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
    is_enabled: true,
  });

  // Helper: Map raw symbol to readable Volatility name
  const getVolatilityName = (symbol) => {
    if (!symbol) return "Select an account...";
    if (symbol.includes("100V")) return "Volatility 100 (1s)";
    if (symbol.includes("50V")) return "Volatility 50 (1s)";
    if (symbol.includes("25V")) return "Volatility 25 (1s)";
    if (symbol.includes("10V")) return "Volatility 10 (1s)";
    if (symbol.includes("frx")) return "Forex";
    return symbol;
  };

  useEffect(() => {
    // Fetch Bot Details
    axiosClient.get(`/bots/`).then(({ data }) => {
      const selectedBot = data.find(b => b.id === id);
      if (selectedBot) setBot(selectedBot);
    });

    // Fetch Accounts
    axiosClient.get("/accounts/").then(({ data }) => setAccounts(data));
    
    // Fetch Active Assignment
    axiosClient.get(`/assignments/bot/${id}`)
      .then(({ data }) => {
        setActiveAssignment(data);
             setConfig({
          ...config,
          deriv_account_id: data.deriv_account_id,
          stake_amount: data.stake_amount,
          trade_mode: data.trade_mode,
        });
      })
      .catch(() => setActiveAssignment(null));

  }, [id]);

  const handleAccountChange = (e) => {
    const accountId = e.target.value;
    const selectedAccount = accounts.find(a => a.id === accountId);
    setConfig({
      ...config,
      deriv_account_id: accountId,
      trade_mode: selectedAccount ? (selectedAccount.account_type || 'demo') : 'demo'
    });
  };

  const handleChange = (e) => {
    setConfig({ ...config, [e.target.name]: e.target.value });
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
      toast.success("Bot stopped.");
    } catch (err) {
      toast.error("Failed to stop bot.");
    } finally {
      setLoading(false);
    }
  };

  const isLive = config.trade_mode === 'live';

  return (
    <div className={`min-h-screen pb-10 ${isLive && !activeAssignment ? 'bg-red-50' : 'bg-gray-50'}`}>
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        
        {/* HEADER */}
        <div className="mb-6 flex justify-between items-end">
          <div>
            <button onClick={() => navigate("/dashboard/bots")} className="text-sm text-gray-500 hover:text-gray-800 mb-2 flex items-center gap-1 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
              Back to Bots
            </button>
            <h2 className={`text-3xl font-bold ${isLive ? 'text-red-900' : 'text-gray-900'}`}>
              {bot?.name || "Configure Bot"}
            </h2>
            <p className="text-gray-500 mt-1">{bot?.description}</p>
          </div>
          
          {/* Status Indicator */}
          {activeAssignment && (
            <div className={`px-4 py-2 rounded-lg border flex items-center gap-2 ${isLive ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'}`}>
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V8a8 8 0 018 8v4a8 8 0 018 8 8 0 00-8 8v4a8 8 0 018 8z"></path>
              </svg>
              <span className="font-bold text-sm">ACTIVE</span>
            </div>
          )}
        </div>

        {/* ================================================================= */}
        {/* CONDITION: BOT PAUSED BY ADMIN */}
        {/* ================================================================= */}
        {!bot?.is_active && (
          <div className="bg-white border-2 border-yellow-300 rounded-2xl p-12 text-center shadow-sm">
            <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 9v6a4 4 0 00-8 0 4 4 0 008 0 4 4 0 00-8 0 6v6"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 1120 6.343 15.657 18.657A8 8 0 009.757 17.657 18.657A8 8 0 006.343 20 12 20a8 8 0 00-5.657 2.343A8 8 0 004.343 20 12a8 8 0 001.657 18.657z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 8h.01"></path></svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Bot is Paused</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              This strategy is currently disabled by an administrator.
            </p>
            <button 
              onClick={() => navigate("/dashboard/bots")}
              className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-xl transition"
            >
              Back to Bots
            </button>
          </div>
        )}

        {/* Only show content if bot is active */}
        {bot?.is_active && (
          <>

        {/* LIVE WARNING BANNER */}
        {isLive && !activeAssignment && (
          <div className="mb-6 bg-red-600 border border-red-700 rounded-xl p-4 flex items-center justify-between shadow-lg animate-pulse">
            <div className="flex items-center gap-3 text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
              <div>
                <h4 className="font-bold">LIVE TRADING MODE ACTIVE</h4>
                <p className="text-sm text-red-100">You are about to trade with real funds. Proceed with caution.</p>
              </div>
            </div>
            <button 
              onClick={() => handleAccountChange({ target: { value: "" }})}
              className="text-white bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-semibold transition"
            >
              Cancel
            </button>
          </div>
        )}

        {/* BOT RUNNING VIEW */}
        {activeAssignment ? (
          <div className="bg-white rounded-2xl border shadow-sm overflow-hidden mb-8">
            <div className={`p-6 border-b ${isLive ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-full ${isLive ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Bot is Running</h3>
                  <p className="text-sm text-gray-500">Actively monitoring market conditions and executing trades.</p>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-400 uppercase">Stake</p>
                  <p className="text-xl font-bold text-gray-900">${activeAssignment.stake_amount}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-400 uppercase">Max Trades/Day</p>
                  <p className="text-xl font-bold text-gray-900">{activeAssignment.max_trades_per_day}</p>
                </div>

          
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-400 uppercase">Max Loss</p>
                  <p className="text-xl font-bold text-red-600">${activeAssignment.max_daily_loss}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-400 uppercase">Mode</p>
                  <p className={`text-xl font-bold ${isLive ? 'text-red-600' : 'text-cyan-600'}`}>
                    {config.trade_mode.toUpperCase()}
                  </p>
                </div>
              </div>

              <button 
                onClick={handleStopBot} 
                disabled={loading}
                className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold rounded-xl border border-gray-300 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V8a8 8 0 018 8v4a8 8 0 018 8 8 0 00-8 8v4a8 8 0 018 8z"></path></svg>
                    <span>Stopping...</span>
                  </>
                ) : (
                  "Stop Bot"
                )}
              </button>
            </div>
          </div>
        ) : (
          /* CONFIGURATION FORM VIEW */
          <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden mb-8 ${isLive ? 'border-red-400' : 'border-gray-200'}`}>
            <form onSubmit={handleStartBot} className="p-8 space-y-6">
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Trading Account <span className="text-red-500">*</span>
                </label>
                <select 
                  required 
                  name="deriv_account_id" 
                  value={config.deriv_account_id} 
                  onChange={handleAccountChange}
                  className={`w-full px-4 py-3 bg-white border rounded-xl outline-none transition focus:ring-2 ${isLive ? 'border-red-300 focus:border-red-500 focus:ring-red-200 text-red-900 placeholder-red-300' : 'border-gray-300 focus:border-cyan-500 focus:ring-cyan-200 text-gray-900'}`}
                >
                  <option value="">Choose an account to start...</option>
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.token_name} ({getVolatilityName(acc.account_number)}) {/* VOLATILITY HERE */}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-gray-500">
                  Selecting a Live account will enable real-money trading.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Stake Amount ($)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    name="stake_amount" 
                    required 
                    value={config.stake_amount} 
                    onChange={handleChange} 
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-900" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Max Trades / Day</label>
                  <input 
                    type="number" 
                    name="max_trades_per_day" 
                    required 
                    value={config.max_trades_per_day} 
                    onChange={handleChange} 
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-900" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Stop Loss ($)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    name="max_daily_loss" 
                    required 
                    value={config.max_daily_loss} 
                    onChange={handleChange} 
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-900" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Take Profit ($)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    name="max_daily_profit" 
                    required 
                    value={config.max_daily_profit} 
                    onChange={handleChange} 
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-900" 
                  />
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit" 
                  disabled={loading || !config.deriv_account_id} 
                  className={`w-full py-4 font-bold rounded-xl text-white shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${isLive ? 'bg-red-600 hover:bg-red-700 shadow-red-200' : 'bg-cyan-600 hover:bg-cyan-700 shadow-cyan-200'}`}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V8a8 8 0 018 8v4a8 8 0 018 8 8 0 00-8 8v4a8 8 0 018 8z"></path></svg>
                      <span>{isLive ? "Starting Live..." : "Starting Demo..."}</span>
                    </>
                  ) : (
                    isLive ? "Start Live Trading" : "Start Demo Trading"
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
        
        </>)}

        {/* TRADE HISTORY TABLE (Separated Component) */}
        {activeAssignment ? (
            <BotTrades assignmentId={activeAssignment.id} />
        ) : (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6 text-center text-gray-400">
                    Start a bot assignment to view trade history.
                </div>
            </div>
        )}

      </div>
    </div>
  );
}