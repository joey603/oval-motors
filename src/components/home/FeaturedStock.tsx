import Link from "next/link";
import { getFeaturedVehicles } from "@/data/vehicles";
import { VehicleCard } from "@/components/vehicles/VehicleCard";

export function FeaturedStock() {
  const featured = getFeaturedVehicles(4);

  return (
    <section className="relative snap-start overflow-hidden border-t border-border bg-[#0a0a0a]">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background: `
            radial-gradient(ellipse 55% 45% at 8% 35%, rgba(55, 110, 255, 0.11), transparent 62%),
            radial-gradient(ellipse 50% 42% at 92% 55%, rgba(220, 40, 70, 0.1), transparent 60%),
            radial-gradient(ellipse 40% 30% at 50% 0%, rgba(184, 146, 90, 0.05), transparent 55%),
            radial-gradient(ellipse 35% 28% at 70% 100%, rgba(40, 90, 220, 0.06), transparent 50%),
            radial-gradient(ellipse 30% 25% at 25% 95%, rgba(200, 35, 60, 0.05), transparent 50%)
          `,
        }}
      />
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
