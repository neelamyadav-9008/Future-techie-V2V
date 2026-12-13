import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { FiCrosshair, FiMapPin, FiAlertTriangle, FiCheckCircle } from "react-icons/fi";
import MainLayout from "../layouts/mainlayout.jsx";
import { createReport, fetchReports } from "../services/safetyService.js";

const DEFAULT_CENTER = [20.5937, 78.9629];

function MapUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, 15);
    }
  }, [position, map]);

  return null;
}

function MapClickSelector({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

function MapPage() {
  const [position, setPosition] = useState(null);
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("all"); // all | unsafe | safe

  const [type, setType] = useState("unsafe");
  const [category, setCategory] = useState("Poor Street Lighting");
  const [severity, setSeverity] = useState("Medium");
  const [locationLabel, setLocationLabel] = useState("");
  const [description, setDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReports().then((res) => setReports(res.reports));
  }, []);

  function locateMe() {
    setError("");
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser. Click anywhere on the map to pin a location.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (result) => {
        setPosition([result.coords.latitude, result.coords.longitude]);
      },
      () => {
        setError("Location access denied. You can still click anywhere on the map to choose a pin.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function handleTypeChange(nextType) {
    setType(nextType);
    if (nextType === "safe") {
      setCategory("Well-Lit / Safe Zone");
      setSeverity("Safe");
    } else {
      setCategory("Poor Street Lighting");
      setSeverity("Medium");
    }
  }

  async function addReport(e) {
    e.preventDefault();
    setError("");
    setStatusMsg("");

    if (!position) {
      setError("Please click on the map or use 'Find My Location' to select coordinates.");
      return;
    }

    setSubmitting(true);
    const res = await createReport({
      type,
      category,
      location: locationLabel || `${position[0].toFixed(4)}, ${position[1].toFixed(4)}`,
      description,
      severity,
      position,
    });

    setReports(res.reports);
    setDescription("");
    setLocationLabel("");
    setStatusMsg(
      res.synced
        ? "Report published and synced with backend."
        : "Report saved locally on this device."
    );
    setSubmitting(false);
  }

  const visibleReports = reports.filter((r) => {
    if (!Array.isArray(r.position)) return false;
    if (filter === "all") return true;
    return r.type === filter;
  });

  return (
    <MainLayout title="Community Safety Map">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Map Column */}
        <div className="space-y-4 lg:col-span-8">
          <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={locateMe}
                className="inline-flex items-center gap-2 rounded-xl bg-[#c8507d] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#b23f6a] transition-colors cursor-pointer sm:text-sm"
              >
                <FiCrosshair className="h-4 w-4" aria-hidden="true" />
                <span>Find My Location</span>
              </button>

              <span className="text-xs text-[#7c7083]">
                Or click anywhere on the map to drop a pin
              </span>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl bg-[#fffbf9] p-1 border border-[#d4b8c6]/40">
              {[
                { key: "all", label: "All" },
                { key: "unsafe", label: "Caution" },
                { key: "safe", label: "Safe Zones" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    filter === tab.key
                      ? "bg-[#ede7fb] text-[#6a4bc4]"
                      : "text-[#5d5164] hover:text-[#2a212f]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div role="alert" className="rounded-2xl border border-[#e892b2] bg-[#fdf2f7] p-3.5 text-sm text-[#b42748]">
              {error}
            </div>
          )}

          <div className="glass-card overflow-hidden rounded-3xl p-2">
            <div className="h-[460px] w-full overflow-hidden rounded-2xl sm:h-[520px]">
              <MapContainer
                center={position || DEFAULT_CENTER}
                zoom={position ? 15 : 5}
                className="h-full w-full"
              >
                <MapUpdater position={position} />
                <MapClickSelector onSelect={(coords) => setPosition(coords)} />

                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {position && (
                  <CircleMarker
                    center={position}
                    radius={10}
                    pathOptions={{
                      color: "#6a4bc4",
                      fillColor: "#b79ced",
                      fillOpacity: 0.9,
                      weight: 3,
                    }}
                  >
                    <Popup>Selected Pin Location</Popup>
                  </CircleMarker>
                )}

                {visibleReports.map((report) => {
                  const isSafe = report.type === "safe";
                  return (
                    <CircleMarker
                      key={report.id}
                      center={report.position}
                      radius={9}
                      pathOptions={{
                        color: isSafe ? "#2a6ea6" : "#d4385c",
                        fillColor: isSafe ? "#8ec3f0" : "#e892b2",
                        fillOpacity: 0.88,
                        weight: 2,
                      }}
                    >
                      <Popup>
                        <div className="space-y-1 text-xs">
                          <p className="flex items-center gap-1.5 font-bold text-[#2a212f]">
                            {isSafe ? (
                              <FiCheckCircle className="text-[#2a6ea6]" />
                            ) : (
                              <FiAlertTriangle className="text-[#d4385c]" />
                            )}
                            {report.category || (isSafe ? "Safe Zone" : "Unsafe Area")}
                          </p>
                          <p className="text-[#5d5164]">{report.description}</p>
                          <p className="text-[11px] text-[#7c7083]">
                            {report.location} · {report.severity}
                          </p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  );
                })}
              </MapContainer>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 px-2 text-xs text-[#5d5164]">
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#e892b2] border-2 border-[#d4385c]" />
              Caution / Hazard report
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#8ec3f0] border-2 border-[#2a6ea6]" />
              Well-lit / Safe zone
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#b79ced] border-2 border-[#6a4bc4]" />
              Your selected pin
            </span>
          </div>
        </div>

        {/* Reporting Form Column */}
        <div className="lg:col-span-4">
          <section className="glass-card rounded-3xl p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f9dce8] text-[#c8507d]">
                <FiMapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#2a212f]">Submit Safety Pin</h2>
                <p className="text-xs text-[#7c7083]">Help your neighborhood stay informed</p>
              </div>
            </div>

            <form onSubmit={addReport} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleTypeChange("unsafe")}
                  className={`rounded-xl py-2.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    type === "unsafe"
                      ? "border-[#c8507d] bg-[#fdf2f7] text-[#b42748]"
                      : "border-[#d4b8c6]/45 bg-white text-[#5d5164]"
                  }`}
                >
                  Caution / Unsafe
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange("safe")}
                  className={`rounded-xl py-2.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    type === "safe"
                      ? "border-[#2a6ea6] bg-[#f1f8fe] text-[#2a6ea6]"
                      : "border-[#d4b8c6]/45 bg-white text-[#5d5164]"
                  }`}
                >
                  Safe / Well-Lit
                </button>
              </div>

              <div>
                <label htmlFor="map-category" className="mb-1 block text-xs font-semibold text-[#2a212f]">
                  Category
                </label>
                <select
                  id="map-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2.5 text-sm text-[#2a212f]"
                >
                  {type === "unsafe" ? (
                    <>
                      <option value="Poor Street Lighting">Poor Street Lighting</option>
                      <option value="Harassment">Harassment</option>
                      <option value="Suspicious Activity">Suspicious Activity</option>
                      <option value="Unsafe Area">Unsafe Area</option>
                    </>
                  ) : (
                    <>
                      <option value="Well-Lit / Safe Zone">Well-Lit / Safe Zone</option>
                      <option value="Active Public Area">Active Public Area</option>
                      <option value="Security Presence">Security / Police Presence</option>
                    </>
                  )}
                </select>
              </div>

              {type === "unsafe" && (
                <div>
                  <label htmlFor="map-severity" className="mb-1 block text-xs font-semibold text-[#2a212f]">
                    Concern level
                  </label>
                  <select
                    id="map-severity"
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2.5 text-sm text-[#2a212f]"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="map-location-label" className="mb-1 block text-xs font-semibold text-[#2a212f]">
                  Landmark or street name
                </label>
                <input
                  id="map-location-label"
                  value={locationLabel}
                  onChange={(e) => setLocationLabel(e.target.value)}
                  placeholder="e.g. Gate 2 Bus Stop"
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2.5 text-sm text-[#2a212f]"
                />
              </div>

              <div>
                <label htmlFor="map-description" className="mb-1 block text-xs font-semibold text-[#2a212f]">
                  Observation details
                </label>
                <textarea
                  id="map-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe lighting, visibility, or what others should know..."
                  required
                  rows={3}
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2.5 text-sm text-[#2a212f]"
                />
              </div>

              <div className="rounded-xl bg-[#fffbf9] px-3 py-2 text-xs text-[#7c7083] border border-[#d4b8c6]/30">
                {position
                  ? `Pin ready: ${position[0].toFixed(4)}, ${position[1].toFixed(4)}`
                  : "No map pin selected yet."}
              </div>

              {statusMsg && (
                <p role="status" className="text-xs font-semibold text-[#2a6ea6]">
                  {statusMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#6a4bc4] py-3 text-sm font-semibold text-white hover:bg-[#593bb0] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? "Submitting..." : "Publish Safety Report"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}

export default MapPage;
