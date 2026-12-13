import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiCompass, FiMapPin, FiArrowRight } from "react-icons/fi";

function MapCard({ reports = [] }) {
  const [destination, setDestination] = useState("");
  const navigate = useNavigate();

  const cautionCount = reports.filter((r) => r.type !== "safe").length;
  const safeCount = reports.filter((r) => r.type === "safe").length;

  function handleQuickRoute(e) {
    e.preventDefault();
    const query = destination.trim();
    if (query) {
      navigate(`/safe-route?dest=${encodeURIComponent(query)}`);
    } else {
      navigate("/safe-route");
    }
  }

  return (
    <section className="glass-card rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e3f1fd] text-[#2a6ea6]">
            <FiCompass className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#2a212f]">Safe Route &amp; Map</h2>
            <p className="text-xs text-[#7c7083]">
              OpenStreetMap &amp; OSRM navigation with community pins
            </p>
          </div>
        </div>

        <Link
          to="/map"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#f1f8fe] px-3 py-1.5 text-xs font-semibold text-[#2a6ea6] border border-[#8ec3f0]/45 hover:bg-[#e3f1fd]"
        >
          <FiMapPin className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Safety Map</span>
        </Link>
      </div>

      <form onSubmit={handleQuickRoute} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="dashboard-quick-dest" className="sr-only">
          Destination
        </label>
        <input
          id="dashboard-quick-dest"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="Where are you heading? (e.g. City Station)"
          className="flex-1 rounded-xl border border-[#d4b8c6]/60 bg-white px-4 py-3 text-sm text-[#2a212f] placeholder:text-[#9c8ea3] focus:border-[#2a6ea6] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2a6ea6] px-5 py-3 text-sm font-semibold text-white hover:bg-[#215988] transition-colors cursor-pointer"
        >
          <span>Plan Route</span>
          <FiArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#fdf2f7] p-3.5 border border-[#e892b2]/35">
          <p className="text-xs font-medium text-[#7c7083]">Caution reports</p>
          <p className="mt-1 text-xl font-bold text-[#c8507d]">{cautionCount}</p>
        </div>
        <div className="rounded-2xl bg-[#f1f8fe] p-3.5 border border-[#8ec3f0]/40">
          <p className="text-xs font-medium text-[#7c7083]">Well-lit / safe pins</p>
          <p className="mt-1 text-xl font-bold text-[#2a6ea6]">{safeCount}</p>
        </div>
      </div>
    </section>
  );
}

export default MapCard;
