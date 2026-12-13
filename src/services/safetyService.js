import API from "../api/api.js";

const STORAGE_KEYS = {
  USER: "user",
  TOKEN: "token",
  CONTACTS: "emergencyContacts",
  REPORTS: "safetyReports",
  SOS_HISTORY: "sosHistory",
  SETTINGS: "sheshield_settings",
  API_URL: "sheshield_api_url",
};

export const DEFAULT_SETTINGS = {
  reducedMotion: false,
  highContrastEmergency: false,
  sosCountdownSeconds: 3,
  voiceTriggerPhrase: "help",
  autoShareLocationOnSos: true,
};

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(user, token) {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }
  if (token) {
    localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  }
}

export function clearStoredAuth() {
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
}

export function getSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(nextSettings) {
  const merged = { ...DEFAULT_SETTINGS, ...nextSettings };
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(merged));
  window.dispatchEvent(new CustomEvent("sheshield_settings_changed", { detail: merged }));
  return merged;
}

function readLocalArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalArray(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

export async function checkBackendHealth() {
  try {
    const res = await API.get("/health");
    return {
      reachable: true,
      dbConnected: Boolean(res.data?.dbConnected),
      timestamp: res.data?.timestamp || null,
    };
  } catch {
    return { reachable: false, dbConnected: false, timestamp: null };
  }
}

export async function fetchContacts() {
  const local = readLocalArray(STORAGE_KEYS.CONTACTS);
  try {
    const res = await API.get("/contacts");
    if (Array.isArray(res.data)) {
      const normalized = res.data.map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        relationship: c.relationship || c.relation || "Trusted contact",
      }));
      if (normalized.length > 0) {
        writeLocalArray(STORAGE_KEYS.CONTACTS, normalized);
        return { contacts: normalized, synced: true };
      }
    }
    return { contacts: local, synced: true };
  } catch {
    return { contacts: local, synced: false };
  }
}

export async function createContact({ name, phone, relationship }) {
  const cleanName = name.trim();
  const cleanPhone = phone.trim();
  const cleanRel = (relationship || "").trim() || "Trusted contact";

  let created = {
    id: Date.now(),
    name: cleanName,
    phone: cleanPhone,
    relationship: cleanRel,
  };
  let synced = false;

  try {
    const user = getStoredUser();
    const res = await API.post("/contacts/add", {
      userId: user?.id || "guest",
      name: cleanName,
      phone: cleanPhone,
      relation: cleanRel,
      relationship: cleanRel,
    });
    if (res.data?.contact) {
      created = {
        id: res.data.contact.id,
        name: res.data.contact.name,
        phone: res.data.contact.phone,
        relationship: res.data.contact.relationship || res.data.contact.relation || cleanRel,
      };
      synced = true;
    }
  } catch {
    synced = false;
  }

  const current = readLocalArray(STORAGE_KEYS.CONTACTS);
  const updated = [created, ...current.filter((c) => String(c.id) !== String(created.id))];
  writeLocalArray(STORAGE_KEYS.CONTACTS, updated);
  return { contact: created, contacts: updated, synced };
}

export async function deleteContact(id) {
  let synced = false;
  try {
    await API.delete(`/contacts/${id}`);
    synced = true;
  } catch {
    synced = false;
  }

  const updated = readLocalArray(STORAGE_KEYS.CONTACTS).filter(
    (c) => String(c.id) !== String(id)
  );
  writeLocalArray(STORAGE_KEYS.CONTACTS, updated);
  return { contacts: updated, synced };
}

export async function fetchReports() {
  const local = readLocalArray(STORAGE_KEYS.REPORTS);
  try {
    const res = await API.get("/reports");
    if (Array.isArray(res.data)) {
      const serverReports = res.data.map((r) => ({
        id: r.id,
        type: r.type || (r.severity === "Safe" ? "safe" : "unsafe"),
        category: r.category || (r.type === "safe" ? "Well-Lit / Safe Zone" : "Safety Concern"),
        location: r.location || "Pinned Map Location",
        description: r.description,
        severity: r.severity || (r.type === "safe" ? "Safe" : "Medium"),
        position: Array.isArray(r.position) ? r.position : null,
        reportedAt: r.reportedAt || new Date().toISOString(),
      }));

      if (serverReports.length > 0) {
        const merged = [...serverReports];
        for (const item of local) {
          if (!merged.some((m) => String(m.id) === String(item.id))) {
            merged.push(item);
          }
        }
        writeLocalArray(STORAGE_KEYS.REPORTS, merged);
        return { reports: merged, synced: true };
      }
    }
    return { reports: local, synced: true };
  } catch {
    return { reports: local, synced: false };
  }
}

export async function createReport({ type, category, location, description, severity, position }) {
  const resolvedType = type === "safe" ? "safe" : "unsafe";
  const resolvedSeverity = severity || (resolvedType === "safe" ? "Safe" : "Medium");

  let created = {
    id: Date.now(),
    type: resolvedType,
    category: category || (resolvedType === "safe" ? "Well-Lit / Safe Zone" : "Safety Concern"),
    location: location?.trim() || "Pinned Map Location",
    description: description.trim(),
    severity: resolvedSeverity,
    position: Array.isArray(position) ? position : null,
    reportedAt: new Date().toISOString(),
  };
  let synced = false;

  try {
    const res = await API.post("/reports/add", created);
    if (res.data?.report) {
      created = { ...created, ...res.data.report };
      synced = true;
    }
  } catch {
    synced = false;
  }

  const current = readLocalArray(STORAGE_KEYS.REPORTS);
  const updated = [created, ...current.filter((r) => String(r.id) !== String(created.id))];
  writeLocalArray(STORAGE_KEYS.REPORTS, updated);
  return { report: created, reports: updated, synced };
}

export async function triggerSosAlert({ user, locationText, latitude, longitude, triggerMethod = "manual" }) {
  let alertRecord = {
    id: Date.now(),
    user: user || "Anonymous",
    location: locationText || "Location pending",
    latitude: latitude ?? null,
    longitude: longitude ?? null,
    triggerMethod,
    status: "Emergency Alert Sent",
    time: new Date().toLocaleString(),
  };
  let synced = false;

  try {
    const res = await API.post("/sos/trigger", {
      user: alertRecord.user,
      location: alertRecord.location,
      latitude: alertRecord.latitude,
      longitude: alertRecord.longitude,
      triggerMethod,
    });
    if (res.data?.data) {
      alertRecord = { ...alertRecord, ...res.data.data };
      synced = true;
    }
  } catch {
    synced = false;
  }

  const current = readLocalArray(STORAGE_KEYS.SOS_HISTORY);
  const updated = [alertRecord, ...current.filter((a) => String(a.id) !== String(alertRecord.id))];
  writeLocalArray(STORAGE_KEYS.SOS_HISTORY, updated);
  return { alert: alertRecord, history: updated, synced };
}

export async function fetchSosHistory() {
  const local = readLocalArray(STORAGE_KEYS.SOS_HISTORY);
  try {
    const res = await API.get("/sos/history");
    const list = res.data?.data;
    if (Array.isArray(list) && list.length > 0) {
      writeLocalArray(STORAGE_KEYS.SOS_HISTORY, list);
      return { history: list, synced: true };
    }
    return { history: local, synced: true };
  } catch {
    return { history: local, synced: false };
  }
}

export async function resolveSosAlert(id) {
  let synced = false;
  try {
    await API.patch(`/sos/${id}/status`, { status: "Marked Safe" });
    synced = true;
  } catch {
    synced = false;
  }

  const updated = readLocalArray(STORAGE_KEYS.SOS_HISTORY).map((item) =>
    String(item.id) === String(id) ? { ...item, status: "Marked Safe" } : item
  );
  writeLocalArray(STORAGE_KEYS.SOS_HISTORY, updated);
  return { history: updated, synced };
}
