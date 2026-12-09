import Link from "next/link";
import { site } from "@/data/site";

export function AboutTeaser() {
  return (
    <section className="section-stock relative overflow-hidden">
      <div className="section-stock-glow pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-24 md:grid-cols-2 md:px-8 md:py-32">
        <div>
          <p className="mb-3 text-xs tracking-[0.3em] text-champagne uppercase">מי אנחנו</p>
          <h2 className="font-display text-4xl tracking-wide text-foreground md:text-5xl">
            לא עוד מגרש.
            <br />
            <span className="text-silver">חוויה מדויקת.</span>
          </h2>
        </div>
        <div className="space-y-6 text-base leading-8 text-muted">
          <p>
            ב־{site.brandFull} אנחנו בוחרים רכבים כמו שבוחרים חליפה: התאמה אישית, נוכחות,
            ושקט נפשי. כל רכב במלאי עובר סינון קפדני לפני שהוא מגיע אליכם.
          </p>
          <p>
            בין אם אתם מחפשים את הרכב הבא או רוצים למכור את הנוכחי — אנחנו כאן לשיחה
            ישירה, שקופה ומכובדת.
          </p>
          <Link
            href="/about"
            className="inline-flex items-center gap-2 text-sm font-medium text-champagne hover:underline"
          >
            הסיפור המלא ←
          </Link>
        </div>
      </div>
    </section>
  );
}
