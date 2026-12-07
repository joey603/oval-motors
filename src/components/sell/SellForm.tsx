"use client";

import { useState } from "react";
import { whatsappUrl } from "@/data/site";

export function SellForm() {
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [km, setKm] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const message = [
      "שלום, אני מעוניין/ת למכור רכב דרך OVAL MOTORS:",
      `יצרן: ${brand}`,
      `דגם: ${model}`,
      `שנה: ${year}`,
      `ק״מ: ${km}`,
      `טלפון: ${phone}`,
      notes ? `הערות: ${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
  }

  const field =
    "w-full rounded-xl border border-border bg-background px-4 py-3 text-silver outline-none transition focus:border-champagne/50";

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border border-border bg-card/70 p-6 md:p-8">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="text-muted">יצרן</span>
          <input required value={brand} onChange={(e) => setBrand(e.target.value)} className={field} placeholder="BMW" />
        </label>
        <label className="space-y-2 text-sm">
          <span className="text-muted">דגם</span>
          <input required value={model} onChange={(e) => setModel(e.target.value)} className={field} placeholder="X5" />
        </label>
        <label className="space-y-2 text-sm">
          <span className="text-muted">שנה</span>
          <input required value={year} onChange={(e) => setYear(e.target.value)} className={field} placeholder="2020" />
        </label>
        <label className="space-y-2 text-sm">
          <span className="text-muted">קילומטראז׳</span>
          <input required value={km} onChange={(e) => setKm(e.target.value)} className={field} placeholder="80000" />
        </label>
      </div>
      <label className="block space-y-2 text-sm">
        <span className="text-muted">טלפון לחזרה</span>
        <input required value={phone} onChange={(e) => setPhone(e.target.value)} className={field} placeholder="05X-XXXXXXX" dir="ltr" />
      </label>
      <label className="block space-y-2 text-sm">
        <span className="text-muted">הערות</span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={`${field} min-h-28 resize-y`}
          placeholder="מצב הרכב, טיפולים, תוספות..."
        />
      </label>
      <button
        type="submit"
        className="w-full rounded-full bg-champagne py-3.5 text-sm font-medium text-black transition hover:bg-[#e0c08c]"
      >
        שליחה בוואטסאפ
      </button>
    </form>
  );
}
