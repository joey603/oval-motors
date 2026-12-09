"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatKm, formatPrice } from "@/data/vehicles";
import { asset } from "@/lib/asset";
import type { Vehicle } from "@/lib/types";

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setInView(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        // Zoom once when shown, then keep zoomed
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: [0, 0.35, 0.6, 1], rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Link
      ref={cardRef}
      href={`/stock/${vehicle.id}`}
      className="card-glow overflow-hidden rounded-2xl border border-border bg-card transition duration-500"
    >
      <div className="relative aspect-[16/10] overflow-hidden sm:aspect-[16/9]">
        <Image
          src={asset(vehicle.images[0])}
          alt={`${vehicle.brand} ${vehicle.model}`}
          fill
          className="object-cover transition-transform duration-1000 ease-out will-change-transform"
          style={{ transform: inView ? "scale(1.08)" : "scale(1)" }}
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
