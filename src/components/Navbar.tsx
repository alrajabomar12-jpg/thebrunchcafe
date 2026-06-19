import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Menu", href: "#menu" },
  { label: "Location", href: "#location" },
];

interface NavbarProps {
  onEmployeeLogin?: () => void;
  onBookTable?: () => void;
}

export default function Navbar({ onEmployeeLogin, onBookTable }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  const handleNavClick = (href: string) => {
    setOpen(false);
    if (!isHome) return;
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#FAF9F6]/95 backdrop-blur border-b border-black/5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-24 sm:h-28 items-center justify-between">
          <Link to="/" className="flex items-center">
            <span className="font-serif text-2xl sm:text-3xl font-semibold tracking-wide text-neutral-800">
              The Brunch Café
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) =>
              isHome ? (
                <a key={link.label} href={link.href} onClick={(e) => { e.preventDefault(); handleNavClick(link.href); }} className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors">{link.label}</a>
              ) : (
                <Link key={link.label} to={`/${link.href}`} className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors">{link.label}</Link>
              )
            )}
            <button onClick={onBookTable} className="text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors border border-black/10 hover:border-black/20 rounded-md px-4 py-2">Book a Table</button>
            <button onClick={onEmployeeLogin} className="text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors border border-black/10 hover:border-black/20 rounded-md px-4 py-2">Employee Login</button>
          </div>

          <button className="md:hidden text-neutral-800" onClick={() => setOpen(!open)}>{open ? <X className="size-6" /> : <Menu className="size-6" />}</button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-[#FAF9F6] border-t border-black/5 px-4 pb-4 pt-2 space-y-3">
          <div className="flex justify-center py-2 mb-1"><span className="font-serif text-2xl font-semibold tracking-wide text-neutral-800">The Brunch Café</span></div>
          {navLinks.map((link) =>
            isHome ? (
              <a key={link.label} href={link.href} onClick={(e) => { e.preventDefault(); handleNavClick(link.href); }} className="block text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors py-1">{link.label}</a>
            ) : (
              <Link key={link.label} to={`/${link.href}`} onClick={() => setOpen(false)} className="block text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors py-1">{link.label}</Link>
            )
          )}
          <button onClick={() => { setOpen(false); onBookTable?.(); }} className="block w-full text-center text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors border border-black/10 hover:border-black/20 rounded-md px-4 py-2 mt-2">Book a Table</button>
          <button onClick={() => { setOpen(false); onEmployeeLogin?.(); }} className="block w-full text-center text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors border border-black/10 hover:border-black/20 rounded-md px-4 py-2 mt-2">Employee Login</button>
        </div>
      )}
    </nav>
  );
}