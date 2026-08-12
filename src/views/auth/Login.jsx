import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axiosClient from "../../axiosClient";
import { useAuthContextProvider } from "../../contexts/AuthContextProvider";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { setToken } = useAuthContextProvider();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axiosClient.post("/auth/login", {
        email,
        password,
      });

      setToken(response.data.access_token);
      toast.success("Logged in successfully");
      navigate("/dashboard");
    } catch (error) {
      console.log(error)
      const message = error.response?.data?.detail || "Invalid credentials";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h2 className="text-2xl font-semibold text-center text-gray-800">Sign In</h2>
      
      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
        <input 
          type="email" 
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none text-gray-900"
          placeholder="trader@example.com"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Password</label>
        <input 
          type="password" 
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none text-gray-900"
          placeholder="••••••••"
        />
      </div>

      <motion.button 
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        type="submit" 
        disabled={loading}
        className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 shadow-sm"
      >
        {loading ? "Connecting..." : "Access Terminal"}
      </motion.button>

      <p className="text-center text-sm text-gray-500">
        Don't have an account? <Link to="/register" className="text-cyan-600 hover:underline font-medium">Register</Link>
      </p>
    </form>
  );
}