import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Polyline,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  FiCompass,
  FiCrosshair,
  FiClock,
  FiMapPin,
  FiNavigation,
  FiAlertTriangle,
  FiCheckCircle,
} from "react-icons/fi";
import MainLayout from "../layouts/mainlayout.jsx";
import { fetchReports } from "../services/safetyService.js";

const DEFAULT_CENTER = [20.5937, 78.9629];

function MapViewportController({ start, destination, activeRoute }) {
  const map = useMap();

  useEffect(() => {
    if (activeRoute?.coordinates?.length > 1) {
      map.fitBounds(activeRoute.coordinates, { padding: [44, 44] });
      return;
    }
    if (destination && start) {
      map.fitBounds([start, destination], { padding: [44, 44] });
      return;
    }
    if (destination) {
      map.setView(destination, 13);
      return;
    }
    if (start) {
      map.setView(start, 14);
    }
  }, [start, destination, activeRoute, map]);

  return null;
}

async function geocodePlace(query) {
  const url =
    "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
    encodeURIComponent(query);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Geocoding service unavailable right now.");
  }
  const results = await response.json();
  if (!results.length) {
    throw new Error(`Could not find "${query}". Try a more specific address or landmark.`);
  }
  return {
    coords: [Number(results[0].lat), Number(results[0].lon)],
    displayName: results[0].display_name,
  };
}

function SafeRoute() {
  const [searchParams] = useSearchParams();
  const initialDest = searchParams.get("dest") || "";

  const [startCoords, setStartCoords] = useState(null);
  const [startLabel, setStartLabel] = useState("");
  const [startQuery, setStartQuery] = useState("");
  const [destinationQuery, setDestinationQuery] = useState(initialDest);
  const [destinationCoords, setDestinationCoords] = useState(null);
  const [destinationLabel, setDestinationLabel] = useState("");

  const [routes, setRoutes] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [communityReports, setCommunityReports] = useState([]);
  const [showReportsOverlay, setShowReportsOverlay] = useState(true);

  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReports().then((res) => {
      setCommunityReports(res.reports.filter((r) => Array.isArray(r.position)));
    });
  }, []);

  function getCurrentLocation() {
    setError("");
    if (!navigator.geolocation) {
      setError("Your browser does not support location access. Enter a starting address instead.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = [position.coords.latitude, position.coords.longitude];
        setStartCoords(coords);
        setStartLabel("Current GPS Location");
        setStartQuery("Current GPS Location");
        setRoutes([]);
        setLocating(false);
      },
      () => {
        setError("Location access denied. You can enter a starting place name manually.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function findRoute(e) {
    e.preventDefault();
    setError("");
    setRoutes([]);
    setSelectedIndex(0);

    if (!destinationQuery.trim()) {
      setError("Please enter a destination.");
      return;
    }

    setLoading(true);

    try {
      let resolvedStart = startCoords;
      if (!resolvedStart || (startQuery.trim() && startQuery !== "Current GPS Location")) {
        if (!startQuery.trim()) {
          throw new Error("Please use your current location or enter a starting address.");
        }
        const startPlace = await geocodePlace(startQuery.trim());
        resolvedStart = startPlace.coords;
        setStartCoords(resolvedStart);
        setStartLabel(startPlace.displayName);
      }

      const destPlace = await geocodePlace(destinationQuery.trim());
      setDestinationCoords(destPlace.coords);
      setDestinationLabel(destPlace.displayName);

      const routeUrl =
        `https://router.project-osrm.org/route/v1/driving/` +
        `${resolvedStart[1]},${resolvedStart[0]};${destPlace.coords[1]},${destPlace.coords[0]}` +
        `?overview=full&geometries=geojson&alternatives=true`;

      const routeResponse = await fetch(routeUrl);
      const routeData = await routeResponse.json();

      if (routeData.code !== "Ok" || !routeData.routes?.length) {
        throw new Error("No driving route could be found between these points.");
      }

      const mappedRoutes = routeData.routes.map((r, idx) => ({
        id: idx,
        label: idx === 0 ? "Primary Route" : `Alternative ${idx}`,
        summary: r.legs?.[0]?.summary || "OpenStreetMap road corridor",
        distanceKm: (r.distance / 1000).toFixed(1),
        durationMin: Math.max(1, Math.round(r.duration / 60)),
        coordinates: r.geometry.coordinates.map(([lon, lat]) => [lat, lon]),
      }));

      setRoutes(mappedRoutes);
      setSelectedIndex(0);
    } catch (err) {
      setError(err.message || "Could not calculate the route.");
    } finally {
      setLoading(false);
    }
  }

  const activeRoute = routes[selectedIndex] || null;

  return (
    <MainLayout title="Safe Route Navigation">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Route Search & Info Panel */}
        <div className="space-y-5 lg:col-span-5">
          <section className="glass-card rounded-3xl p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e3f1fd] text-[#2a6ea6]">
                <FiCompass className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#2a212f]">Plan Your Route</h2>
                <p className="text-xs text-[#7c7083]">
                  Live OpenStreetMap geocoding &amp; OSRM routes
                </p>
              </div>
            </div>

            <form onSubmit={findRoute} className="mt-5 space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="route-start" className="text-sm font-semibold text-[#2a212f]">
                    Starting point
                  </label>
                  <button
                    type="button"
                    onClick={getCurrentLocation}
                    disabled={locating}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c8507d] hover:underline cursor-pointer"
                  >
                    <FiCrosshair className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locating ? "Locating..." : "Use My Location"}</span>
                  </button>
                </div>

                <input
                  id="route-start"
                  value={startQuery}
                  onChange={(e) => {
                    setStartQuery(e.target.value);
                    if (e.target.value !== "Current GPS Location") {
                      setStartCoords(null);
                    }
                  }}
                  placeholder="Click 'Use My Location' or type start address"
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-4 py-3 text-sm text-[#2a212f] placeholder:text-[#9c8ea3] focus:border-[#2a6ea6] focus:outline-none"
                />
                {startLabel && (
                  <p className="mt-1.5 truncate text-xs text-[#2a6ea6]">
                    Start set: {startLabel}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="route-destination" className="mb-1.5 block text-sm font-semibold text-[#2a212f]">
                  Destination
                </label>
                <input
                  id="route-destination"
                  value={destinationQuery}
                  onChange={(e) => setDestinationQuery(e.target.value)}
                  placeholder="Enter landmark, street, or city"
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-4 py-3 text-sm text-[#2a212f] placeholder:text-[#9c8ea3] focus:border-[#2a6ea6] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs font-medium text-[#5d5164] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showReportsOverlay}
                  onChange={(e) => setShowReportsOverlay(e.target.checked)}
                  className="h-4 w-4 accent-[#6a4bc4]"
                />
                <span>Overlay community safety pins ({communityReports.length})</span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2a6ea6] py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#215988] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <FiNavigation className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? "Calculating Route..." : "Find Route"}</span>
              </button>
            </form>

            {error && (
              <div role="alert" className="mt-4 rounded-xl border border-[#e892b2] bg-[#fdf2f7] p-3 text-sm text-[#b42748]">
                {error}
              </div>
            )}
          </section>

          {/* Route Results */}
          {routes.length > 0 && (
            <section className="glass-card rounded-3xl p-6">
              <h3 className="text-base font-bold text-[#2a212f]">
                Available Route{routes.length > 1 ? "s" : ""}
              </h3>
              {destinationLabel && (
                <p className="mt-1 line-clamp-2 text-xs text-[#7c7083]">
                  To: {destinationLabel}
                </p>
              )}

              <div className="mt-4 space-y-3">
                {routes.map((route, idx) => {
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      className={`w-full rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                        active
                          ? "border-[#6a4bc4] bg-[#f5f2fd] shadow-xs"
                          : "border-[#d4b8c6]/40 bg-white/80 hover:bg-[#fffbf9]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#2a212f]">
                          {route.label}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#6a4bc4]">
                          {route.distanceKm} km
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#5d5164]">
                        <span className="inline-flex items-center gap-1">
                          <FiClock className="h-3.5 w-3.5 text-[#2a6ea6]" aria-hidden="true" />
                          {route.durationMin} min drive
                        </span>
                        {route.summary && (
                          <span className="inline-flex items-center gap-1 truncate">
                            <FiMapPin className="h-3.5 w-3.5 text-[#c8507d]" aria-hidden="true" />
                            via {route.summary}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <p className="rounded-2xl border border-[#d4b8c6]/35 bg-white/70 p-4 text-xs leading-relaxed text-[#7c7083]">
            Transparency note: Driving paths and travel times come from OpenStreetMap &amp; OSRM. Always pair map routing with local lighting awareness and community pins.
          </p>
        </div>

        {/* Leaflet Map Panel */}
        <div className="lg:col-span-7">
          <div className="glass-card overflow-hidden rounded-3xl p-2">
            <div className="h-[460px] w-full overflow-hidden rounded-2xl sm:h-[580px]">
              <MapContainer
                center={destinationCoords || startCoords || DEFAULT_CENTER}
                zoom={startCoords ? 13 : 5}
                className="h-full w-full"
              >
                <MapViewportController
                  start={startCoords}
                  destination={destinationCoords}
                  activeRoute={activeRoute}
                />

                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {startCoords && (
                  <CircleMarker
                    center={startCoords}
                    radius={9}
                    pathOptions={{
                      color: "#2a6ea6",
                      fillColor: "#8ec3f0",
                      fillOpacity: 1,
                      weight: 3,
                    }}
                  >
                    <Popup>
                      <strong>Start</strong>
                      <p>{startLabel || "Starting location"}</p>
                    </Popup>
                  </CircleMarker>
                )}

                {destinationCoords && (
                  <CircleMarker
                    center={destinationCoords}
                    radius={9}
                    pathOptions={{
                      color: "#c8507d",
                      fillColor: "#f9dce8",
                      fillOpacity: 1,
                      weight: 3,
                    }}
                  >
                    <Popup>
                      <strong>Destination</strong>
                      <p>{destinationLabel || destinationQuery}</p>
                    </Popup>
                  </CircleMarker>
                )}

                {routes.map((route, idx) => (
                  <Polyline
                    key={route.id}
                    positions={route.coordinates}
                    pathOptions={{
                      color: idx === selectedIndex ? "#6a4bc4" : "#b79ced",
                      weight: idx === selectedIndex ? 5 : 3,
                      opacity: idx === selectedIndex ? 0.92 : 0.48,
                    }}
                  />
                ))}

                {showReportsOverlay &&
                  communityReports.map((report) => {
                    const isSafe = report.type === "safe";
                    return (
                      <CircleMarker
                        key={report.id}
                        center={report.position}
                        radius={7}
                        pathOptions={{
                          color: isSafe ? "#2a6ea6" : "#d4385c",
                          fillColor: isSafe ? "#8ec3f0" : "#e892b2",
                          fillOpacity: 0.85,
                        }}
                      >
                        <Popup>
                          <div className="space-y-1 text-xs">
                            <p className="flex items-center gap-1 font-bold">
                              {isSafe ? (
                                <FiCheckCircle className="text-[#2a6ea6]" />
                              ) : (
                                <FiAlertTriangle className="text-[#d4385c]" />
                              )}
                              {report.category || (isSafe ? "Safe Zone" : "Safety Caution")}
                            </p>
                            <p>{report.description}</p>
                          </div>
                        </Popup>
                      </CircleMarker>
                    );
                  })}
              </MapContainer>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default SafeRoute;
