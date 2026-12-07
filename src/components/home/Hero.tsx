import Image from "next/image";
import Link from "next/link";
import { OvalLogo } from "@/components/brand/OvalLogo";
import { site } from "@/data/site";
import { asset } from "@/lib/asset";

export function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden">
      <Image
        src={asset("/hero/hero-showroom-v2.jpg")}
        alt={site.brandFull}
        fill
        priority
        className="object-cover object-[58%_38%] md:object-[50%_40%]"
        sizes="100vw"
      />
      <div className="hero-gradient hero-gradient-neon absolute inset-0" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-24 pt-40 md:px-8 md:pb-32">
        <p className="mb-6 text-xs tracking-[0.35em] text-champagne uppercase section-fade">
          {site.city} · רכבי יוקרה נבחרים
        </p>
        <div className="section-fade">
          <OvalLogo size="lg" className="!text-start" />
        </div>
        <p className="mt-6 max-w-xl text-lg text-silver md:text-2xl section-fade">
          {site.tagline}
        </p>
        <p className="mt-4 max-w-xl text-base leading-8 text-muted section-fade">
          חוויית רכישה אישית, מלאי מובחר וליווי צמוד — מרגע הפנייה ועד מסירת המפתח.
        </p>
        <div className="mt-10 flex flex-wrap gap-4 section-fade">
          <Link
            href="/stock"
            className="rounded-full bg-champagne px-7 py-3.5 text-sm font-medium text-black transition hover:bg-[#e0c08c]"
          >
            לצפייה במלאי
          </Link>
          <Link
            href="/sell"
            className="rounded-full border border-silver/30 px-7 py-3.5 text-sm text-silver transition hover:border-[#6ea8ff]/50 hover:text-[#9ec2ff]"
          >
            רוצים למכור רכב?
          </Link>
        </div>
      </div>
    </section>
  );
}
