import { Outlet, Navigate, NavLink } from "react-router-dom";
import { useAuthContextProvider } from "../contexts/AuthContextProvider";

export default function DashboardLayout() {
  const { token, user, setToken, isAdmin } = useAuthContextProvider();

  if (!token) {
    return <Navigate to="/login" />;
  }

  const handleLogout = () => {
    setToken(null);
  };

  // Helper class for active/inactive sidebar links
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
      isActive
        ? "bg-cyan-50 text-cyan-700"
        : "text-gray-500 hover:bg-gray-100 hover:text-gray-800"
    }`;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 flex">
      {/* Left Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm">
        <div className="px-6 py-5 border-b border-gray-200">
          <h1 className="text-xl font-bold text-cyan-600 tracking-wider">
            NEURAL DERIV
          </h1>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavLink to="/dashboard" end className={linkClass}>
            <span>🏠</span> Home
          </NavLink>
          <NavLink to="/dashboard/bots" className={linkClass}>
            <span>🤖</span> Bots
          </NavLink>
             <NavLink to="/dashboard/analysis" className={linkClass}>
            <span>📊</span> Analysis
          </NavLink>
          <NavLink to="/dashboard/income" className={linkClass}>
            <span>📈</span> Income
          </NavLink>
          <NavLink to="/dashboard/settings" className={linkClass}>
            <span>⚙️</span> Settings
          </NavLink>
       

          {isAdmin && (
            <NavLink to="/dashboard/admin" className={linkClass}>
              <span>🛡️</span> Admin Panel
            </NavLink>
          )}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-700 font-bold">
              {user?.name?.charAt(0) || "U"}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {user?.name}
              </p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-sm text-gray-500 hover:text-red-500 transition-colors font-medium text-left px-2 py-2 rounded-lg hover:bg-gray-50"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Optional Top Navbar (can be removed if sidebar is enough) */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 shadow-sm">
          <h2 className="font-semibold text-gray-700">Trading Terminal</h2>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
