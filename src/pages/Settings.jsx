import { useEffect, useState } from "react";
import { FiCheckCircle, FiRefreshCw, FiSliders, FiWifi } from "react-icons/fi";
import MainLayout from "../layouts/mainlayout.jsx";
import { getApiBaseUrl } from "../api/api.js";
import {
  checkBackendHealth,
  getSettings,
  saveSettings,
} from "../services/safetyService.js";

function Settings() {
  const [settings, setSettings] = useState(() => getSettings());
  const [apiUrl, setApiUrl] = useState(() => getApiBaseUrl());
  const [health, setHealth] = useState(null);
  const [checking, setChecking] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  async function testConnection() {
    setChecking(true);
    const res = await checkBackendHealth();
    setHealth(res);
    setChecking(false);
  }

  useEffect(() => {
    testConnection();
  }, []);

  function updateSetting(key, value) {
    const next = saveSettings({ ...settings, [key]: value });
    setSettings(next);
    setSavedNotice("Preferences saved.");
    setTimeout(() => setSavedNotice(""), 2000);
  }

  function saveApiEndpoint(e) {
    e.preventDefault();
    localStorage.setItem("sheshield_api_url", apiUrl.trim());
    setSavedNotice("API endpoint updated.");
    testConnection();
  }

  return (
    <MainLayout title="Settings & Accessibility">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Safety & Accessibility Preferences */}
        <section className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ede7fb] text-[#6a4bc4]">
                <FiSliders className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#2a212f]">Safety &amp; Motion Preferences</h2>
                <p className="text-xs text-[#7c7083]">Customize SOS behavior and visual accessibility</p>
              </div>
            </div>

            {savedNotice && (
              <span role="status" className="inline-flex items-center gap-1 text-xs font-semibold text-[#2a6ea6]">
                <FiCheckCircle className="h-3.5 w-3.5" />
                {savedNotice}
              </span>
            )}
          </div>

          <div className="mt-6 space-y-4">
            <label className="flex items-center justify-between gap-4 rounded-2xl border border-[#d4b8c6]/40 bg-white/85 p-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#2a212f]">Reduced motion mode</p>
                <p className="text-xs text-[#7c7083]">
                  Disables smooth scroll interpolation, 3D motion, and decorative transitions.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => updateSetting("reducedMotion", e.target.checked)}
                className="h-5 w-5 accent-[#6a4bc4]"
              />
            </label>

            <label className="flex items-center justify-between gap-4 rounded-2xl border border-[#d4b8c6]/40 bg-white/85 p-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#2a212f]">High-contrast SOS buttons</p>
                <p className="text-xs text-[#7c7083]">
                  Increases border and button contrast on emergency controls.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.highContrastEmergency}
                onChange={(e) => updateSetting("highContrastEmergency", e.target.checked)}
                className="h-5 w-5 accent-[#c8507d]"
              />
            </label>

            <label className="flex items-center justify-between gap-4 rounded-2xl border border-[#d4b8c6]/40 bg-white/85 p-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#2a212f]">Auto-fetch GPS on SOS</p>
                <p className="text-xs text-[#7c7083]">
                  Automatically request location coordinates when SOS is activated.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoShareLocationOnSos}
                onChange={(e) => updateSetting("autoShareLocationOnSos", e.target.checked)}
                className="h-5 w-5 accent-[#c8507d]"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#d4b8c6]/40 bg-white/85 p-4">
                <label htmlFor="sos-countdown" className="block text-sm font-semibold text-[#2a212f]">
                  SOS confirmation delay
                </label>
                <p className="mt-0.5 text-xs text-[#7c7083]">
                  Countdown window before activating SOS
                </p>
                <select
                  id="sos-countdown"
                  value={settings.sosCountdownSeconds}
                  onChange={(e) => updateSetting("sosCountdownSeconds", Number(e.target.value))}
                  className="mt-2.5 w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3 py-2 text-sm"
                >
                  <option value={0}>0 seconds (Instant)</option>
                  <option value={3}>3 seconds (Recommended)</option>
                  <option value={5}>5 seconds</option>
                </select>
              </div>

              <div className="rounded-2xl border border-[#d4b8c6]/40 bg-white/85 p-4">
                <label htmlFor="voice-phrase" className="block text-sm font-semibold text-[#2a212f]">
                  Voice SOS wake word
                </label>
                <p className="mt-0.5 text-xs text-[#7c7083]">
                  Custom phrase alongside &ldquo;SOS&rdquo; &amp; &ldquo;emergency&rdquo;
                </p>
                <input
                  id="voice-phrase"
                  value={settings.voiceTriggerPhrase}
                  onChange={(e) => updateSetting("voiceTriggerPhrase", e.target.value)}
                  placeholder="help"
                  className="mt-2.5 w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Backend Connectivity */}
        <section className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e3f1fd] text-[#2a6ea6]">
                <FiWifi className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#2a212f]">Backend &amp; Database Status</h2>
                <p className="text-xs text-[#7c7083]">Express + MongoDB API sync endpoint</p>
              </div>
            </div>

            <button
              type="button"
              onClick={testConnection}
              disabled={checking}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2 text-xs font-semibold text-[#2a212f] hover:bg-[#fdf2f7] cursor-pointer"
            >
              <FiRefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} />
              <span>{checking ? "Checking..." : "Test Connection"}</span>
            </button>
          </div>

          {health && (
            <div className="mt-4 rounded-2xl border border-[#d4b8c6]/35 bg-[#fffbf9] p-4 text-xs">
              <p className="font-semibold text-[#2a212f]">
                API Server: {health.reachable ? "Online" : "Offline (using local browser storage fallback)"}
              </p>
              <p className="mt-1 text-[#5d5164]">
                MongoDB Persistence: {health.dbConnected ? "Connected" : "Fallback / Not connected"}
              </p>
            </div>
          )}

          <form onSubmit={saveApiEndpoint} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <label htmlFor="api-base-url" className="sr-only">
              Backend API URL
            </label>
            <input
              id="api-base-url"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              className="flex-1 rounded-xl border border-[#d4b8c6]/60 bg-white px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#2a6ea6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#215988] cursor-pointer"
            >
              Save Endpoint
            </button>
          </form>
        </section>
      </div>
    </MainLayout>
  );
}

export default Settings;
