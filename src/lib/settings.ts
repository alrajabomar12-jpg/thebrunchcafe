const SETTINGS_UI_KEY = "jincook-admin-ui";

export type AdminUiSettings = {
  openTime: string;
  closeTime: string;
  capacity: number;
  audioNew: boolean;
  audioFinished: boolean;
  audioCanceled: boolean;
  adminPassword: string;
};

export const DEFAULT_ADMIN_UI_SETTINGS: AdminUiSettings = {
  openTime: "06:00",
  closeTime: "14:00",
  capacity: 3,
  audioNew: true,
  audioFinished: true,
  audioCanceled: true,
  adminPassword: "omariscool1",
};

export function loadAdminUiSettings(): AdminUiSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_UI_KEY);
    if (raw) return { ...DEFAULT_ADMIN_UI_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  return { ...DEFAULT_ADMIN_UI_SETTINGS };
}

export function saveAdminUiSettings(settings: AdminUiSettings): void {
  localStorage.setItem(SETTINGS_UI_KEY, JSON.stringify(settings));
  window.dispatchEvent(new CustomEvent("jincook-settings-updated"));
}
