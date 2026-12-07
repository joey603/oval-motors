import { site } from "@/data/site";

type Props = {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
};

export function OvalLogo({ size = "md", showTagline = false, className = "" }: Props) {
  const title =
    size === "lg"
      ? "text-5xl md:text-7xl"
      : size === "sm"
        ? "text-xl md:text-2xl"
        : "text-2xl md:text-3xl";
  const sub =
    size === "lg"
      ? "text-sm md:text-base tracking-[0.55em]"
      : size === "sm"
        ? "text-[9px] tracking-[0.35em]"
        : "text-[10px] tracking-[0.4em]";

  const alignStart = className.includes("text-start");

  return (
    <div className={`${alignStart ? "text-start" : "text-center"} ${className}`}>
      {/* LTR block so OVAL sits centered above MOTORS (site is RTL) */}
      <div
        dir="ltr"
        className={`inline-flex flex-col ${alignStart ? "items-center" : "items-center"}`}
      >
        <div className={`font-display leading-none text-champagne ${title}`}>
          {site.brand}
        </div>
        <div className={`mt-1 flex items-center gap-1.5 ${size === "sm" ? "gap-1" : "gap-2"}`}>
          {size !== "sm" && <span className="h-px w-6 bg-champagne/70 md:w-10" aria-hidden />}
          <span
            className={`font-display text-champagne ${sub}`}
            style={{ paddingInlineEnd: "0.35em" }} /* compensate tracking on last letter */
          >
            {site.brandSecondary}
          </span>
          {size !== "sm" && <span className="h-px w-6 bg-champagne/70 md:w-10" aria-hidden />}
        </div>
      </div>
      {showTagline && (
        <p className="mt-3 text-xs tracking-wide text-muted md:text-sm">
          {site.tagline}
        </p>
      )}
    </div>
  );
}
