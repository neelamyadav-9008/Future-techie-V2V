import { Link } from "react-router-dom";
import { FiCheckCircle, FiMic, FiShield, FiWifi } from "react-icons/fi";

function SafetyCard({ contactsCount = 0, backendHealth = { reachable: false, dbConnected: false } }) {
  const speechSupported =
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  return (
    <section className="glass-card rounded-3xl p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f9dce8] text-[#c8507d]">
          <FiShield className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-[#2a212f]">Readiness Status</h2>
          <p className="text-xs text-[#7c7083]">Live capability overview</p>
        </div>
      </div>

      <ul className="mt-5 space-y-3 text-sm">
        <li className="flex items-center justify-between rounded-2xl bg-[#fffbf9] px-4 py-3 border border-[#d4b8c6]/30">
          <span className="inline-flex items-center gap-2 text-[#5d5164]">
            <FiCheckCircle className="h-4 w-4 text-[#c8507d]" aria-hidden="true" />
            Emergency contacts
          </span>
          <span className="font-semibold text-[#2a212f]">
            {contactsCount > 0 ? `${contactsCount} saved` : "Add 1+"}
          </span>
        </li>

        <li className="flex items-center justify-between rounded-2xl bg-[#fffbf9] px-4 py-3 border border-[#d4b8c6]/30">
          <span className="inline-flex items-center gap-2 text-[#5d5164]">
            <FiMic className="h-4 w-4 text-[#6a4bc4]" aria-hidden="true" />
            Voice SOS support
          </span>
          <span className="font-semibold text-[#2a212f]">
            {speechSupported ? "Browser ready" : "Manual SOS ready"}
          </span>
        </li>

        <li className="flex items-center justify-between rounded-2xl bg-[#fffbf9] px-4 py-3 border border-[#d4b8c6]/30">
          <span className="inline-flex items-center gap-2 text-[#5d5164]">
            <FiWifi className="h-4 w-4 text-[#2a6ea6]" aria-hidden="true" />
            Backend API
          </span>
          <span className="font-semibold text-[#2a212f]">
            {backendHealth.reachable
              ? backendHealth.dbConnected
                ? "Connected (MongoDB)"
                : "Connected"
              : "Local offline mode"}
          </span>
        </li>
      </ul>

      <div className="mt-4 text-right">
        <Link to="/settings" className="text-xs font-semibold text-[#6a4bc4] hover:underline">
          Adjust preferences →
        </Link>
      </div>
    </section>
  );
}

export default SafetyCard;
