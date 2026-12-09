import type { Metadata } from "next";
import { OvalLogo } from "@/components/brand/OvalLogo";
import { PageShell } from "@/components/layout/PageShell";
import { site, whatsappUrl } from "@/data/site";

export const metadata: Metadata = {
  title: "צור קשר",
};

export default function ContactPage() {
  const mapsQuery = encodeURIComponent(`${site.address} ${site.city}`);

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5 pb-24 md:px-8">
        <p className="mb-3 text-xs tracking-[0.3em] text-champagne uppercase">
          צור קשר
        </p>
        <h1 className="font-display mb-12 text-5xl tracking-wide text-foreground md:text-6xl">
          בואו נדבר
        </h1>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-6 rounded-3xl border border-border bg-card/70 p-8 md:p-10">
            <div>
              <h2 className="text-sm text-muted">איש קשר</h2>
              <p className="mt-2 text-2xl font-medium text-foreground">
                {site.contactName}
              </p>
            </div>
            <div>
              <h2 className="text-sm text-muted">טלפון</h2>
              <a
                href={`tel:${site.phone}`}
                className="mt-2 block text-xl text-champagne hover:underline"
                dir="ltr"
              >
                {site.phoneDisplay}
              </a>
            </div>
            <div>
              <h2 className="text-sm text-muted">כתובת</h2>
              <p className="mt-2 text-xl text-silver">
                {site.address}, {site.city}
              </p>
            </div>
            <div>
              <h2 className="mb-3 text-sm text-muted">שעות פעילות</h2>
              <ul className="space-y-2">
                {site.hours.map((h) => (
                  <li key={h.day} className="flex justify-between gap-4 text-silver">
                    <span>{h.day}</span>
                    <span className="text-muted">{h.time}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-3 pt-4">
              <a
                href={whatsappUrl("שלום, אשמח ליצור קשר")}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-champagne px-6 py-3 text-sm font-medium text-black"
              >
                WhatsApp
              </a>
              <a
                href={`https://waze.com/ul?q=${mapsQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border px-6 py-3 text-sm text-silver"
              >
                Waze
              </a>
              <a
                href={site.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border px-6 py-3 text-sm text-silver"
              >
                Facebook
              </a>
            </div>
          </div>

          <div className="relative min-h-[360px] overflow-hidden rounded-3xl border border-border bg-card">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(212,175,122,0.18),transparent_50%)]" />
            <div className="relative flex h-full min-h-[360px] flex-col items-center justify-center p-8 text-center">
              <OvalLogo size="lg" showTagline />
              <p className="mt-8 max-w-sm text-sm leading-7 text-muted">
                מוזמנים להגיע לאגוז 25 באשדוד — או לכתוב קודם בוואטסאפ ונקבע פגישה.
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
