import { lazy, Suspense, useState } from "react";
import { NavLink } from "react-router-dom";
import { FiHome, FiCompass, FiAlertCircle, FiMapPin } from "react-icons/fi";
import Navbar from "../components/navbar.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { PageTransition } from "../components/MotionPrimitives.jsx";

const AmbientPastelCanvas = lazy(() => import("../components/three/AmbientPastelCanvas.jsx"));

function MainLayout({ title, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="relative flex min-h-screen">
      <Suspense fallback={null}>
        <AmbientPastelCanvas />
      </Suspense>

      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <Navbar title={title} onMenuClick={() => setMobileOpen(true)} />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-8 sm:py-8 lg:pb-10">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>

      {/* Mobile Emergency Quick Bar */}
      <nav
        aria-label="Mobile quick actions"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[#d4b8c6]/40 bg-[#fffbf9]/95 px-2 py-2 backdrop-blur-md lg:hidden"
      >
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-semibold ${
              isActive ? "text-[#c8507d]" : "text-[#5d5164]"
            }`
          }
        >
          <FiHome className="h-4 w-4" aria-hidden="true" />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/safe-route"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-semibold ${
              isActive ? "text-[#2a6ea6]" : "text-[#5d5164]"
            }`
          }
        >
          <FiCompass className="h-4 w-4" aria-hidden="true" />
          <span>Route</span>
        </NavLink>

        <NavLink
          to="/emergency"
          className="sos-trigger-btn flex items-center gap-1.5 rounded-full bg-[#d4385c] px-4 py-2 text-xs font-bold text-white shadow-md"
        >
          <FiAlertCircle className="h-4 w-4" aria-hidden="true" />
          <span>SOS</span>
        </NavLink>

        <NavLink
          to="/map"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-semibold ${
              isActive ? "text-[#6a4bc4]" : "text-[#5d5164]"
            }`
          }
        >
          <FiMapPin className="h-4 w-4" aria-hidden="true" />
          <span>Map</span>
        </NavLink>
      </nav>
    </div>
  );
}

export default MainLayout;
