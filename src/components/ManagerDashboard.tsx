import { useState, useEffect, useCallback, useRef } from "react";
import { Input } from "@/components/ui/input";
import {
  LogOut,
  Plus,
  X,
  ClipboardList,
  Clock,
  ChevronDown,
  ChevronUp,
  Settings2,
  Trash2,
  PlusCircle,
} from "lucide-react";
import {
  type Reservation,
  type Settings,
  loadReservations,
  saveReservations,
  loadSettings,
  saveSettings,
  loadSlotStatuses,
  getAllActiveSlots,
  getActiveCountForSlot,
  isSlotManuallyClosed,
  isSlotCapOverridden,
  cycleSlotState,
  addCustomSlot,
  removeSlot,
  normalizeToSlot,
  tryAddReservation,
  formatTo12Hour,
  updateReservationStatus,
  cancelReservation,
} from "@/lib/reservations";
import { playAlertSound, unlockAlertSound } from "@/lib/audio";

interface ManagerDashboardProps {
  onLogout: () => void;
}

export default function ManagerDashboard({ onLogout }: ManagerDashboardProps) {
  const [reservations, setReservations] = useState<Reservation[]>(() => loadReservations());
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [slotStatuses, setSlotStatuses] = useState(() => loadSlotStatuses());
  const [showSlotGrid, setShowSlotGrid] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [customSlotInput, setCustomSlotInput] = useState("");
  const [customSlotMsg, setCustomSlotMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const [cancelTarget, setCancelTarget] = useState<Reservation | null>(null);
  const [form, setForm] = useState({ customerName: "", phone: "", time: "", partySize: "", type: "reservation" as "reservation" | "order" });
  const prevResIds = useRef<Set<string>>(new Set());
  const pulseRef = useRef<Set<string>>(new Set());
  const prevReservationHash = useRef<string>("");

  useEffect(() => {
    const handler = () => {
      setReservations(loadReservations());
      setSlotStatuses(loadSlotStatuses());
    };
    window.addEventListener("jincook-data-updated", handler);
    window.addEventListener("pointerdown", unlockAlertSound, { once: true });
    window.addEventListener("keydown", unlockAlertSound, { once: true });
    return () => {
      window.removeEventListener("jincook-data-updated", handler);
      window.removeEventListener("pointerdown", unlockAlertSound);
      window.removeEventListener("keydown", unlockAlertSound);
    };
  }, []);

  useEffect(() => {
    saveReservations(reservations);
  }, [reservations]);

  useEffect(() => {
    const interval = setInterval(() => {
      const fresh = loadReservations();
      const hash = JSON.stringify(fresh.map((r) => ({ id: r.id, status: r.status, time: r.time })));
      if (hash !== prevReservationHash.current) {
        prevReservationHash.current = hash;
        setReservations(fresh);
        setSlotStatuses(loadSlotStatuses());
      }
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const currentIds = new Set(reservations.map((r) => r.id));
    const prevIds = prevResIds.current;
    pulseRef.current = new Set([...currentIds].filter((id) => !prevIds.has(id)));
    prevResIds.current = currentIds;
    const t = setTimeout(() => {
      pulseRef.current = new Set();
    }, 700);
    return () => clearTimeout(t);
  }, [reservations]);

  const slots = getAllActiveSlots();
  const confirmReservation = useCallback((id: string) => setReservations(() => updateReservationStatus(id, "confirmed")), []);
  const markArrived = useCallback((id: string) => setReservations((prev) => prev.map((r) => (r.id === id && (r.status === "confirmed" || r.status === "arrived") ? { ...r, status: "arrived" } : r))), []);
  const markFinished = useCallback((id: string) => { playAlertSound(); setReservations(() => updateReservationStatus(id, "finished")); }, []);
  const handleCancelRequest = useCallback((res: Reservation) => setCancelTarget(res), []);
  const handleConfirmCancel = useCallback(() => {
    if (!cancelTarget) return;
    const id = cancelTarget.id;
    playAlertSound();
    setReservations(() => cancelReservation(id));
    setCancelTarget(null);
  }, [cancelTarget]);
  const handleKeepReservation = useCallback(() => setCancelTarget(null), []);
  const addReservation = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.phone.trim() || !form.time) return;
    const result = tryAddReservation({ customerName: form.customerName.trim(), phone: form.phone.trim(), time: form.time, partySize: form.partySize || "1", type: form.type }, true);
    if (result.success) {
      playAlertSound();
      setForm({ customerName: "", phone: "", time: "", partySize: "", type: "reservation" });
      setReservations(loadReservations());
      setSlotStatuses(loadSlotStatuses());
    }
  }, [form]);
  const handleToggleSlot = useCallback((slot: string) => { cycleSlotState(slot); setSlotStatuses(loadSlotStatuses()); }, []);
  const handleRemoveSlot = useCallback((slot: string) => { removeSlot(slot); setSlotStatuses(loadSlotStatuses()); }, []);
  const handleQuickBook = useCallback((slot: string) => setForm((f) => ({ ...f, time: slot })), []);
  const handleAddCustomSlot = useCallback((e: React.FormEvent) => { e.preventDefault(); if (!customSlotInput) return; const added = addCustomSlot(customSlotInput); if (added) { setCustomSlotMsg({ text: "Slot added successfully!", ok: true }); setCustomSlotInput(""); } else { const slot = normalizeToSlot(customSlotInput); setCustomSlotMsg({ text: `${formatTo12Hour(slot)} already exists in the schedule.`, ok: false }); } setTimeout(() => setCustomSlotMsg(null), 3000); }, [customSlotInput]);
  const handleSettingsSave = useCallback((e: React.FormEvent) => { e.preventDefault(); saveSettings(settings); setSlotStatuses(loadSlotStatuses()); setShowSettings(false); }, [settings]);
  const pendingCount = reservations.filter((r) => r.status === "pending").length;
  const finishedCount = reservations.filter((r) => r.status === "finished").length;
  const canceledCount = reservations.filter((r) => r.status === "canceled").length;
  const arrivedCount = reservations.filter((r) => r.status === "arrived").length;
  const orderCount = reservations.filter((r) => r.type === "order").length;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-800">
      {cancelTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 px-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-black/10">
            <p className="text-[#B91C1C] text-sm font-extrabold uppercase tracking-[0.3em] mb-4">Action Required</p>
            <div className="text-3xl sm:text-4xl font-black leading-tight text-neutral-900 mb-6">
              👉 ACTION REQUIRED: Please call {cancelTarget.customerName} at {cancelTarget.phone} immediately to notify them of this cancellation!
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={handleConfirmCancel} className="jc-btn-lift flex-1 rounded-2xl bg-[#B91C1C] px-5 py-4 text-white font-bold text-base">📞 I Am Calling Them Now</button>
              <button onClick={handleKeepReservation} className="jc-btn-lift flex-1 rounded-2xl bg-neutral-100 px-5 py-4 text-neutral-800 font-bold text-base">Go Back / Keep Reservation</button>
            </div>
          </div>
        </div>
      )}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-black/5">
        <div className="mx-auto max-w-6xl px-6 sm:px-8 lg:px-12 flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-lg bg-[#F5F0E6] flex items-center justify-center"><ClipboardList className="size-4 text-[#8A6A2F]" /></div>
            <div>
              <h1 className="text-base font-bold text-neutral-800 tracking-tight">Hostess Console &amp; Live Reservation Feed</h1>
              <p className="text-[11px] text-neutral-500">Managing Sunday Morning Slots (6:00 AM – 2:00 PM)</p>
            </div>
          </div>
          <button onClick={onLogout} className="jc-btn-lift inline-flex items-center gap-2 text-neutral-600 hover:text-neutral-900 text-sm font-medium rounded-lg border border-black/10 bg-white px-4 py-2 transition-colors cursor-pointer"><LogOut className="size-4" />Logout</button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 sm:px-8 lg:px-12 py-10">
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 mb-10">
          {[{ label: "Total", value: reservations.length }, { label: "Pending", value: pendingCount }, { label: "Arrived", value: arrivedCount }, { label: "Finished", value: finishedCount }, { label: "Canceled Reservations", value: canceledCount }, { label: "Orders", value: orderCount }].map((stat) => (
            <div key={stat.label} className="bg-white border border-black/5 rounded-2xl p-4 shadow-sm">
              <p className="text-neutral-500 text-[11px] font-semibold uppercase tracking-[0.2em]">{stat.label}</p>
              <p className="text-2xl sm:text-3xl font-bold mt-1.5 text-neutral-800">{stat.value}</p>
            </div>
          ))}
        </div>
        {showSettings && <div className="bg-white border border-black/5 rounded-2xl p-6 mb-10 shadow-sm"><form onSubmit={handleSettingsSave} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] items-end"><div><label className="block text-xs font-semibold uppercase tracking-[0.2em] mb-1.5">Open Time</label><Input type="time" value={settings.openTime} onChange={(e) => setSettings((s) => ({ ...s, openTime: e.target.value }))} /></div><div><label className="block text-xs font-semibold uppercase tracking-[0.2em] mb-1.5">Close Time</label><Input type="time" value={settings.closeTime} onChange={(e) => setSettings((s) => ({ ...s, closeTime: e.target.value }))} /></div><button type="submit" className="jc-btn-lift bg-[#8A6A2F] text-white font-semibold text-sm rounded-lg px-6 h-11">Save Hours</button></form></div>}
        <div className="bg-white border border-black/5 rounded-2xl p-6 sm:p-8 mb-10 shadow-sm">
          <button onClick={() => setShowSlotGrid(!showSlotGrid)} className="flex items-center justify-between w-full text-left mb-5">
            <div>
              <h2 className="text-neutral-800 font-bold text-lg flex items-center gap-2"><Clock className="size-4 text-[#8A6A2F]" />Time Slots <span className="text-neutral-500 text-sm font-normal ml-1.5">({slots.length} slots)</span></h2>
              <p className="text-neutral-500 text-xs mt-1">Each slot caps at 3 bookings. Quick book, close, or remove individual slots.</p>
            </div>
            {showSlotGrid ? <ChevronUp className="size-5 text-neutral-500" /> : <ChevronDown className="size-5 text-neutral-500" />}
          </button>
          {showSlotGrid && <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">{slots.map((slot) => {
            const count = getActiveCountForSlot(slot);
            const manuallyClosed = isSlotManuallyClosed(slot);
            const capReached = count >= 3;
            const capOverridden = isSlotCapOverridden(slot);
            return <div key={slot} className="flex flex-col gap-3 bg-[#FAF9F6] border border-black/5 rounded-xl p-4"><div className="flex items-center justify-between"><span className="text-neutral-800 font-bold text-sm">{formatTo12Hour(slot)}</span><span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">{manuallyClosed ? "Closed" : capReached && !capOverridden ? "Full" : "Open"}</span></div><div className="text-xs text-neutral-500 font-medium"><span className={capReached ? "text-[#A16207] font-bold" : "text-neutral-800"}>{count}</span><span> / 3 Booked</span></div><div className="flex flex-col gap-1.5 mt-auto"><button onClick={() => handleQuickBook(slot)} className="jc-btn-lift w-full text-[11px] font-semibold rounded-lg px-2 py-1.5 bg-[#F5F0E6] text-neutral-700 border border-black/5">Quick Book</button><button onClick={() => handleToggleSlot(slot)} className="jc-btn-lift w-full text-[10px] font-semibold uppercase tracking-wider rounded-lg px-2 py-1.5 border bg-white text-neutral-600 border-black/10">Toggle</button><button onClick={() => handleRemoveSlot(slot)} className="jc-btn-lift w-full text-[10px] font-semibold uppercase tracking-wider rounded-lg px-2 py-1.5 border border-black/5 text-neutral-500"><Trash2 className="size-3 inline mr-1" />Remove</button></div></div>;
          })}</div>}
        </div>
        <div className="bg-white border border-black/5 rounded-2xl p-6 sm:p-8 mb-10 shadow-sm">
          <h2 className="text-neutral-800 font-bold text-lg flex items-center gap-2 mb-6"><Plus className="size-4 text-[#8A6A2F]" />New Reservation (Phone / Walk-in)</h2>
          <form onSubmit={addReservation} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="block text-xs font-semibold uppercase tracking-[0.2em] mb-1.5">Customer Name</label><Input value={form.customerName} onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))} required /></div>
              <div><label className="block text-xs font-semibold uppercase tracking-[0.2em] mb-1.5">Phone Number</label><Input type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} required /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="block text-xs font-semibold uppercase tracking-[0.2em] mb-1.5">Time Slot</label><select value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} className="w-full h-11 rounded-lg bg-white border border-black/10 text-sm px-3.5"><option value="" disabled>Select a time slot</option>{slots.map((slot) => <option key={slot} value={slot}>{formatTo12Hour(slot)}</option>)}</select></div>
              <div><label className="block text-xs font-semibold uppercase tracking-[0.2em] mb-1.5">Party Size</label><Input type="number" min="1" value={form.partySize} onChange={(e) => setForm((f) => ({ ...f, partySize: e.target.value }))} required /></div>
            </div>
            <button type="submit" className="jc-btn-lift bg-[#8A6A2F] text-white font-semibold text-sm rounded-lg px-6 h-11 inline-flex items-center gap-2"><Plus className="size-4" />Add Reservation</button>
          </form>
        </div>
        <div>
          <h2 className="text-neutral-800 font-bold text-lg flex items-center gap-2 mb-5"><ClipboardList className="size-4 text-[#8A6A2F]" />All Reservations &amp; Orders {reservations.length > 0 && <span className="text-neutral-500 text-sm font-normal ml-1">({reservations.length})</span>}</h2>
          {reservations.length === 0 ? <div className="bg-white border border-black/5 rounded-2xl p-16 text-center shadow-sm"><p className="text-neutral-500 font-medium">No reservations yet.</p></div> : <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm"><div className="grid grid-cols-[1.2fr_1fr_1fr_1fr_auto] gap-3 border-b border-black/5 bg-neutral-50 px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500"><div>Name</div><div>Phone</div><div>Email</div><div>Selected Slot</div><div className="text-right">Actions</div></div><div className="divide-y divide-black/5">{reservations.map((res) => {
            const isNew = pulseRef.current.has(res.id);
            const isRemoving = removingIds.has(res.id);
            const isConfirmed = res.status === "confirmed";
            const isArrived = res.status === "arrived";
            const isFinished = res.status === "finished";
            const isCanceled = res.status === "canceled";
            const rowClass = isCanceled ? "bg-[#FEE2E2]" : isFinished ? "bg-[#DCFCE7]" : isArrived ? "bg-[#F4FBF6]" : "";
            return <div key={res.id} className={`grid grid-cols-[1.2fr_1fr_1fr_1fr_auto] gap-3 px-4 py-4 items-center ${rowClass} ${isNew && !isRemoving ? "jc-card-enter" : ""} ${isRemoving ? "jc-card-exit" : ""}`}><div className="min-w-0"><div className="font-semibold text-neutral-800 truncate">{res.customerName}</div><div className="text-xs text-neutral-500 truncate">{res.type === "order" ? "Order" : "Reservation"}</div></div><div className="text-sm text-neutral-600 truncate">{res.phone}</div><div className="text-sm text-neutral-600 truncate">—</div><div><span className="inline-flex items-center rounded-full bg-[#F5F0E6] px-3 py-1 text-xs font-semibold text-neutral-700">{formatTo12Hour(res.time)}</span></div><div className="flex justify-end gap-2 flex-wrap">{!isFinished && !isCanceled && res.status === "pending" && <button onClick={() => confirmReservation(res.id)} className="jc-btn-lift inline-flex items-center rounded-full bg-[#E8F5E9] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#166534]">Confirm</button>}{!isFinished && !isCanceled && (isConfirmed || isArrived) && <button onClick={() => markArrived(res.id)} className="jc-btn-lift inline-flex items-center rounded-full bg-[#DBEAFE] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1D4ED8]">Mark Arrived</button>}{!isFinished && !isCanceled && isArrived && <button onClick={() => markFinished(res.id)} className="jc-btn-lift inline-flex items-center rounded-full bg-[#DCFCE7] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#166534]">Mark Finished</button>}{!isFinished && !isCanceled && <button onClick={() => handleCancelRequest(res)} className="jc-btn-lift inline-flex items-center rounded-full bg-[#FEE2E2] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B91C1C]">Cancel</button>}<button onClick={() => { setRemovingIds((p) => new Set(p).add(res.id)); setReservations((prev) => { const next = prev.filter((r) => r.id !== res.id); saveReservations(next); return next; }); }} className="text-neutral-400 hover:text-neutral-800"><X className="size-4" /></button></div></div>;
          })}</div></div>}
        </div>
      </main>
    </div>
  );
}
