import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../axiosClient";
import { motion } from "framer-motion";

export default function Bots() {
  const [bots, setBots] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axiosClient.get("/bots").then(({ data }) => setBots(data));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Trading Bots Marketplace</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bots.length === 0 ? (
          <div className="col-span-full py-10 text-center text-gray-400 bg-white rounded-xl border border-gray-200">
            No bots available. Ask an admin to register a strategy.
          </div>
        ) : (
          bots.map((bot, index) => (
            <motion.div
              key={bot.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -5 }}
              onClick={() => navigate(`/dashboard/bots/${bot.id}`)}
              className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow group"
            >
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-bold text-gray-800 text-lg">{bot.name}</h4>
                <span className={`px-2 py-1 text-xs rounded ${bot.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {bot.is_active ? 'Active' : 'Paused'}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-4 h-10 overflow-hidden">{bot.description}</p>
              <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                <span className="text-xs text-gray-400">Win Rate: <span className="font-bold text-cyan-600">{bot.win_probability}%</span></span>
                <button className="text-sm font-semibold text-cyan-600 group-hover:underline">
                  Configure →
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}