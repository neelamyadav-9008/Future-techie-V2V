import { Link } from "react-router-dom";
import { FiAlertTriangle, FiCheckCircle, FiClock, FiMapPin } from "react-icons/fi";

function severityBadge(report) {
  if (report.type === "safe" || report.severity === "Safe") {
    return "bg-[#e3f1fd] text-[#2a6ea6]";
  }
  if (report.severity === "High") {
    return "bg-[#f9dce8] text-[#b42748]";
  }
  if (report.severity === "Low") {
    return "bg-[#fdece2] text-[#b85a34]";
  }
  return "bg-[#ede7fb] text-[#6a4bc4]";
}

function ReportsCard({ reports = [] }) {
  return (
    <section className="glass-card rounded-3xl p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ede7fb] text-[#6a4bc4]">
            <FiAlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#2a212f]">Recent Safety Reports</h2>
            <p className="text-xs text-[#7c7083]">Community-submitted notes</p>
          </div>
        </div>

        <Link
          to="/reports"
          className="text-xs font-semibold text-[#6a4bc4] hover:underline"
        >
          View all
        </Link>
      </div>

      {reports.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-[#b79ced]/50 bg-[#f5f2fd]/55 p-5 text-center">
          <p className="text-sm text-[#5d5164]">
            No community safety reports yet. Pin an observation on the map to help others nearby.
          </p>
          <Link
            to="/map"
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#ede7fb] px-4 py-2 text-xs font-semibold text-[#6a4bc4] hover:bg-[#e1d8fa] transition-colors"
          >
            <FiMapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Safety Map</span>
          </Link>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {reports.slice(0, 3).map((report) => {
            const isSafe = report.type === "safe" || report.severity === "Safe";
            return (
              <div
                key={report.id}
                className="rounded-2xl border border-[#d4b8c6]/35 bg-white/80 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {isSafe ? (
                      <FiCheckCircle className="h-4 w-4 shrink-0 text-[#2a6ea6]" aria-hidden="true" />
                    ) : (
                      <FiAlertTriangle className="h-4 w-4 shrink-0 text-[#c8507d]" aria-hidden="true" />
                    )}
                    <h3 className="truncate text-sm font-semibold text-[#2a212f]">
                      {report.category || (isSafe ? "Well-Lit / Safe Zone" : "Safety Concern")}
                    </h3>
                  </div>

                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${severityBadge(report)}`}>
                    {report.severity || (isSafe ? "Safe" : "Medium")}
                  </span>
                </div>

                <p className="mt-1.5 line-clamp-2 text-xs text-[#5d5164]">
                  {report.description}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#7c7083]">
                  <span className="inline-flex items-center gap-1">
                    <FiMapPin className="h-3 w-3" aria-hidden="true" />
                    {report.location || "Pinned location"}
                  </span>
                  {report.reportedAt && (
                    <span className="inline-flex items-center gap-1">
                      <FiClock className="h-3 w-3" aria-hidden="true" />
                      {new Date(report.reportedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default ReportsCard;
