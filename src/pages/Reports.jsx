import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiPlus,
  FiSearch,
} from "react-icons/fi";
import MainLayout from "../layouts/mainlayout.jsx";
import { createReport, fetchReports } from "../services/safetyService.js";

function Reports() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("Poor Street Lighting");
  const [severity, setSeverity] = useState("Medium");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    fetchReports().then((res) => setReports(res.reports));
  }, []);

  async function handleQuickSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback("");

    const isSafe = category === "Well-Lit / Safe Zone";
    const res = await createReport({
      type: isSafe ? "safe" : "unsafe",
      category,
      location: location || "Community Report",
      description,
      severity: isSafe ? "Safe" : severity,
    });

    setReports(res.reports);
    setLocation("");
    setDescription("");
    setFeedback(
      res.synced
        ? "Report added and synced with backend."
        : "Report saved locally."
    );
    setSubmitting(false);
  }

  const filtered = reports.filter((item) => {
    const matchesType = typeFilter === "all" || item.type === typeFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (item.location || "").toLowerCase().includes(q) ||
      (item.category || "").toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  const cautionCount = reports.filter((r) => r.type !== "safe").length;
  const safeCount = reports.filter((r) => r.type === "safe").length;

  return (
    <MainLayout title="Community Reports">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Directory */}
        <div className="space-y-5 lg:col-span-8">
          <div className="grid grid-cols-3 gap-3">
            <div className="glass-card rounded-2xl p-4">
              <p className="text-xs text-[#7c7083]">Total reports</p>
              <p className="mt-1 text-2xl font-bold text-[#2a212f]">{reports.length}</p>
            </div>
            <div className="rounded-2xl border border-[#e892b2]/45 bg-[#fdf2f7] p-4">
              <p className="text-xs text-[#7c7083]">Caution alerts</p>
              <p className="mt-1 text-2xl font-bold text-[#c8507d]">{cautionCount}</p>
            </div>
            <div className="rounded-2xl border border-[#8ec3f0]/45 bg-[#f1f8fe] p-4">
              <p className="text-xs text-[#7c7083]">Safe / well-lit</p>
              <p className="mt-1 text-2xl font-bold text-[#2a6ea6]">{safeCount}</p>
            </div>
          </div>

          <div className="glass-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c7083]" aria-hidden="true" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by area, category, or details..."
                aria-label="Search safety reports"
                className="w-full rounded-xl border border-[#d4b8c6]/50 bg-white py-2.5 pl-10 pr-4 text-sm text-[#2a212f]"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {[
                { key: "all", label: "All" },
                { key: "unsafe", label: "Caution" },
                { key: "safe", label: "Safe" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTypeFilter(tab.key)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    typeFilter === tab.key
                      ? "bg-[#ede7fb] text-[#6a4bc4]"
                      : "bg-white text-[#5d5164] border border-[#d4b8c6]/40"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="glass-card rounded-3xl p-8 text-center">
              <p className="text-sm text-[#5d5164]">
                No matching reports found. Add one using the form or pin directly on the Safety Map.
              </p>
              <Link
                to="/map"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#6a4bc4] px-4 py-2.5 text-xs font-semibold text-white"
              >
                <FiMapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Safety Map</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((report) => {
                const isSafe = report.type === "safe";
                return (
                  <article key={report.id} className="glass-card rounded-2xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {isSafe ? (
                          <FiCheckCircle className="h-4 w-4 text-[#2a6ea6]" aria-hidden="true" />
                        ) : (
                          <FiAlertTriangle className="h-4 w-4 text-[#c8507d]" aria-hidden="true" />
                        )}
                        <h3 className="text-base font-bold text-[#2a212f]">
                          {report.category || (isSafe ? "Safe Zone" : "Safety Concern")}
                        </h3>
                      </div>

                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                          isSafe
                            ? "bg-[#e3f1fd] text-[#2a6ea6]"
                            : report.severity === "High"
                              ? "bg-[#f9dce8] text-[#b42748]"
                              : "bg-[#ede7fb] text-[#6a4bc4]"
                        }`}
                      >
                        {report.severity || (isSafe ? "Safe" : "Medium")}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-[#5d5164]">{report.description}</p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7c7083]">
                      <div className="flex flex-wrap items-center gap-4">
                        <span className="inline-flex items-center gap-1">
                          <FiMapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          {report.location}
                        </span>
                        {report.reportedAt && (
                          <span className="inline-flex items-center gap-1">
                            <FiClock className="h-3.5 w-3.5" aria-hidden="true" />
                            {new Date(report.reportedAt).toLocaleString()}
                          </span>
                        )}
                      </div>

                      <Link to="/map" className="font-semibold text-[#6a4bc4] hover:underline">
                        View Map →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Report Form */}
        <div className="lg:col-span-4">
          <section className="glass-card rounded-3xl p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ede7fb] text-[#6a4bc4]">
                <FiPlus className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-lg font-bold text-[#2a212f]">Quick Report</h2>
            </div>

            <form onSubmit={handleQuickSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="rep-category" className="mb-1 block text-xs font-semibold text-[#2a212f]">
                  Category
                </label>
                <select
                  id="rep-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2.5 text-sm"
                >
                  <option value="Poor Street Lighting">Poor Street Lighting</option>
                  <option value="Harassment">Harassment</option>
                  <option value="Suspicious Activity">Suspicious Activity</option>
                  <option value="Unsafe Area">Unsafe Area</option>
                  <option value="Well-Lit / Safe Zone">Well-Lit / Safe Zone</option>
                </select>
              </div>

              {category !== "Well-Lit / Safe Zone" && (
                <div>
                  <label htmlFor="rep-severity" className="mb-1 block text-xs font-semibold text-[#2a212f]">
                    Severity
                  </label>
                  <select
                    id="rep-severity"
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="rep-location" className="mb-1 block text-xs font-semibold text-[#2a212f]">
                  Location / Landmark
                </label>
                <input
                  id="rep-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Station Road Crosswalk"
                  required
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="rep-desc" className="mb-1 block text-xs font-semibold text-[#2a212f]">
                  Details
                </label>
                <textarea
                  id="rep-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share helpful context..."
                  required
                  rows={3}
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              {feedback && (
                <p role="status" className="text-xs font-semibold text-[#2a6ea6]">
                  {feedback}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#c8507d] py-3 text-sm font-semibold text-white hover:bg-[#b23f6a] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit Report"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}

export default Reports;
