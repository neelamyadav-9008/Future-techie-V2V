import { FiPhoneCall } from "react-icons/fi";

function HospitalCard() {
  const helplines = [
    { label: "National Emergency", number: "112", tone: "bg-[#fdf2f7] text-[#b42748]" },
    { label: "Women Helpline", number: "1091", tone: "bg-[#f5f2fd] text-[#6a4bc4]" },
    { label: "Medical / Ambulance", number: "108", tone: "bg-[#f1f8fe] text-[#2a6ea6]" },
  ];

  return (
    <section className="glass-card rounded-3xl p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f1f8fe] text-[#2a6ea6]">
          <FiPhoneCall className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-[#2a212f]">Verified Helplines</h2>
          <p className="text-xs text-[#7c7083]">Direct tap-to-call numbers</p>
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        {helplines.map((line) => (
          <a
            key={line.number}
            href={`tel:${line.number}`}
            className="flex items-center justify-between rounded-2xl border border-[#d4b8c6]/35 bg-white/85 px-4 py-3 hover:shadow-sm transition-shadow"
          >
            <span className="text-sm font-medium text-[#2a212f]">{line.label}</span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${line.tone}`}>
              Call {line.number}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

export default HospitalCard;
