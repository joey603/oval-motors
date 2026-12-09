import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { whatsappUrl } from "@/data/site";
import { formatKm, formatPrice, getVehicle, vehicles } from "@/data/vehicles";
import { asset } from "@/lib/asset";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateStaticParams() {
  return vehicles.map((v) => ({ id: v.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const vehicle = getVehicle(id);
  if (!vehicle) return { title: "רכב" };
  return {
    title: `${vehicle.brand} ${vehicle.model}`,
  };
}

export default async function VehiclePage({ params }: Props) {
  const { id } = await params;
  const vehicle = getVehicle(id);
  if (!vehicle) notFound();

  const message = `שלום, אני מעוניין/ת ב-${vehicle.brand} ${vehicle.model} ${vehicle.year}`;

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5 pb-24 md:px-8">
        <Link href="/stock" className="mb-8 inline-block text-sm text-muted hover:text-champagne">
          ← חזרה למלאי
        </Link>

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-border">
              <Image
                src={asset(vehicle.images[0])}
                alt={`${vehicle.brand} ${vehicle.model}`}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            {vehicle.images[1] && (
              <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-border">
                <Image
                  src={asset(vehicle.images[1])}
                  alt={`${vehicle.brand} ${vehicle.model} detail`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            )}
          </div>

          <div>
            <p className="text-xs tracking-[0.3em] text-champagne uppercase">
              {vehicle.year} · {vehicle.color}
            </p>
            <h1 className="font-display mt-3 text-5xl tracking-wide md:text-6xl">
              {vehicle.brand}
              <span className="mt-2 block text-3xl text-silver md:text-4xl">
                {vehicle.model}
              </span>
            </h1>
            <p className="mt-6 text-3xl text-champagne">{formatPrice(vehicle.price)}</p>
            <p className="mt-6 leading-8 text-muted">{vehicle.description}</p>

            <dl className="mt-10 grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card/60 p-6 text-sm">
              <div>
                <dt className="text-muted">קילומטראז׳</dt>
                <dd className="mt-1 text-silver">{formatKm(vehicle.km)}</dd>
              </div>
              <div>
                <dt className="text-muted">דלק</dt>
                <dd className="mt-1 text-silver">{vehicle.fuel}</dd>
              </div>
              <div>
                <dt className="text-muted">גיר</dt>
                <dd className="mt-1 text-silver">{vehicle.transmission}</dd>
              </div>
              <div>
                <dt className="text-muted">צבע</dt>
                <dd className="mt-1 text-silver">{vehicle.color}</dd>
              </div>
            </dl>

            <a
              href={whatsappUrl(message)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-champagne py-4 text-sm font-medium text-black transition hover:bg-[#e0c08c] md:w-auto md:px-10"
            >
              אני מעוניין · WhatsApp
            </a>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
