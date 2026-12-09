import Link from "next/link";
import { getFeaturedVehicles } from "@/data/vehicles";
import { VehicleCard } from "@/components/vehicles/VehicleCard";

export function FeaturedStock() {
  const featured = getFeaturedVehicles(4);

  return (
    <section className="section-stock relative snap-start overflow-hidden border-t border-border">
      <div className="section-stock-glow pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-xs tracking-[0.3em] text-champagne uppercase">
              המלאי הנבחר
            </p>
            <h2 className="font-display text-4xl tracking-wide text-foreground md:text-5xl">
              רכבים שמחכים לפגישה
            </h2>
          </div>
          <Link
            href="/stock"
            className="text-sm font-medium text-champagne transition hover:text-[#e0c08c] hover:underline"
          >
            לכל המלאי ←
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2 lg:gap-8">
          {featured.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      </div>
    </section>
  );
}
