import { useEffect, useRef, useState } from "react";
import { FiMic, FiMicOff, FiAlertCircle, FiCheckCircle, FiInfo } from "react-icons/fi";
import { getSettings } from "../../services/safetyService.js";

function VoiceSosPanel({ onTriggerSos, sosActive, highlight = false }) {
  const settings = getSettings();
  const triggerPhrase = (settings.voiceTriggerPhrase || "help").toLowerCase().trim();
  const triggerKeywords = [triggerPhrase, "sos", "emergency", "save me"].filter(Boolean);

  const SpeechRecognitionApi =
    typeof window !== "undefined"
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const [status, setStatus] = useState(SpeechRecognitionApi ? "idle" : "unsupported"); // idle | listening | activated | error | unsupported
  const [micPermission, setMicPermission] = useState("unknown"); // unknown | granted | denied | prompt
  const [transcript, setTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const recognitionRef = useRef(null);
  const manualStopRef = useRef(false);

  useEffect(() => {
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "microphone" })
        .then((perm) => {
          setMicPermission(perm.state);
          perm.onchange = () => setMicPermission(perm.state);
        })
        .catch(() => {
          // Permissions API for microphone is not supported in all browsers
        });
    }

    return () => {
      manualStopRef.current = true;
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup stop errors
      }
    };
  }, []);

  useEffect(() => {
    if (sosActive && status === "listening") {
      manualStopRef.current = true;
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      setStatus("activated");
    }
  }, [sosActive, status]);

  async function startListening() {
    if (!SpeechRecognitionApi) {
      setStatus("unsupported");
      setErrorMessage(
        "Voice recognition is not supported in this browser. Please use the manual SOS button below."
      );
      return;
    }

    setErrorMessage("");
    setTranscript("");

    // Request microphone permission cleanly first if getUserMedia is available
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
        setMicPermission("granted");
      } catch {
        setMicPermission("denied");
        setStatus("error");
        setErrorMessage(
          "Microphone access was blocked. Allow microphone permission in your browser's site settings, or use the manual SOS button."
        );
        return;
      }
    }

    try {
      const recognition = new SpeechRecognitionApi();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      manualStopRef.current = false;

      recognition.onstart = () => {
        setStatus("listening");
      };

      recognition.onresult = (event) => {
        let combined = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          combined += event.results[i][0].transcript;
        }
        const cleaned = combined.trim();
        setTranscript(cleaned);

        const lower = cleaned.toLowerCase();
        const matched = triggerKeywords.some((kw) => lower.includes(kw));
        if (matched) {
          manualStopRef.current = true;
          try {
            recognition.stop();
          } catch {
            // Ignore
          }
          setStatus("activated");
          onTriggerSos("voice");
        }
      };

      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setMicPermission("denied");
          setStatus("error");
          setErrorMessage(
            "Microphone permission denied. Enable microphone access in browser settings or trigger SOS manually."
          );
          return;
        }
        if (event.error === "no-speech") {
          return;
        }
        setStatus("error");
        setErrorMessage(
          `Voice listener encountered an issue (${event.error}). You can restart listening or use manual SOS.`
        );
      };

      recognition.onend = () => {
        if (!manualStopRef.current && status === "listening") {
          try {
            recognition.start();
          } catch {
            setStatus("idle");
          }
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setStatus("error");
      setErrorMessage("Could not start voice recognition. Please use manual SOS.");
    }
  }

  function stopListening() {
    manualStopRef.current = true;
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    setStatus("idle");
  }

  return (
    <section
      aria-label="Voice activated SOS"
      className={`glass-card rounded-3xl p-6 ${
        highlight ? "ring-2 ring-[#c8507d]/45" : ""
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
              status === "listening"
                ? "bg-[#f9dce8] text-[#c8507d]"
                : status === "activated"
                  ? "bg-[#d4385c] text-white"
                  : "bg-[#ede7fb] text-[#6a4bc4]"
            }`}
          >
            {status === "listening" || status === "activated" ? (
              <FiMic className="h-5 w-5" aria-hidden="true" />
            ) : (
              <FiMicOff className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#2a212f]">Voice SOS Assistant</h2>
            <p className="text-xs text-[#7c7083]">
              Say <span className="font-semibold text-[#c8507d]">&ldquo;{triggerPhrase}&rdquo;</span>,{" "}
              <span className="font-semibold">&ldquo;SOS&rdquo;</span>, or{" "}
              <span className="font-semibold">&ldquo;emergency&rdquo;</span>
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            status === "listening"
              ? "bg-[#f9dce8] text-[#b42748]"
              : status === "activated"
                ? "bg-[#d4385c] text-white"
                : status === "error" || status === "unsupported"
                  ? "bg-[#fdece2] text-[#b85a34]"
                  : "bg-[#ede7fb] text-[#6a4bc4]"
          }`}
        >
          {status === "listening" && "Listening"}
          {status === "activated" && "Voice Activated"}
          {status === "idle" && "Standby"}
          {status === "error" && "Attention Needed"}
          {status === "unsupported" && "Manual Fallback"}
        </span>
      </div>

      {/* Permission & Guidance */}
      <div className="mt-4 rounded-2xl border border-[#d4b8c6]/35 bg-[#fffbf9] p-4 text-xs leading-relaxed text-[#5d5164]">
        <div className="flex items-start gap-2.5">
          <FiInfo className="mt-0.5 h-4 w-4 shrink-0 text-[#6a4bc4]" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[#2a212f]">
              Microphone guidance ({micPermission === "granted" ? "Permission granted" : micPermission === "denied" ? "Permission blocked" : "Permission required on start"})
            </p>
            <p className="mt-1">
              Voice audio is processed locally by your browser&apos;s speech engine to detect emergency keywords. If your browser blocks microphone access, click the lock/site-settings icon in the address bar and allow Microphone, or use manual SOS anytime.
            </p>
          </div>
        </div>
      </div>

      {/* Live state feedback */}
      {status === "listening" && (
        <div role="status" className="mt-4 rounded-2xl border border-[#e892b2]/50 bg-[#fdf2f7] p-4">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3.5 w-3.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#d4385c] opacity-60" />
              <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-[#d4385c]" />
            </span>
            <p className="text-sm font-semibold text-[#b42748]">
              Listening for emergency phrase...
            </p>
          </div>
          {transcript && (
            <p className="mt-2 text-xs text-[#5d5164]">
              Heard: <span className="italic">&ldquo;{transcript}&rdquo;</span>
            </p>
          )}
        </div>
      )}

      {status === "activated" && (
        <div role="status" className="mt-4 flex items-center gap-2.5 rounded-2xl border border-[#8ec3f0] bg-[#f1f8fe] p-4 text-sm font-semibold text-[#2a6ea6]">
          <FiCheckCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Voice keyword detected — SOS sequence triggered.</span>
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#f4b08d] bg-[#fff5ef] p-4 text-xs text-[#b85a34]">
          <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Controls */}
      <div className="mt-5 flex flex-wrap gap-3">
        {status === "listening" ? (
          <button
            type="button"
            onClick={stopListening}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#d4b8c6]/60 bg-white px-4 py-3 text-sm font-semibold text-[#2a212f] hover:bg-[#fdf2f7] transition-colors cursor-pointer"
          >
            <FiMicOff className="h-4 w-4" aria-hidden="true" />
            <span>Pause Voice Listener</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={startListening}
            disabled={status === "unsupported"}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#6a4bc4] px-4 py-3 text-sm font-semibold text-white hover:bg-[#593bb0] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <FiMic className="h-4 w-4" aria-hidden="true" />
            <span>{status === "activated" ? "Listen Again" : "Start Voice Listening"}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onTriggerSos("manual")}
          className="sos-trigger-btn inline-flex items-center justify-center gap-2 rounded-xl bg-[#d4385c] px-5 py-3 text-sm font-semibold text-white hover:bg-[#b42748] transition-colors cursor-pointer"
        >
          <FiAlertCircle className="h-4 w-4" aria-hidden="true" />
          <span>Manual SOS</span>
        </button>
      </div>
    </section>
  );
}

export default VoiceSosPanel;
