import type { Metadata } from "next";
import Link from "next/link";
import { OvalLogo } from "@/components/brand/OvalLogo";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "אודות",
};

const steps = [
  {
    title: "שיחה ראשונה",
    text: "מבינים יחד מה אתם מחפשים — או מה תרצו למכור — בלי לחץ ובלי סיבובים.",
  },
  {
    title: "הערכה ובחירה",
    text: "אנחנו בודקים את הרכב / המלאי, מסבירים את המצב, ומציעים מסלול ברור.",
  },
  {
    title: "כניסה למלאי / מסירה",
    text: "רכבים שנרכשים מאנשים פרטיים יכולים להצטרף למלאי אחרי תיאום. רכישה מסתיימת בליווי מלא.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="pt-28">
        <div className="mx-auto max-w-7xl px-5 pb-16 md:px-8 md:pb-24">
          <p className="mb-3 text-xs tracking-[0.3em] text-champagne uppercase">אודות</p>
          <OvalLogo size="lg" showTagline className="!text-start" />
          <p className="mt-8 max-w-2xl text-lg leading-9 text-muted">
            {site.legalName} פועלת מאשדוד עם דגש על רכבי יוקרה נבחרים וחוויית שירות
            אישית. אנחנו לא מציפים אתכם במלאי אינסופי — אנחנו מציגים רכבים שבאמת
            היינו ממליצים לחברים.
          </p>
        </div>
      </section>

      <section className="section-light">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8">
          <h2 className="font-display mb-12 text-4xl tracking-wide text-foreground">
            איך זה עובד
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <article
                key={step.title}
                className="rounded-2xl border border-border bg-card p-8 shadow-sm"
              >
                <div className="mb-5 font-display text-3xl text-champagne/80">
                  0{i + 1}
                </div>
                <h3 className="mb-3 text-xl text-foreground">{step.title}</h3>
                <p className="text-sm leading-7 text-muted">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
        <div className="rounded-3xl border border-border bg-gradient-to-l from-champagne/10 to-transparent p-10 md:p-14">
          <h2 className="font-display text-3xl md:text-4xl">רוצים להצטרף למלאי?</h2>
          <p className="mt-4 max-w-xl text-muted">
            אם יש לכם רכב איכותי למכירה — פנו אלינו. אחרי שיחה והערכה נוכל לפרסם
            אותו באתר שלנו ולחבר אתכם לקונים מתאימים.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/sell"
              className="rounded-full bg-champagne px-6 py-3 text-sm font-medium text-black"
            >
              מכירת רכב
            </Link>
            <Link
              href="/stock"
              className="rounded-full border border-silver/30 px-6 py-3 text-sm text-silver"
            >
              למלאי
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
