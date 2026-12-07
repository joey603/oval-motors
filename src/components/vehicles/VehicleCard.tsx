import Image from "next/image";
import Link from "next/link";
import { formatKm, formatPrice } from "@/data/vehicles";
import { asset } from "@/lib/asset";
import type { Vehicle } from "@/lib/types";

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  return (
    <Link
      href={`/stock/${vehicle.id}`}
      className="card-glow group overflow-hidden rounded-2xl border border-border bg-card transition duration-500"
    >
      <div className="relative aspect-[16/10] overflow-hidden sm:aspect-[16/9]">
        <Image
          src={asset(vehicle.images[0])}
          alt={`${vehicle.brand} ${vehicle.model}`}
          fill
          className="object-cover transition duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute bottom-3 right-3 rounded-full bg-black/55 px-3 py-1 text-xs text-white backdrop-blur">
          {vehicle.year}
        </div>
      </div>
      <div className="space-y-2 p-5 md:p-7">
        <h3 className="font-display text-2xl tracking-wide text-foreground md:text-3xl">
          {vehicle.brand}{" "}
          <span className="text-silver">{vehicle.model}</span>
        </h3>
        <p className="text-sm text-muted md:text-base">
          {formatKm(vehicle.km)} · {vehicle.fuel} · {vehicle.transmission}
        </p>
        <p className="pt-1 text-lg text-champagne md:text-xl">{formatPrice(vehicle.price)}</p>
      </div>
    </Link>
  );
}
