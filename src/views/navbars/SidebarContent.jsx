import { NavLink } from "react-router-dom";
import { useAuthContextProvider } from "../../contexts/AuthContextProvider";

export default function SidebarContent({ onNavigate, onClose }) {
  const { user, setToken, isAdmin } = useAuthContextProvider();

  const handleLogout = () => {
    setToken(null);
    onNavigate?.();
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
      isActive
        ? "bg-cyan-50 text-cyan-700"
        : "text-gray-500 hover:bg-gray-100 hover:text-gray-800"
    }`;

  const links = [
    { to: "/dashboard", label: "Home", icon: "🏠", end: true },
    { to: "/dashboard/bots", label: "Bots", icon: "🤖" },
    { to: "/dashboard/analysis", label: "Analysis", icon: "📊" },
    { to: "/dashboard/income", label: "Income", icon: "📈" },
    { to: "/dashboard/settings", label: "Settings", icon: "⚙️" },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header: logo + optional close button */}
      <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between">
        <h1 className="text-xl font-bold text-cyan-600 tracking-wider">
          NEURAL DERIV
        </h1>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="p-2 -mr-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-800 active:bg-gray-200 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={linkClass}
            onClick={() => onNavigate?.()}
          >
            <span>{link.icon}</span> {link.label}
          </NavLink>
        ))}

        {isAdmin && (
          <NavLink
            to="/dashboard/admin"
            className={linkClass}
            onClick={() => onNavigate?.()}
          >
            <span>🛡️</span> Admin Panel
          </NavLink>
        )}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-700 font-bold shrink-0">
            {user?.name?.charAt(0) || "U"}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate">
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
    </div>
  );
}