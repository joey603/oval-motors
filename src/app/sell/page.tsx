import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { SellForm } from "@/components/sell/SellForm";

export const metadata: Metadata = {
  title: "מכירת רכב",
};

export default function SellPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5 pb-24 md:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-xs tracking-[0.3em] text-champagne uppercase">
              מכירת רכב
            </p>
            <h1 className="font-display text-5xl tracking-wide text-foreground md:text-6xl">
              רוצים למכור?
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-muted">
              שלחו לנו פרטים בסיסיים. נחזור אליכם לשיחה, נעריך יחד את הרכב —
              ואם זה מתאים, נוכל להוסיף אותו למלאי של OVAL MOTORS.
            </p>
            <ol className="mt-10 space-y-4 text-sm text-silver">
              <li className="flex gap-3">
                <span className="text-champagne">01</span>
                מילוי קצר / הודעת וואטסאפ
              </li>
              <li className="flex gap-3">
                <span className="text-champagne">02</span>
                שיחה והערכה
              </li>
              <li className="flex gap-3">
                <span className="text-champagne">03</span>
                פרסום במלאי לאחר תיאום
              </li>
            </ol>
          </div>
          <SellForm />
        </div>
      </div>
    </PageShell>
  );
}
