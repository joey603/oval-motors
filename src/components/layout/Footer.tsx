import Link from "next/link";
import { OvalLogo } from "@/components/brand/OvalLogo";
import { navLinks, site } from "@/data/site";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8">
        <div>
          <OvalLogo size="md" className="!text-start" />
          <p className="mt-4 text-sm text-muted">{site.tagline}</p>
          <p className="mt-2 text-sm text-muted">{site.legalName}</p>
        </div>

        <div>
          <h3 className="mb-4 text-xs tracking-[0.2em] text-champagne uppercase">
            ניווט
          </h3>
          <ul className="space-y-2">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-silver/80 hover:text-champagne">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs tracking-[0.2em] text-champagne uppercase">
            יצירת קשר
          </h3>
          <p className="text-sm font-medium text-foreground">{site.contactName}</p>
          <p className="mt-1 text-sm text-silver">
            {site.address}, {site.city}
          </p>
          <a
            href={`tel:${site.phone}`}
            className="mt-2 block text-sm text-silver hover:text-champagne"
            dir="ltr"
          >
            {site.phoneDisplay}
          </a>
          <a
            href={site.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block text-sm text-muted hover:text-champagne"
          >
            Facebook
          </a>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted">
        © 2026 {site.brandFull}. כל הזכויות שמורות.
      </div>
    </footer>
  );
}
