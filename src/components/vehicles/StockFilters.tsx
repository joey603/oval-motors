"use client";

import { useMemo, useState } from "react";
import { vehicles } from "@/data/vehicles";
import { VehicleCard } from "./VehicleCard";

export function StockFilters() {
  const brands = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.brand))).sort(),
    [],
  );
  const [brand, setBrand] = useState("all");
  const [maxPrice, setMaxPrice] = useState("all");
  const [minYear, setMinYear] = useState("all");

  const filtered = vehicles.filter((v) => {
    if (brand !== "all" && v.brand !== brand) return false;
    if (maxPrice !== "all" && v.price > Number(maxPrice)) return false;
    if (minYear !== "all" && v.year < Number(minYear)) return false;
    return true;
  });

  return (
    <div>
      <div className="mb-10 grid gap-4 rounded-2xl border border-border bg-card/60 p-5 md:grid-cols-3">
        <label className="space-y-2 text-sm">
          <span className="text-muted">יצרן</span>
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-3 text-silver outline-none focus:border-champagne/50"
          >
            <option value="all">הכל</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2 text-sm">
          <span className="text-muted">מחיר עד</span>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-3 text-silver outline-none focus:border-champagne/50"
          >
            <option value="all">הכל</option>
            <option value="500000">עד 500,000 ₪</option>
            <option value="800000">עד 800,000 ₪</option>
            <option value="1200000">עד 1,200,000 ₪</option>
          </select>
        </label>
        <label className="space-y-2 text-sm">
          <span className="text-muted">משנת</span>
          <select
            value={minYear}
            onChange={(e) => setMinYear(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-3 text-silver outline-none focus:border-champagne/50"
          >
            <option value="all">הכל</option>
            <option value="2022">2022+</option>
            <option value="2023">2023+</option>
            <option value="2024">2024+</option>
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className="py-20 text-center text-muted">לא נמצאו רכבים לפי הסינון.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2 lg:gap-8">
          {filtered.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      )}
    </div>
  );
}
