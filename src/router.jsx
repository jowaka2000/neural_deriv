import { createBrowserRouter, Navigate } from "react-router-dom";
import GuestLayout from "./layouts/GuestLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./views/auth/Login";
import Register from "./views/auth/Register";
import Dashboard from "./views/Dashboard";
import Settings from "./views/Settings";
import Bots from "./views/Bots";
import BotConfig from "./views/BotConfig"; // New Page
import Admin from "./views/Admin";
import Analysis from "./views/Analysis";


const PlaceholderPage = ({ title }) => <div className="text-2xl font-bold text-gray-800">{title} Page Coming Soon...</div>;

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
      { path: "/dashboard/bots/:id", element: <BotConfig /> }, // New Route
      { path: "/dashboard/income", element: <PlaceholderPage title="Income & Analytics" /> },
      { path: "/dashboard/settings", element: <Settings /> },
      { path: "/dashboard/admin", element: <Admin /> },
      { path: "/dashboard/analysis", element: <Analysis /> },
    ],
  },
]);

export default router;