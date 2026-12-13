import { useEffect, useState } from "react";
import { getSettings } from "../services/safetyService.js";

export function useMotionPreference() {
  const [reduced, setReduced] = useState(() => {
    const mediaReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const userReduced = getSettings().reducedMotion;
    return mediaReduced || userReduced;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      const next = mediaQuery.matches || getSettings().reducedMotion;
      setReduced(next);
      document.documentElement.classList.toggle("reduced-motion", Boolean(getSettings().reducedMotion));
      document.documentElement.classList.toggle(
        "high-contrast-emergency",
        Boolean(getSettings().highContrastEmergency)
      );
    };

    update();
    mediaQuery.addEventListener("change", update);
    window.addEventListener("sheshield_settings_changed", update);

    return () => {
      mediaQuery.removeEventListener("change", update);
      window.removeEventListener("sheshield_settings_changed", update);
    };
  }, []);

  return reduced;
}
