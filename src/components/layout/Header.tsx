"use client";

import { useEffect, useState } from "react";
import { OvalLogo } from "@/components/brand/OvalLogo";
import { navLinks, site, whatsappUrl } from "@/data/site";
import { withBase } from "@/lib/asset";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || open ? "glass py-3" : "bg-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 md:px-8">
        <a
          href={withBase("/")}
          onClick={() => setOpen(false)}
          aria-label={site.brandFull}
          className="inline-flex shrink-0"
        >
          <OvalLogo size="sm" />
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-silver/90 transition hover:text-champagne"
            >
              {link.label}
            </a>
          ))}
          <a
            href={whatsappUrl("שלום, אשמח לפרטים נוספים לגבי רכב")}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-champagne/40 bg-champagne/10 px-4 py-2 text-sm text-champagne transition hover:bg-champagne/20"
          >
            WhatsApp
          </a>
        </nav>

        <button
          type="button"
          aria-label={open ? "סגור תפריט" : "פתח תפריט"}
          className="flex h-10 w-10 items-center justify-center rounded border border-border text-silver md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="text-lg">{open ? "✕" : "☰"}</span>
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-background/95 px-5 py-6 md:hidden">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-lg text-silver"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <a
              href={whatsappUrl("שלום, אשמח לפרטים נוספים לגבי רכב")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 rounded-full border border-champagne/40 px-4 py-3 text-center text-champagne"
            >
              WhatsApp
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
