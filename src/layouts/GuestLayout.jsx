import { Outlet, Navigate } from "react-router-dom";
import { useAuthContextProvider } from "../contexts/AuthContextProvider";
import { motion } from "framer-motion";

export default function GuestLayout() {
  const { token } = useAuthContextProvider();

  if (token) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-cyan-600 tracking-wider">NEURAL DERIV</h1>
          <p className="text-gray-500 mt-2 text-sm">High-Frequency Algorithmic Trading</p>
        </div>
        
        <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-lg">
          <Outlet />
        </div>
      </motion.div>
    </div>
  );
}