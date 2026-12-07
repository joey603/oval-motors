import { site } from "@/data/site";

type Props = {
  className?: string;
  compact?: boolean;
};

export function ContactPerson({ className = "", compact = false }: Props) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-champagne/60 text-champagne"
        aria-hidden
      >
        ☎
      </span>
      <div className={compact ? "leading-tight" : "leading-snug"}>
        <div className="font-semibold text-foreground">{site.contactName}</div>
        <a
          href={`tel:${site.phone}`}
          className="text-champagne hover:underline"
          dir="ltr"
        >
          {site.phoneDisplay}
        </a>
      </div>
    </div>
  );
}
