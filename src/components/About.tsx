import { Soup, Leaf, Users, Clock, MapPin, Phone } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const highlights = [
  { icon: Soup, title: "FRESH KITCHEN", desc: "Bright breakfast, brunch, and lunch plates made daily." },
  { icon: Leaf, title: "PREMIUM INGREDIENTS", desc: "Quality ingredients with a clean, elevated presentation." },
  { icon: Users, title: "RELAXED GATHERINGS", desc: "A welcoming café space for friends, families, and meetings." },
  { icon: Clock, title: "MORNING TO AFTERNOON", desc: "Serving thoughtful favorites from early morning through lunch." },
];

export default function About() {
  const sectionRef = useScrollReveal(0.1);

  return (
    <section id="about" ref={sectionRef} className="jc-reveal bg-white py-28 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <span className="text-sm font-semibold tracking-[0.2em] text-[#8A6A2F] uppercase">Welcome to The Brunch Café</span>
            <h2 className="mt-4 text-4xl sm:text-5xl font-black text-neutral-800 leading-[1.08] tracking-tight font-serif">BRIGHT BRUNCH.<br />PREMIUM COMFORT.<br />EVERY DAY.</h2>
            <p className="mt-6 text-lg text-neutral-600 leading-relaxed max-w-md">From fresh omelettes and paninis to lunch melts and dinner plates, we serve a polished all-day café menu designed for easy mornings and relaxed afternoons.</p>
            <a href="#menu"><button className="jc-btn-lift mt-10 inline-flex items-center gap-2 border border-neutral-800/15 text-neutral-800 hover:bg-black/[0.04] font-semibold text-sm tracking-wide rounded-lg px-8 py-4 transition-colors cursor-pointer">EXPLORE OUR MENU</button></a>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {highlights.map((item) => (
              <div key={item.title} className="group flex flex-col items-start gap-4 p-7 bg-[#FAF9F6] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.04] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:ring-[#8A6A2F]/10 transition-all duration-300">
                <div className="flex items-center justify-center size-11 rounded-xl bg-[#F5F0E6]"><item.icon className="size-5 text-[#8A6A2F]" /></div>
                <div>
                  <h3 className="text-xs font-bold text-neutral-800 tracking-wider">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-neutral-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}