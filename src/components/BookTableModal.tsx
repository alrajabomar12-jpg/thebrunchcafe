import { useState, useMemo, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CalendarDays, CheckCircle2 } from "lucide-react";
import {
  getAllActiveSlots,
  getActiveCountForSlot,
  isSlotPubliclyAvailable,
  isSlotManuallyClosed,
  tryAddReservation,
  formatTo12Hour,
} from "@/lib/reservations";

interface BookTableModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function BookTableModal({ open, onOpenChange }: BookTableModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ customerName: "", phone: "", time: "", partySize: "" });
  const [error, setError] = useState("");

  const availableSlots = useMemo(() => {
    const slots = getAllActiveSlots();
    return slots.map((slot) => {
      const count = getActiveCountForSlot(slot);
      const available = isSlotPubliclyAvailable(slot);
      const manuallyClosed = isSlotManuallyClosed(slot);
      const display = formatTo12Hour(slot);
      let label = `${display} — ${count}/3 booked`;
      if (manuallyClosed) label = `${display} — Closed by staff`;
      else if (!available) label = `${display} — Fully booked`;
      return { slot, count, available, manuallyClosed, label };
    });
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.customerName.trim() || !form.phone.trim() || !form.time || !form.partySize) return;
    const slotData = availableSlots.find((s) => s.slot === form.time);
    if (!slotData || !slotData.available) {
      setError(slotData?.manuallyClosed ? "Sorry, this time slot has been closed by our staff." : "Sorry, this time slot just filled up. Please pick another.");
      return;
    }
    const result = tryAddReservation({
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      time: form.time,
      partySize: form.partySize,
      type: "reservation",
    });
    if (!result.success) {
      setError(result.error || "Could not complete reservation.");
      return;
    }
    setSubmitted(true);
    setForm({ customerName: "", phone: "", time: "", partySize: "" });
    setError("");
  };

  const handleClose = () => {
    setSubmitted(false);
    setForm({ customerName: "", phone: "", time: "", partySize: "" });
    setError("");
    onOpenChange(false);
  };

  const openSlots = availableSlots.filter((s) => s.available).length;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-[#FAF9F6] border-black/5 text-neutral-800 sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="mx-auto mb-3 size-12 rounded-full bg-[#F5F0E6] flex items-center justify-center"><CalendarDays className="size-6 text-[#8A6A2F]" /></div>
          <DialogTitle className="text-center text-xl font-bold text-neutral-800">Book a Table</DialogTitle>
          <DialogDescription className="text-center text-neutral-500">Reserve your spot. Pick from available 30-minute time slots from 6:00 AM to 2:00 PM.</DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="mt-4 text-center space-y-4">
            <div className="mx-auto size-16 rounded-full bg-[#D1FAE5] flex items-center justify-center"><CheckCircle2 className="size-8 text-[#059669]" /></div>
            <div><p className="text-neutral-800 font-bold text-lg">Reservation Confirmed!</p><p className="text-neutral-500 text-sm mt-1">We've saved your booking. See you soon!</p></div>
            <Button onClick={handleClose} variant="outline" className="border-black/10 text-neutral-800 hover:bg-black/5 font-medium rounded-md">Close</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div><label className="block text-neutral-500 text-xs font-medium uppercase tracking-wider mb-1.5">Your Name</label><Input placeholder="e.g. Jane Kim" value={form.customerName} onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))} className="bg-white border-black/10 text-neutral-800 placeholder:text-neutral-400 focus-visible:ring-[#8A6A2F] h-10" required /></div>
            <div><label className="block text-neutral-500 text-xs font-medium uppercase tracking-wider mb-1.5">Phone Number</label><Input type="tel" placeholder="(714) 555-0199" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="bg-white border-black/10 text-neutral-800 placeholder:text-neutral-400 focus-visible:ring-[#8A6A2F] h-10" required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-neutral-500 text-xs font-medium uppercase tracking-wider mb-1.5">Time Slot</label><select value={form.time} onChange={(e) => { setForm((f) => ({ ...f, time: e.target.value })); setError(""); }} className="w-full h-10 rounded-md bg-white border border-black/10 text-neutral-800 text-sm px-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8A6A2F]" required><option value="" disabled>{openSlots === 0 ? "No slots available" : `Select a slot (${openSlots} available)`}</option>{availableSlots.map(({ slot, available, label }) => (<option key={slot} value={slot} disabled={!available}>{label}</option>))}</select></div>
              <div><label className="block text-neutral-500 text-xs font-medium uppercase tracking-wider mb-1.5">Party Size</label><Input type="number" min="1" placeholder="2" value={form.partySize} onChange={(e) => setForm((f) => ({ ...f, partySize: e.target.value }))} className="bg-white border-black/10 text-neutral-800 placeholder:text-neutral-400 focus-visible:ring-[#8A6A2F] h-10" required /></div>
            </div>
            {error && <p className="text-sm text-[#B45309] font-medium text-center bg-[#B45309]/10 rounded-md px-3 py-2">{error}</p>}
            <Button type="submit" className="w-full bg-[#8A6A2F] hover:bg-[#755823] text-white font-semibold rounded-md h-11">Confirm Reservation</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}