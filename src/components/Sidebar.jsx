import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  FiHome,
  FiCompass,
  FiMapPin,
  FiFileText,
  FiAlertCircle,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiLogIn,
  FiX,
  FiGlobe,
} from "react-icons/fi";
import BrandMark from "./BrandMark.jsx";
import { clearStoredAuth, getStoredUser } from "../services/safetyService.js";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: FiHome },
  { to: "/safe-route", label: "Safe Route", icon: FiCompass },
  { to: "/map", label: "Safety Map", icon: FiMapPin },
  { to: "/reports", label: "Reports", icon: FiFileText },
  { to: "/emergency", label: "Emergency SOS", icon: FiAlertCircle, emergency: true },
  { to: "/profile", label: "Contacts & Profile", icon: FiUsers },
  { to: "/settings", label: "Settings", icon: FiSettings },
];

function Sidebar({ mobileOpen = false, onClose }) {
  const navigate = useNavigate();
  const user = getStoredUser();

  function handleAuthAction() {
    if (user) {
      clearStoredAuth();
      navigate("/");
    } else {
      navigate("/login");
    }
    onClose?.();
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between pb-5 border-b border-[#d4b8c6]/35">
          <Link to="/" onClick={onClose}>
            <BrandMark />
          </Link>
          {mobileOpen && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="rounded-xl p-2 text-[#5d5164] hover:bg-[#fdf2f7] lg:hidden cursor-pointer"
            >
              <FiX className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav aria-label="Main navigation" className="mt-6 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => {
                  if (item.emergency) {
                    return `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-[#d4385c] text-white shadow-sm"
                        : "bg-[#fdf2f7] text-[#b42748] border border-[#e892b2]/45 hover:bg-[#f9dce8]"
                    }`;
                  }
                  return `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-[#f9dce8]/80 to-[#ede7fb]/80 text-[#2a212f] font-semibold shadow-xs border border-[#d4b8c6]/45"
                      : "text-[#5d5164] hover:bg-white/80 hover:text-[#2a212f]"
                  }`;
                }}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#d4b8c6]/35 pt-4">
        <Link
          to="/"
          onClick={onClose}
          className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-[#5d5164] hover:bg-white/80 hover:text-[#2a212f] transition-colors"
        >
          <FiGlobe className="h-4 w-4" aria-hidden="true" />
          <span>Landing Home</span>
        </Link>

        <button
          type="button"
          onClick={handleAuthAction}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-[#5d5164] hover:bg-[#fdf2f7] hover:text-[#c8507d] transition-colors cursor-pointer"
        >
          {user ? (
            <>
              <FiLogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </>
          ) : (
            <>
              <FiLogIn className="h-4 w-4" aria-hidden="true" />
              <span>Sign In</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="relative z-20 hidden lg:block lg:w-64 lg:shrink-0 border-r border-[#d4b8c6]/28 bg-white/75 backdrop-blur-md">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#2a212f]/25 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#fffbf9] shadow-2xl border-r border-[#d4b8c6]/45">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}

export default Sidebar;
