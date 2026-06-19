export interface Reservation {
  id: string;
  customerName: string;
  phone: string;
  time: string;
  partySize: string;
  type: "reservation" | "order";
  status: "pending" | "confirmed" | "arrived" | "finished" | "canceled";
}

const STORAGE_KEY = "jincook-reservations";
const SLOT_STATUS_KEY = "jincook-slot-status";
const SETTINGS_KEY = "jincook-settings";
const CUSTOM_SLOTS_KEY = "jincook-custom-slots";
const REMOVED_SLOTS_KEY = "jincook-removed-slots";

export interface SlotStatusMap {
  [time: string]: { manuallyClosed: boolean; capOverridden: boolean };
}

export interface Settings {
  openTime: string;
  closeTime: string;
}

const DEFAULT_SETTINGS: Settings = {
  openTime: "06:00",
  closeTime: "14:00",
};

export function formatTo12Hour(time24: string): string {
  const [h, m] = time24.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  return { ...DEFAULT_SETTINGS };
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadSlotStatuses(): SlotStatusMap {
  try {
    const raw = localStorage.getItem(SLOT_STATUS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
}

export function saveSlotStatuses(statuses: SlotStatusMap): void {
  localStorage.setItem(SLOT_STATUS_KEY, JSON.stringify(statuses));
}

export function loadCustomSlots(): string[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SLOTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function saveCustomSlots(slots: string[]): void {
  localStorage.setItem(CUSTOM_SLOTS_KEY, JSON.stringify(slots));
}

export function loadRemovedSlots(): string[] {
  try {
    const raw = localStorage.getItem(REMOVED_SLOTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function saveRemovedSlots(slots: string[]): void {
  localStorage.setItem(REMOVED_SLOTS_KEY, JSON.stringify(slots));
}

export function loadReservations(): Reservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      return data.map((r: any) => ({
        id: r.id,
        customerName: r.customerName,
        phone: r.phone,
        time: r.time,
        partySize: r.partySize,
        type: r.type || "reservation",
        status: (r.status || (r.finished ? "finished" : "pending")) as Reservation["status"],
      }));
    }
  } catch {}
  return [];
}

export function saveReservations(reservations: Reservation[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
}

export function removeReservationSlot(slot: string): void {
  const normalized = normalizeToSlot(slot);
  const statuses = loadSlotStatuses();
  delete statuses[normalized];
  saveSlotStatuses(statuses);
}

export function normalizeToSlot(time: string): string {
  const [h, m] = time.split(":").map(Number);
  if (isNaN(h) || isNaN(m)) return time;
  const total = h * 60 + m;
  const rounded = Math.floor(total / 30) * 30;
  const nh = Math.floor(rounded / 60);
  const nm = rounded % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

export function generateSlots(openTime: string, closeTime: string): string[] {
  const [oh, om] = openTime.split(":").map(Number);
  const [ch, cm] = closeTime.split(":").map(Number);
  if (isNaN(oh) || isNaN(om) || isNaN(ch) || isNaN(cm)) return [];
  const openMin = oh * 60 + om;
  const closeMin = ch * 60 + cm;
  const slots: string[] = [];
  for (let m = openMin; m <= closeMin; m += 30) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    slots.push(`${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`);
  }
  return slots;
}

export function getAllActiveSlots(): string[] {
  const generated = generateSlots(DEFAULT_SETTINGS.openTime, DEFAULT_SETTINGS.closeTime);
  const custom = loadCustomSlots();
  const removed = loadRemovedSlots();
  const all = [...new Set([...generated, ...custom])].filter((s) => !removed.includes(s));
  all.sort();
  return all;
}

export function addCustomSlot(rawTime: string): boolean {
  const slot = normalizeToSlot(rawTime);
  const active = getAllActiveSlots();
  if (active.includes(slot)) return false;
  const custom = loadCustomSlots();
  custom.push(slot);
  saveCustomSlots(custom);
  const removed = loadRemovedSlots().filter((s) => s !== slot);
  saveRemovedSlots(removed);
  return true;
}

export function removeSlot(slot: string): void {
  const normalized = normalizeToSlot(slot);
  const custom = loadCustomSlots().filter((s) => s !== normalized);
  saveCustomSlots(custom);
  const removed = loadRemovedSlots();
  if (!removed.includes(normalized)) {
    removed.push(normalized);
    saveRemovedSlots(removed);
  }
  const statuses = loadSlotStatuses();
  delete statuses[normalized];
  saveSlotStatuses(statuses);
}

export function getActiveCountForSlot(time: string): number {
  return loadReservations().filter((r) => r.time === time && r.status !== "finished" && r.status !== "canceled").length;
}

export function isSlotPubliclyAvailable(time: string): boolean {
  const statuses = loadSlotStatuses();
  const entry = statuses[time];
  if (entry?.manuallyClosed) return false;
  if (getActiveCountForSlot(time) >= 3 && !entry?.capOverridden) return false;
  return true;
}

export function isSlotManuallyClosed(time: string): boolean {
  return !!loadSlotStatuses()[time]?.manuallyClosed;
}

export function isSlotCapOverridden(time: string): boolean {
  return !!loadSlotStatuses()[time]?.capOverridden;
}

export function cycleSlotState(time: string): "open" | "full" | "closed" {
  const statuses = loadSlotStatuses();
  const entry = statuses[time] || { manuallyClosed: false, capOverridden: false };
  const count = getActiveCountForSlot(time);
  const isFull = count >= 3;
  if (entry.manuallyClosed) {
    entry.manuallyClosed = false;
    entry.capOverridden = false;
  } else if (isFull && !entry.capOverridden) {
    entry.capOverridden = true;
    entry.manuallyClosed = false;
  } else {
    entry.manuallyClosed = true;
    entry.capOverridden = false;
  }
  statuses[time] = entry;
  saveSlotStatuses(statuses);
  return getSlotDisplayStatus(time);
}

export function getSlotDisplayStatus(time: string): "open" | "full" | "closed" {
  if (isSlotManuallyClosed(time)) return "closed";
  if (getActiveCountForSlot(time) >= 3 && !isSlotCapOverridden(time)) return "full";
  return "open";
}

export function tryAddReservation(
  entry: Omit<Reservation, "id" | "status">,
  bypassAutoCap = false
): { success: boolean; error?: string; autoClosedSlot?: string } {
  const slot = normalizeToSlot(entry.time);
  const normalizedEntry = { ...entry, time: slot };
  if (isSlotManuallyClosed(slot)) return { success: false, error: "This time slot is currently closed." };
  if (!bypassAutoCap && getActiveCountForSlot(slot) >= 3 && !isSlotCapOverridden(slot)) return { success: false, error: "This time slot is fully booked." };
  const newRes: Reservation = { ...normalizedEntry, id: crypto.randomUUID(), status: "pending" };
  const all = loadReservations();
  all.unshift(newRes);
  saveReservations(all);
  const count = getActiveCountForSlot(slot);
  const autoClosedSlot = count >= 3 ? slot : undefined;
  window.dispatchEvent(new CustomEvent("jincook-data-updated", { detail: { autoClosedSlot } }));
  return { success: true, autoClosedSlot };
}

export function updateReservationStatus(id: string, status: Reservation["status"]): Reservation[] {
  const all = loadReservations();
  const next: Reservation[] = all.map((r) => (r.id === id ? { ...r, status } : r));
  saveReservations(next);
  window.dispatchEvent(new CustomEvent("jincook-data-updated", { detail: { statusUpdated: id } }));
  return next;
}

export function cancelReservation(id: string): Reservation[] {
  const all = loadReservations();
  const idx = all.findIndex((r) => r.id === id);
  if (idx === -1) return all;
  const next: Reservation[] = all.map((r) => (r.id === id ? { ...r, status: "canceled" as const } : r));
  saveReservations(next);
  window.dispatchEvent(new CustomEvent("jincook-data-updated", { detail: { canceledSlot: normalizeToSlot(next[idx].time) } }));
  return next;
}

export function addEntry(entry: Omit<Reservation, "id" | "status"> & { finished?: boolean }): { success: boolean; error?: string; autoClosedSlot?: string } {
  const { finished, ...rest } = entry;
  const result = tryAddReservation(rest, true);
  if (result.success && finished) {
    const all: Reservation[] = loadReservations();
    const idx = all.findIndex((r) => r.customerName === rest.customerName && r.phone === rest.phone && r.time === normalizeToSlot(rest.time) && r.status === "pending");
    if (idx !== -1) {
      all[idx].status = "finished";
      saveReservations(all);
    }
  }
  return result;
}
