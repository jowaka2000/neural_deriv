import { useState, useEffect } from "react";
import { Outlet, Navigate, useLocation, Link } from "react-router-dom";
import { useAuthContextProvider } from "../contexts/AuthContextProvider";
import SidebarContent from "../views/navbars/SidebarContent";
import BottomNav from "../views/navbars/BottomNav";

export default function DashboardLayout() {
  const { token, user } = useAuthContextProvider();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  // Lock body scroll while the drawer is open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  if (!token) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {/* ===== Desktop Sidebar (lg+) ===== */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 flex-col shadow-sm z-30">
        <SidebarContent />
      </aside>

      {/* ===== Mobile Top Bar ===== */}
      <header className="lg:hidden fixed top-0 inset-x-0 h-14 bg-white border-b border-gray-200 shadow-sm z-30 flex items-center justify-between px-4">
        <button
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          className="p-2 -ml-2 rounded-lg text-gray-700 hover:bg-gray-100 active:bg-gray-200 transition"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <Link to="/dashboard" className="font-bold text-cyan-600 tracking-wider">
          NEURAL DERIV
        </Link>

        <div className="w-9 h-9 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-700 font-bold text-sm">
          {user?.name?.charAt(0) || "U"}
        </div>
      </header>

      {/* ===== Mobile Drawer: Overlay ===== */}
      <div
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 bg-black/40 z-40 lg:hidden transition-opacity duration-200 ${
          drawerOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* ===== Mobile Drawer: Panel ===== */}
       <aside
        className={`fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white z-50 lg:hidden shadow-xl transform transition-transform duration-300 ease-out ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent
          onNavigate={() => setDrawerOpen(false)}
          onClose={() => setDrawerOpen(false)}  
        />
      </aside>

      {/* ===== Main Content ===== */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Desktop page header */}
        <header className="hidden lg:block bg-white border-b border-gray-200 px-8 py-4 shadow-sm">
          <h2 className="font-semibold text-gray-700">Trading Terminal</h2>
        </header>

        {/* pt-16 clears the fixed mobile top bar; pb-24 clears the bottom nav */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pt-16 lg:pt-8 pb-24 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* ===== Mobile Bottom Nav ===== */}
      <BottomNav />
    </div>
  );
}