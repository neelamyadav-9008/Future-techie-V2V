import { Link } from "react-router-dom";
import { FiShield } from "react-icons/fi";

function PoliceCard() {
  return (
    <section className="rounded-3xl border border-[#8ec3f0]/45 bg-gradient-to-br from-[#e3f1fd]/85 to-[#f5f2fd]/85 p-6 pastel-shadow">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#2a6ea6]">
          <FiShield className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-[#2a212f]">Police Assistance</h2>
          <p className="text-xs text-[#5d5164]">Immediate dispatch support</p>
        </div>
      </div>

      <p className="mt-3 text-sm text-[#5d5164]">
        In immediate danger, call police dispatch directly or open Emergency SOS to attach your GPS coordinates.
      </p>

      <div className="mt-5 flex flex-wrap gap-2.5">
        <a
          href="tel:100"
          className="rounded-xl bg-[#2a6ea6] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#215988] transition-colors"
        >
          Call Police (100)
        </a>
        <Link
          to="/emergency"
          className="rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#2a6ea6] border border-[#8ec3f0]/60 hover:bg-[#f1f8fe] transition-colors"
        >
          Share GPS SOS
        </Link>
      </div>
    </section>
  );
}

export default PoliceCard;
