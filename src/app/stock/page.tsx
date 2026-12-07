import type { Metadata } from "next";
import { StockFilters } from "@/components/vehicles/StockFilters";

export const metadata: Metadata = {
  title: "המלאי",
};

export default function StockPage() {
  return (
    <div className="section-light min-h-screen pt-28">
      <div className="mx-auto max-w-7xl px-5 pb-24 md:px-8">
        <p className="mb-3 text-xs tracking-[0.3em] text-champagne uppercase">מלאי</p>
        <h1 className="font-display mb-4 text-5xl tracking-wide text-foreground md:text-6xl">
          הרכבים שלנו
        </h1>
        <p className="mb-12 max-w-2xl text-muted">
          כל רכב מוצג בשקיפות. לחצו לפרטים מלאים ולפנייה מהירה בוואטסאפ.
        </p>
        <StockFilters />
      </div>
    </div>
  );
}
