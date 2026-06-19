import { useState, useEffect, useRef } from "react";
import { CalendarDays, ShoppingBag } from "lucide-react";

interface HeroProps {
  onBookTable?: () => void;
}

const TAGLINES = [
  "Fresh breakfasts, paninis, and plates served daily.",
  "A bright morning café for brunch, lunch, and dinner.",
  "Premium comfort food made for relaxed, modern dining.",
];

export default function Hero({ onBookTable }: HeroProps) {
  const [typedText, setTypedText] = useState("");
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const cursorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const current = TAGLINES[taglineIndex];
    let timeout: ReturnType<typeof setTimeout>;

    if (!isDeleting && typedText === current) {
      timeout = setTimeout(() => setIsDeleting(true), 2500);
    } else if (isDeleting && typedText === "") {
      setIsDeleting(false);
      setTaglineIndex((prev) => (prev + 1) % TAGLINES.length);
    } else {
      const speed = isDeleting
        ? 35 + Math.random() * 20
        : 65 + Math.random() * 50;
      timeout = setTimeout(() => {
        setTypedText(
          isDeleting
            ? current.slice(0, typedText.length - 1)
            : current.slice(0, typedText.length + 1)
        );
      }, speed);
    }

    return () => clearTimeout(timeout);
  }, [typedText, isDeleting, taglineIndex]);

  return (
    <section
      id="home"
      className="relative min-h-[95vh] flex items-center bg-[#FAF9F6] overflow-hidden"
    >
      <div
        className="absolute inset-0 bg-cover bg-center opacity-35"
        style={{ backgroundImage: "url(https://images.unsplash.com/photo-1533089860892-a7c6f0a88666)" }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#FAF9F6]/95 via-[#FAF9F6]/78 to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-28 sm:py-32">
        <div className="max-w-2xl">
          <span className="inline-block text-sm font-semibold tracking-[0.2em] text-[#8A6A2F] uppercase mb-6">
            Anaheim, CA
          </span>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-neutral-800 leading-[1.05] tracking-tight font-serif">
            THE BRUNCH
            <br />
            CAFÉ
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-neutral-700 font-medium min-h-[2rem]">
            <span>{typedText}</span>
            <span ref={cursorRef} className="jc-typewriter-cursor text-[#8A6A2F]" />
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <button
              onClick={onBookTable}
              className="jc-btn-lift bg-[#8A6A2F] hover:bg-[#755823] text-white font-semibold text-sm tracking-wide rounded-lg px-10 py-5 cursor-pointer"
            >
              BOOK A TABLE
            </button>
            <a
              href="#menu"
              className="jc-btn-lift inline-flex items-center justify-center border border-neutral-800/15 text-neutral-800 hover:bg-black/[0.04] font-semibold text-sm tracking-wide rounded-lg px-10 py-5 transition-colors"
            >
              VIEW MENU
            </a>
          </div>

          <div className="mt-20 flex flex-wrap gap-10 text-neutral-600">
            <div className="flex items-center gap-3">
              <CalendarDays className="size-5 text-[#8A6A2F]" />
              <span className="text-sm font-medium tracking-wide">Dine-in</span>
            </div>
            <div className="flex items-center gap-3">
              <ShoppingBag className="size-5 text-[#8A6A2F]" />
              <span className="text-sm font-medium tracking-wide">Takeout</span>
            </div>
            <div className="flex items-center gap-3">
              <svg className="size-5 text-[#8A6A2F]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1" />
                <path d="M12 17V7m-4 5h8" />
                <circle cx="7" cy="20" r="1.5" />
                <circle cx="17" cy="20" r="1.5" />
              </svg>
              <span className="text-sm font-medium tracking-wide">Delivery</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}