"use client";

import { useEffect, useRef, useState } from "react";

const NAV_LINKS = [
  { href: "#paket", label: "Paket" },
  { href: "#galeri", label: "Galeri" },
  { href: "#cara-booking", label: "Cara Booking" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F5]/95 backdrop-blur-xs border-b-[1.5px] border-[#18181B]">
      <div className="bg-[#18181B] text-[#FAF7F5] px-4 py-2 text-center text-xs sm:text-[13px] leading-snug">
        <p className="max-w-6xl mx-auto">
          <span className="font-semibold text-[#E5C76B]">
            DEMO · DENGAN IZIN PEMILIK:
          </span>{" "}
          Foto dari Instagram @makeup_by_ayuadelia. Harga &amp; ketersediaan
          jadwal masih contoh.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <a
          href="#top"
          className="flex items-center gap-2.5 min-h-[44px] py-1 shrink-0"
          aria-label="AyuAdelia MakeUp, kembali ke atas"
        >
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#E5C76B] border-[1.5px] border-[#18181B] font-serif font-bold text-base tracking-tight text-[#18181B]"
          >
            AA
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-serif font-semibold text-lg tracking-tight text-[#18181B]">
              AyuAdelia
            </span>
            <span className="text-[11px] font-semibold tracking-[0.14em] text-[#52525B] mt-0.5">
              MAKEUP
            </span>
          </span>
        </a>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#18181B] hover:underline underline-offset-4 decoration-[#D4AF37] decoration-2 py-2"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center">
          <a
            href="#booking"
            className="tactile-btn inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[#E5C76B] text-[#18181B] text-sm font-semibold"
          >
            Booking Sekarang
          </a>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <a
            href="#booking"
            className="tactile-btn inline-flex items-center justify-center min-h-[44px] px-3.5 rounded-full bg-[#E5C76B] text-[#18181B] text-xs font-semibold"
          >
            Booking
          </a>
          <button
            ref={triggerRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="tactile-chip inline-flex items-center justify-center min-h-[44px] px-3.5 rounded-lg bg-white text-xs font-semibold text-[#18181B] hover:bg-[#F3ECE7]"
          >
            {menuOpen ? "Tutup" : "Menu"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Navigasi seluler"
          className="md:hidden border-t-[1.5px] border-[#18181B] bg-[#FAF7F5] px-4 py-4"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] px-3 rounded-lg flex items-center text-sm font-medium text-[#18181B] hover:bg-[#F3ECE7]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#booking"
              onClick={() => setMenuOpen(false)}
              className="tactile-btn mt-2 min-h-[44px] px-4 rounded-full bg-[#E5C76B] text-[#18181B] text-sm font-semibold flex items-center justify-center"
            >
              Booking Jadwal Sekarang
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
