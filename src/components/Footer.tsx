import { Clock, MapPin, Phone } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

export default function Footer() {
  const sectionRef = useScrollReveal(0.1);

  return (
    <footer id="location" ref={sectionRef} className="jc-reveal bg-[#FAF9F6] pt-24 pb-12 border-t border-black/5">
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-3 gap-16">
          <div>
            <div className="mb-5">
              <span className="font-serif text-3xl font-semibold tracking-wide text-neutral-800">The Brunch Café</span>
            </div>
            <p className="text-neutral-500 text-sm leading-relaxed max-w-xs">Fresh breakfasts, paninis, and premium café plates in a bright, inviting setting.</p>
          </div>

          <div>
            <div className="flex items-start gap-4">
              <Clock className="size-5 text-[#8A6A2F] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-neutral-800 font-semibold text-sm tracking-wide">HOURS</h4>
                <p className="text-neutral-500 text-sm mt-1.5 leading-relaxed">Daily reservations from 6:00 AM to 2:00 PM</p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-start gap-4">
              <MapPin className="size-5 text-[#8A6A2F] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-neutral-800 font-semibold text-sm tracking-wide">VISIT US</h4>
                <p className="text-neutral-500 text-sm mt-1.5 leading-relaxed">3100 E Miraloma Ave #110,<br />Anaheim, CA 92806</p>
              </div>
            </div>
            <div className="flex items-start gap-4 mt-6">
              <Phone className="size-5 text-[#8A6A2F] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-neutral-800 font-semibold text-sm tracking-wide">CALL</h4>
                <a href="tel:+17146037622" className="text-neutral-500 text-sm mt-1.5 leading-relaxed block">(714) 603-7622</a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 pt-8 border-t border-black/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-serif text-xl font-semibold tracking-wide text-neutral-800">The Brunch Café</span>
          <p className="text-neutral-500 text-xs">© 2026 The Brunch Café. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}