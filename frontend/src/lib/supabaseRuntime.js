const LOCAL_PREFIX = "bellacheck";

function storageAvailable() {
  try {
    return typeof window !== "undefined" && !!window.localStorage;
  } catch {
    return false;
  }
}

function getStorageKey(key) {
  return `${LOCAL_PREFIX}:${key}`;
}

export function readLocalJSON(key, fallback = null) {
  if (!storageAvailable()) return fallback;
  try {
    const raw = window.localStorage.getItem(getStorageKey(key));
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeLocalJSON(key, value) {
  if (!storageAvailable()) return;
  try {
    window.localStorage.setItem(getStorageKey(key), JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export function removeLocalJSON(key) {
  if (!storageAvailable()) return;
  try {
    window.localStorage.removeItem(getStorageKey(key));
  } catch {
    // ignore storage errors
  }
}

export function isPolicyLikeError(error) {
  const message = error?.message || error?.details || "";
  return (
    error?.code === "42501" ||
    error?.status === 403 ||
    error?.status === 401 ||
    /row-level security|permission denied|policy|forbidden/i.test(message)
  );
}

export function isAuthLikeError(error) {
  const message = error?.message || "";
  return error?.status === 500 || error?.status === 401 || /retryable|auth/i.test(message);
}

export function getLocalAdminSession() {
  return readLocalJSON("admin-session", null);
}

export function setLocalAdminSession(user) {
  writeLocalJSON("admin-session", user);
}

export function clearLocalAdminSession() {
  removeLocalJSON("admin-session");
}

export async function fileToDataUrl(file) {
  if (!file) return null;
  if (typeof file === "string") return file;
  if (typeof FileReader === "undefined") return null;
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result || null);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function createLocalId(prefix = "item") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function maybeGetPublicUrl(value) {
  if (!value) return null;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.startsWith("http") || trimmed.startsWith("data:")) return trimmed;
  return trimmed;
}
