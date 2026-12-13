import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiCopy,
  FiExternalLink,
  FiMapPin,
  FiPhone,
  FiShare2,
  FiMessageSquare,
  FiX,
  FiClock,
} from "react-icons/fi";
import MainLayout from "../layouts/mainlayout.jsx";
import VoiceSosPanel from "../components/emergency/VoiceSosPanel.jsx";
import {
  fetchContacts,
  fetchSosHistory,
  getSettings,
  getStoredUser,
  resolveSosAlert,
  triggerSosAlert,
} from "../services/safetyService.js";

function Emergency() {
  const [searchParams] = useSearchParams();
  const highlightVoice = searchParams.get("voice") === "1";

  const user = getStoredUser();
  const settings = getSettings();
  const defaultCountdown = Number(settings.sosCountdownSeconds ?? 3);

  const [contacts, setContacts] = useState([]);
  const [sosHistory, setSosHistory] = useState([]);
  const [location, setLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [syncNotice, setSyncNotice] = useState("");

  // States: idle | countdown | activated
  const [sosState, setSosState] = useState("idle");
  const [countdown, setCountdown] = useState(defaultCountdown);
  const [triggerSource, setTriggerSource] = useState("manual");
  const countdownTimerRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      const [contactsRes, historyRes] = await Promise.all([
        fetchContacts(),
        fetchSosHistory(),
      ]);
      if (!active) return;
      setContacts(contactsRes.contacts);
      setSosHistory(historyRes.history);
    }
    loadInitial();
    return () => {
      active = false;
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, []);

  const executeSOS = useCallback(
    async (method = "manual") => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }

      setSosState("activated");
      setError("");
      setLocationLoading(true);
      setSyncNotice("");

      const recordAlert = async (coords) => {
        const locText = coords
          ? `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`
          : "Location unavailable";

        const res = await triggerSosAlert({
          user: user?.name || user?.email || "Anonymous",
          locationText: locText,
          latitude: coords?.latitude ?? null,
          longitude: coords?.longitude ?? null,
          triggerMethod: method,
        });

        setSosHistory(res.history);
        setSyncNotice(
          res.synced
            ? "Alert logged to backend server."
            : "Alert saved locally (backend offline)."
        );
      };

      if (!navigator.geolocation || !settings.autoShareLocationOnSos) {
        if (!navigator.geolocation) {
          setError("Your browser does not support location access.");
        }
        setLocationLoading(false);
        await recordAlert(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const coords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setLocation(coords);
          setLocationLoading(false);
          await recordAlert(coords);
        },
        async () => {
          setError("Location access denied or timed out. Emergency contacts and 112 remain available below.");
          setLocationLoading(false);
          await recordAlert(null);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    },
    [settings.autoShareLocationOnSos, user]
  );

  function initiateSOS(method = "manual") {
    setTriggerSource(method);
    setError("");
    setCopied(false);

    if (defaultCountdown <= 0) {
      executeSOS(method);
      return;
    }

    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setCountdown(defaultCountdown);
    setSosState("countdown");

    let remaining = defaultCountdown;
    countdownTimerRef.current = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
        executeSOS(method);
      } else {
        setCountdown(remaining);
      }
    }, 1000);
  }

  function cancelCountdown() {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setSosState("idle");
    setCountdown(defaultCountdown);
  }

  function resetSOS() {
    cancelCountdown();
    setLocation(null);
    setError("");
    setSyncNotice("");
  }

  function getMessage() {
    let message = "EMERGENCY! I need help. Please contact me immediately.";
    if (location) {
      const mapLink = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
      message += ` My current location: ${mapLink}`;
    }
    return message;
  }

  async function copyAlertMessage() {
    try {
      await navigator.clipboard.writeText(getMessage());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Could not copy automatically. Please copy the map link manually.");
    }
  }

  async function shareAlertMessage() {
    if (!navigator.share) {
      await copyAlertMessage();
      return;
    }
    try {
      await navigator.share({
        title: "She Shield Emergency SOS",
        text: getMessage(),
      });
    } catch {
      // User dismissed share dialog
    }
  }

  async function handleResolveAlert(id) {
    const res = await resolveSosAlert(id);
    setSosHistory(res.history);
  }

  return (
    <MainLayout title="Emergency SOS">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Primary SOS Console + Voice SOS */}
        <div className="space-y-6 lg:col-span-7">
          <section className="glass-card rounded-3xl p-6 text-center sm:p-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#fdf2f7] px-3.5 py-1 text-xs font-semibold text-[#b42748] border border-[#e892b2]/45">
              <FiAlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Immediate Assistance Console
            </span>

            <h2 className="font-display mt-3 text-2xl font-semibold text-[#2a212f] sm:text-3xl">
              {sosState === "idle" && "Press SOS whenever you feel unsafe"}
              {sosState === "countdown" && `Activating SOS in ${countdown}s...`}
              {sosState === "activated" && "SOS Activated"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-[#5d5164]">
              {sosState === "idle" &&
                "Retrieves your live GPS coordinates, records the alert, and prepares one-tap SMS and helpline actions."}
              {sosState === "countdown" &&
                `Triggered via ${triggerSource === "voice" ? "Voice command" : "manual tap"}. Cancel now if this was accidental, or confirm immediately.`}
              {sosState === "activated" &&
                "Use the direct call and SMS buttons below to notify emergency services and your trusted contacts."}
            </p>

            {/* IDLE STATE */}
            {sosState === "idle" && (
              <div className="mt-8 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => initiateSOS("manual")}
                  className="sos-trigger-btn flex h-44 w-44 flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#e0486d] to-[#c82d52] text-white shadow-xl shadow-[#d4385c]/25 transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                >
                  <span className="text-4xl font-bold tracking-wider">SOS</span>
                  <span className="mt-1.5 text-xs font-medium opacity-95">
                    Tap for help
                  </span>
                </button>
                <p className="mt-4 text-xs text-[#7c7083]">
                  {defaultCountdown > 0
                    ? `Includes a ${defaultCountdown}-second cancellable confirmation.`
                    : "Instant activation enabled in Settings."}
                </p>
              </div>
            )}

            {/* COUNTDOWN STATE */}
            {sosState === "countdown" && (
              <div role="alertdialog" aria-label="Confirm Emergency SOS" className="mt-8 flex flex-col items-center gap-4">
                <div className="flex h-36 w-36 items-center justify-center rounded-full border-4 border-[#d4385c] bg-[#fdf2f7] text-5xl font-bold text-[#b42748]">
                  {countdown}
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => executeSOS(triggerSource)}
                    className="sos-trigger-btn rounded-xl bg-[#d4385c] px-6 py-3 text-sm font-bold text-white hover:bg-[#b42748] cursor-pointer"
                  >
                    Activate Immediately
                  </button>
                  <button
                    type="button"
                    onClick={cancelCountdown}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4b8c6] bg-white px-6 py-3 text-sm font-semibold text-[#2a212f] hover:bg-[#fdf2f7] cursor-pointer"
                  >
                    <FiX className="h-4 w-4" aria-hidden="true" />
                    <span>Cancel SOS</span>
                  </button>
                </div>
              </div>
            )}

            {/* ACTIVATED STATE */}
            {sosState === "activated" && (
              <div className="mt-6 space-y-4 text-left">
                {locationLoading && (
                  <div className="rounded-2xl border border-[#8ec3f0]/50 bg-[#f1f8fe] p-4 text-sm text-[#2a6ea6]">
                    Retrieving your high-accuracy GPS location...
                  </div>
                )}

                {location && (
                  <div className="rounded-2xl border border-[#8ec3f0]/60 bg-[#f1f8fe] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-[#2a6ea6]">
                        <FiCheckCircle className="h-4 w-4" aria-hidden="true" />
                        Location captured
                      </span>
                      <span className="text-xs text-[#5d5164]">
                        {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2.5">
                      <a
                        href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#2a6ea6] border border-[#8ec3f0]/50 hover:bg-[#e3f1fd]"
                      >
                        <FiMapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open in Google Maps</span>
                        <FiExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>

                      <button
                        type="button"
                        onClick={copyAlertMessage}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#2a212f] border border-[#d4b8c6]/50 hover:bg-[#fdf2f7] cursor-pointer"
                      >
                        <FiCopy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copied ? "Copied SOS text!" : "Copy SOS + Link"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={shareAlertMessage}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#6a4bc4] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#593bb0] cursor-pointer"
                      >
                        <FiShare2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Share</span>
                      </button>
                    </div>
                  </div>
                )}

                {error && (
                  <div role="alert" className="rounded-2xl border border-[#f4b08d] bg-[#fff5ef] p-4 text-sm text-[#b85a34]">
                    {error}
                  </div>
                )}

                {syncNotice && (
                  <p className="text-xs font-medium text-[#6a4bc4]">{syncNotice}</p>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <a
                    href="tel:112"
                    className="sos-trigger-btn flex items-center justify-center gap-2 rounded-2xl bg-[#d4385c] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#b42748]"
                  >
                    <FiPhone className="h-4 w-4" aria-hidden="true" />
                    <span>Call Emergency (112)</span>
                  </a>
                  <a
                    href="tel:1091"
                    className="flex items-center justify-center gap-2 rounded-2xl bg-[#6a4bc4] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#593bb0]"
                  >
                    <FiPhone className="h-4 w-4" aria-hidden="true" />
                    <span>Women Helpline (1091)</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={resetSOS}
                  className="w-full rounded-xl border border-[#d4b8c6]/50 bg-white py-3 text-sm font-semibold text-[#5d5164] hover:bg-[#fdf2f7] cursor-pointer"
                >
                  Reset / I am safe now
                </button>
              </div>
            )}
          </section>

          <VoiceSosPanel
            onTriggerSos={initiateSOS}
            sosActive={sosState === "activated"}
            highlight={highlightVoice}
          />
        </div>

        {/* Right Column: Contacts Dispatch + History */}
        <div className="space-y-6 lg:col-span-5">
          <section className="glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#2a212f]">Notify Trusted Contacts</h2>
              <Link to="/profile" className="text-xs font-semibold text-[#c8507d] hover:underline">
                Edit Contacts
              </Link>
            </div>

            {contacts.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-[#d4b8c6]/60 bg-[#fffbf9] p-5 text-center">
                <p className="text-sm text-[#5d5164]">
                  No emergency contacts saved yet.
                </p>
                <Link
                  to="/profile"
                  className="mt-3 inline-block rounded-xl bg-[#f9dce8] px-4 py-2 text-xs font-semibold text-[#c8507d]"
                >
                  Add Contacts Now
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="rounded-2xl border border-[#d4b8c6]/40 bg-white/85 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#2a212f]">{contact.name}</p>
                        <p className="text-xs text-[#7c7083]">
                          {contact.relationship || "Trusted contact"} · {contact.phone}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-2.5">
                      <a
                        href={`sms:${contact.phone}?body=${encodeURIComponent(getMessage())}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#c8507d] px-3 py-2 text-xs font-semibold text-white hover:bg-[#b23f6a]"
                      >
                        <FiMessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Send SOS SMS</span>
                      </a>
                      <a
                        href={`tel:${contact.phone}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2 text-xs font-semibold text-[#2a212f] hover:bg-[#fdf2f7]"
                      >
                        <FiPhone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Call</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="glass-card rounded-3xl p-6">
            <div className="flex items-center gap-2.5">
              <FiClock className="h-4 w-4 text-[#6a4bc4]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#2a212f]">Recent SOS History</h2>
            </div>

            {sosHistory.length === 0 ? (
              <p className="mt-3 text-sm text-[#7c7083]">
                No SOS alerts recorded yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {sosHistory.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#d4b8c6]/35 bg-white/80 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#2a212f]">
                        {item.triggerMethod === "voice" ? "Voice SOS" : "Manual SOS"} · {item.time}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          item.status === "Marked Safe"
                            ? "bg-[#e3f1fd] text-[#2a6ea6]"
                            : "bg-[#f9dce8] text-[#b42748]"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 text-[#5d5164]">Location: {item.location}</p>
                    {item.status !== "Marked Safe" && (
                      <button
                        type="button"
                        onClick={() => handleResolveAlert(item.id)}
                        className="mt-2 font-semibold text-[#6a4bc4] hover:underline cursor-pointer"
                      >
                        Mark as safe
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <p className="text-center text-xs text-[#7c7083]">
            Note: Automated background SMS dispatch requires a carrier gateway. SMS links open your device&apos;s messaging app with your location pre-filled.
          </p>
        </div>
      </div>
    </MainLayout>
  );
}

export default Emergency;
