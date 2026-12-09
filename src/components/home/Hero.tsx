"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { OvalLogo } from "@/components/brand/OvalLogo";
import { site } from "@/data/site";
import { asset } from "@/lib/asset";

function clamp(n: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, n));
}

/** Scroll map: intro text → video → full-bleed CTAs */
const TEXT_END = 0.28;
const CTA_START = 0.72;

const ctaTone = {
  accent: "#b8925a",
  wash: "rgba(184, 146, 90, 0.18)",
  hover: "rgba(184, 146, 90, 0.28)",
  line: "rgba(184, 146, 90, 0.55)",
} as const;

const endActions = [
  {
    href: "/sell",
    label: "רכישת רכב",
    sub: "נבדוק ונציע הצעה הוגנת",
    index: "01",
    ...ctaTone,
  },
  {
    href: "/stock",
    label: "מכירת רכב",
    sub: "מלאי יוקרה נבחר",
    index: "02",
    ...ctaTone,
  },
  {
    href: "/contact",
    label: "קביעת פגישה",
    sub: "שיחה עם מיכאל",
    index: "03",
    ...ctaTone,
  },
] as const;

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const smoothTimeRef = useRef(0);
  const seekingRef = useRef(false);
  const rafRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastUi = 0;

    const warm = async () => {
      try {
        await video.play();
        video.pause();
      } catch {
        /* ignore */
      }
      try {
        video.currentTime = 0.001;
        smoothTimeRef.current = 0;
      } catch {
        /* ignore */
      }
      setReady(true);
    };

    const onMeta = () => {
      void warm();
    };
    if (video.readyState >= 1) onMeta();
    video.addEventListener("loadedmetadata", onMeta);

    const onSeeked = () => {
      seekingRef.current = false;
    };
    video.addEventListener("seeked", onSeeked);

    const readProgress = () => {
      const rect = section.getBoundingClientRect();
      const total = Math.max(1, section.offsetHeight - window.innerHeight);
      return clamp(-rect.top / total);
    };

    const tick = () => {
      const p = readProgress();
      const now = performance.now();
      if (now - lastUi > 32) {
        lastUi = now;
        setProgress(p);
      }

      const inView =
        section.getBoundingClientRect().bottom > 0 &&
        section.getBoundingClientRect().top < window.innerHeight;

      if (!reduceMotion && inView && video.duration && Number.isFinite(video.duration)) {
        if (!video.paused) video.pause();

        const full = Math.max(0, video.duration - 0.05);
        let target = 0;
        if (p > TEXT_END) {
          // Video finishes around CTA_START so end frame holds under the buttons
          const t = clamp((p - TEXT_END) / (CTA_START - TEXT_END));
          const eased = t * t * (3 - 2 * t);
          target = eased * full;
        }

        const current = smoothTimeRef.current;
        const delta = target - current;
        const alpha = Math.abs(delta) > 0.25 ? 0.3 : 0.2;
        const next = current + delta * alpha;
        smoothTimeRef.current = next;

        if (!seekingRef.current && Math.abs(video.currentTime - next) > 0.012) {
          seekingRef.current = true;
          try {
            video.currentTime = next;
          } catch {
            seekingRef.current = false;
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("seeked", onSeeked);
    };
  }, []);

  const textT = clamp(progress / TEXT_END);
  const textOpacity = 1 - textT;
  const textY = textT * 28;
  const textPointer = textOpacity < 0.08 ? "none" : "auto";
  const veil = 0.22 + (1 - textOpacity) * 0.12;

  const ctaT = clamp((progress - CTA_START) / (1 - CTA_START));
  const ctaOpacity = ctaT;
  const ctaY = (1 - ctaT) * 36;
  const ctaPointer = ctaOpacity < 0.12 ? "none" : "auto";

  return (
    <section
      ref={sectionRef}
      className="relative h-[260vh]"
      aria-label={site.brandFull}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-background">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover object-[50%_45%]"
          style={{ opacity: ready ? 1 : 0, transition: "opacity 0.45s ease" }}
          muted
          playsInline
          preload="auto"
          aria-hidden
        >
          <source src={asset("/hero/three-cars-forward.mp4")} type="video/mp4" />
        </video>

        <div
          className="hero-gradient hero-gradient-neon absolute inset-0 z-[1]"
          style={{ opacity: 0.85 + veil * 0.15 }}
        />
        <div
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background: `linear-gradient(180deg, rgba(7,7,7,${0.35 + veil * 0.25}) 0%, transparent 28%, transparent 45%, rgba(7,7,7,${0.4 + ctaT * 0.35}) 78%, rgba(7,7,7,${0.72 + ctaT * 0.2}) 100%)`,
          }}
          aria-hidden
        />

        {/* Intro copy — fades on early scroll */}
        <div
          className="relative z-10 mx-auto flex h-full w-full max-w-7xl items-end px-5 pb-24 pt-40 md:px-8 md:pb-32"
          style={{
            opacity: textOpacity,
            transform: `translate3d(0, ${textY}px, 0)`,
            pointerEvents: textPointer,
          }}
        >
          <div className="w-full">
            <p className="mb-6 text-xs tracking-[0.35em] text-champagne uppercase">
              {site.city} · רכבי יוקרה נבחרים
            </p>
            <OvalLogo size="lg" className="!text-start" />
            <p className="mt-6 max-w-xl text-lg text-silver md:text-2xl">{site.tagline}</p>
            <p className="mt-4 max-w-xl text-base leading-8 text-muted">
              חוויית רכישה אישית, מלאי מובחר וליווי צמוד — מרגע הפנייה ועד מסירת המפתח.
            </p>
          </div>
        </div>

        <div
          className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex justify-center transition-opacity duration-300"
          style={{ opacity: textOpacity > 0.55 ? 0.55 : 0 }}
        >
          <span className="text-[10px] tracking-[0.35em] text-white/35 uppercase">
            גלול להמשך
          </span>
        </div>

        {/* End of hero — 3 tinted glass panels filling the viewport */}
        <nav
          className="absolute inset-0 z-20 flex h-full w-full flex-col"
          style={{
            opacity: ctaOpacity,
            transform: `translate3d(0, ${ctaY}px, 0)`,
            pointerEvents: ctaPointer,
          }}
          aria-label="פעולות ראשיות"
        >
          {endActions.map((action, i) => {
            const reveal = clamp((ctaT - i * 0.1) / 0.5);
            return (
              <Link
                key={action.href}
                href={action.href}
                className="hero-end-cta group relative flex min-h-0 flex-1 w-full items-center justify-between gap-6 overflow-hidden border-t px-5 transition-transform duration-300 first:border-t-0 md:px-12 lg:px-16"
                style={
                  {
                    opacity: reveal,
                    transform: `translate3d(0, ${(1 - reveal) * 24}px, 0)`,
                    borderColor: action.line,
                    "--cta-wash": action.wash,
                    "--cta-hover": action.hover,
                    "--cta-accent": action.accent,
                  } as CSSProperties
                }
              >
                {/* Accent bar */}
                <span
                  aria-hidden
                  className="absolute inset-y-0 start-0 w-[3px] transition-[width,box-shadow] duration-300 group-hover:w-1.5"
                  style={{
                    background: action.accent,
                    boxShadow: `0 0 18px ${action.accent}`,
                  }}
                />
                {/* Soft glow blob — kept subtle on blue/red */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -start-10 top-1/2 h-[120%] w-[36%] -translate-y-1/2 rounded-full opacity-28 blur-3xl transition-opacity duration-300 group-hover:opacity-42"
                  style={{ background: action.wash }}
                />

                <span className="relative z-[1] flex min-w-0 items-center gap-5 md:gap-8">
                  <span
                    className="font-display hidden text-4xl tabular-nums md:block md:text-5xl lg:text-6xl"
                    style={{ color: action.accent, opacity: 0.55 }}
                  >
                    {action.index}
                  </span>
                  <span className="flex min-w-0 flex-col gap-1.5 md:gap-2">
                    <span className="font-display text-3xl tracking-wide text-foreground transition-colors duration-300 md:text-5xl lg:text-6xl group-hover:text-white">
                      {action.label}
                    </span>
                    <span
                      className="text-sm md:text-lg"
                      style={{ color: "rgba(200,194,182,0.88)" }}
                    >
                      {action.sub}
                    </span>
                  </span>
                </span>

                <span
                  aria-hidden
                  className="relative z-[1] flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-transform duration-300 group-hover:-translate-x-1.5 md:h-16 md:w-16"
                  style={{
                    borderColor: action.line,
                    color: action.accent,
                    background: "rgba(0,0,0,0.25)",
                  }}
                >
                  <span className="text-xl md:text-3xl">←</span>
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
