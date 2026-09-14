import { createBrowserRouter, Navigate } from "react-router-dom";
import GuestLayout from "./layouts/GuestLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./views/auth/Login";
import Register from "./views/auth/Register";
import Dashboard from "./views/Dashboard";
import Settings from "./views/Settings";
import Bots from "./views/Bots";
import BotConfig from "./views/BotConfig";
import Admin from "./views/Admin";
import Analysis from "./views/Analysis";
import UnderSevenAnalysis from "./views/strategies/UnderSevenAnalysis";

const PlaceholderPage = ({ title }) => (
  <div className="flex items-center justify-center h-96">
    <div className="text-center">
      <div className="text-6xl mb-4">🚧</div>
      <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
      <p className="text-gray-500 mt-2">Coming Soon</p>
    </div>
  </div>
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <GuestLayout />,
    children: [
      { path: "/", element: <Navigate to="/login" /> },
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
    ],
  },
  {
    path: "/",
    element: <DashboardLayout />,
    children: [
      { path: "/dashboard", element: <Dashboard /> },
      { path: "/dashboard/bots", element: <Bots /> },
      { path: "/dashboard/bots/:id", element: <BotConfig /> },
      { path: "/dashboard/income", element: <PlaceholderPage title="Income & Analytics" /> },
      { path: "/dashboard/settings", element: <Settings /> },
      { path: "/dashboard/admin", element: <Admin /> },
      { path: "/dashboard/analysis", element: <Analysis /> },
      { path: "/dashboard/analysis/under-seven", element: <UnderSevenAnalysis /> },
      { path: "/dashboard/analysis/rsi", element: <PlaceholderPage title="RSI Strategy" /> },
      { path: "/dashboard/analysis/accumulator", element: <PlaceholderPage title="Accumulator Strategy" /> },
    ],
  },
]);

export default router;