import { Link } from "react-router-dom";
import { FiMenu, FiAlertCircle, FiUser } from "react-icons/fi";
import { getStoredUser } from "../services/safetyService.js";

function Navbar({ title = "Safety Dashboard", onMenuClick }) {
  const user = getStoredUser();

  return (
    <header className="sticky top-0 z-30 border-b border-[#d4b8c6]/35 bg-[#fffbf9]/85 px-4 py-3.5 backdrop-blur-md sm:px-8">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="rounded-xl border border-[#d4b8c6]/45 bg-white p-2 text-[#2a212f] hover:bg-[#fdf2f7] lg:hidden cursor-pointer"
          >
            <FiMenu className="h-5 w-5" />
          </button>

          <div>
            <h1 className="font-display text-xl font-semibold text-[#2a212f] sm:text-2xl">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <Link
            to="/emergency"
            className="sos-trigger-btn inline-flex items-center gap-1.5 rounded-full bg-[#d4385c] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#b42748] transition-colors sm:text-sm"
          >
            <FiAlertCircle className="h-4 w-4" aria-hidden="true" />
            <span>SOS</span>
          </Link>

          <Link
            to="/profile"
            aria-label="Profile and Emergency Contacts"
            className="inline-flex items-center gap-2 rounded-full border border-[#d4b8c6]/45 bg-white px-3 py-1.5 text-xs font-medium text-[#2a212f] hover:bg-[#fdf2f7] transition-colors sm:text-sm"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f9dce8] text-[#c8507d]">
              <FiUser className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="hidden sm:inline">{user?.name || "Guest Mode"}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
