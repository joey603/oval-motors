import Link from "next/link";
import { site, whatsappUrl } from "@/data/site";

export function FinalCta() {
  return (
    <section className="relative overflow-hidden border-t border-border">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,122,0.12),transparent_55%)]" />
      <div className="relative mx-auto max-w-4xl px-5 py-24 text-center md:py-32">
        <p className="mb-4 text-xs tracking-[0.3em] text-champagne uppercase">
          מוכנים להתחיל?
        </p>
        <h2 className="font-display text-4xl tracking-wide md:text-6xl">
          בואו נמצא את הרכב הנכון
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-muted">
          שיחה קצרה בוואטסאפ, ביקור באשדוד, או הצצה במלאי — אנחנו זמינים עבורכם.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <a
            href={whatsappUrl("שלום, אשמח לתאם שיחה / ביקור")}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-champagne px-7 py-3.5 text-sm font-medium text-black hover:bg-[#e0c08c]"
          >
            {site.contactName} · {site.phoneDisplay}
          </a>
          <Link
            href="/contact"
            className="rounded-full border border-silver/30 px-7 py-3.5 text-sm text-silver hover:border-champagne/50 hover:text-champagne"
          >
            פרטי יצירת קשר
          </Link>
        </div>
      </div>
    </section>
  );
}
