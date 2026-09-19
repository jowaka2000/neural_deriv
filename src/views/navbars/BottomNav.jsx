import { NavLink } from "react-router-dom";

const items = [
  { to: "/dashboard/bots", label: "Bots", icon: "🤖" },
  { to: "/dashboard/analysis", label: "Analysis", icon: "📊" },
  { to: "/dashboard/settings", label: "Settings", icon: "⚙️" },
];

export default function BottomNav() {
  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid grid-cols-3">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-2 gap-0.5 text-xs font-semibold transition-colors active:bg-gray-50 ${
                isActive ? "text-cyan-600" : "text-gray-400"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`text-xl leading-none transition-transform ${
                    isActive ? "scale-110" : ""
                  }`}
                >
                  {item.icon}
                </span>
                {item.label}
                <span
                  className={`h-0.5 w-8 rounded-full transition-colors ${
                    isActive ? "bg-cyan-500" : "bg-transparent"
                  }`}
                />
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}