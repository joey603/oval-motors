"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { OvalLogo } from "@/components/brand/OvalLogo";
import { site } from "@/data/site";
import { asset } from "@/lib/asset";

function clamp(n: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, n));
}

function easeInOut(t: number) {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
}

/** Timeline within one gesture: text out → video → CTAs */
const TEXT_END = 0.18;
const CTA_START = 0.72;
/** Duration of the full hero sequence after one scroll */
const ANIM_MS = 3400;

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
    ...ctaTone,
  },
  {
    href: "/stock",
    label: "מכירת רכב",
    sub: "מלאי יוקרה נבחר",
    ...ctaTone,
  },
  {
    href: "/contact",
    label: "קביעת פגישה",
    sub: "שיחה עם מיכאל",
    ...ctaTone,
  },
] as const;

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef(0);
  const animatingRef = useRef(false);
  const animFromRef = useRef(0);
  const animToRef = useRef(0);
  const animStartRef = useRef(0);
  const seekingRef = useRef(false);
  const smoothTimeRef = useRef(0);
  const rafRef = useRef(0);
  const touchYRef = useRef<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastUi = 0;
    let lastSeek = 0;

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

    // Lock page scroll until the CTA buttons are fully shown
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyTouch = document.body.style.touchAction;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    const buttonsUnlocked = () => progressRef.current >= 0.98;

    const runTo = (to: 0 | 1) => {
      if (animatingRef.current) return;
      if (Math.abs(progressRef.current - to) < 0.01) return;
      // Screen stays locked forward-only until buttons appear
      if (to === 0 && !buttonsUnlocked()) return;

      if (reduceMotion) {
        progressRef.current = to;
        setProgress(to);
        return;
      }

      animatingRef.current = true;
      animFromRef.current = progressRef.current;
      animToRef.current = to;
      animStartRef.current = performance.now();
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (Math.abs(e.deltaY) < 4) return;
      if (animatingRef.current) return;
      if (e.deltaY > 0) runTo(1);
      else if (buttonsUnlocked()) runTo(0);
    };

    const onTouchStart = (e: TouchEvent) => {
      touchYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (touchYRef.current == null) return;
      const y = e.touches[0]?.clientY;
      if (y == null) return;
      const dy = touchYRef.current - y;
      if (Math.abs(dy) < 28) return;
      touchYRef.current = null;
      if (animatingRef.current) return;
      if (dy > 0) runTo(1);
      else if (buttonsUnlocked()) runTo(0);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        runTo(1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        if (buttonsUnlocked()) runTo(0);
      }
    };

    // Capture on window so nothing can scroll the page away
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
    window.addEventListener("keydown", onKey, { capture: true });

    const tick = (now: number) => {
      if (animatingRef.current) {
        const t = clamp((now - animStartRef.current) / ANIM_MS);
        const p =
          animFromRef.current +
          (animToRef.current - animFromRef.current) * easeInOut(t);
        progressRef.current = p;
        if (t >= 1) {
          progressRef.current = animToRef.current;
          animatingRef.current = false;
        }
      }

      if (now - lastUi > 32) {
        lastUi = now;
        setProgress(progressRef.current);
      }

      const p = progressRef.current;
      if (video.duration && Number.isFinite(video.duration)) {
        if (!video.paused) video.pause();
        const full = Math.max(0, video.duration - 0.05);
        let target = 0;
        if (p > TEXT_END) {
          const t = clamp((p - TEXT_END) / (CTA_START - TEXT_END));
          target = easeInOut(t) * full;
        }
        const next = smoothTimeRef.current + (target - smoothTimeRef.current) * 0.35;
        smoothTimeRef.current = next;
        if (
          !seekingRef.current &&
          Math.abs(video.currentTime - next) > 0.02 &&
          now - lastSeek > 24
        ) {
          seekingRef.current = true;
          lastSeek = now;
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
      window.removeEventListener("wheel", onWheel, true);
      window.removeEventListener("touchstart", onTouchStart, true);
      window.removeEventListener("touchmove", onTouchMove, true);
      window.removeEventListener("keydown", onKey, true);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.touchAction = prevBodyTouch;
    };
  }, []);

  const textT = clamp(progress / TEXT_END);
  const textOpacity = 1 - textT;
  const textY = textT * 28;
  const textPointer = textOpacity < 0.08 ? "none" : "auto";
  const veil = 0.22 + (1 - textOpacity) * 0.12;

  // Soft blur ramp (not sudden): starts mid-sequence, peaks with CTAs
  const blurT = easeInOut(clamp((progress - 0.35) / 0.55));
  const videoBlur = blurT * 14;
  const videoBright = 1 - blurT * 0.22;

  const ctaRaw = clamp((progress - CTA_START) / (1 - CTA_START));
  const ctaT = easeInOut(ctaRaw);
  const ctaOpacity = ctaT;
  const ctaY = (1 - ctaT) * 48;
  const ctaPointer = ctaOpacity < 0.12 ? "none" : "auto";

  return (
    <section
      ref={sectionRef}
      className="fixed inset-0 z-40 h-[100svh] overflow-hidden overscroll-none"
      aria-label={site.brandFull}
    >
      <div className="absolute inset-0 overflow-hidden bg-background">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full scale-105 object-cover object-[50%_45%] will-change-[filter]"
          style={{
            opacity: ready ? 1 : 0,
            filter: `blur(${videoBlur}px) brightness(${videoBright})`,
            transition: ready ? "opacity 0.45s ease" : undefined,
          }}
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

        <nav
          className="absolute inset-0 z-20 flex h-full w-full flex-col"
          style={{
            opacity: ctaOpacity,
            transform: `translate3d(0, ${ctaY}px, 0)`,
            pointerEvents: ctaPointer,
            backdropFilter: ctaT > 0.02 ? `blur(${ctaT * 8}px)` : undefined,
            WebkitBackdropFilter: ctaT > 0.02 ? `blur(${ctaT * 8}px)` : undefined,
          }}
          aria-label="פעולות ראשיות"
        >
          {endActions.map((action, i) => {
            // Longer stagger so buttons don't pop in together
            const reveal = easeInOut(clamp((ctaT - i * 0.18) / 0.55));
            return (
              <Link
                key={action.href}
                href={action.href}
                className="hero-end-cta group relative flex min-h-0 flex-1 w-full items-center justify-between gap-6 overflow-hidden border-t px-5 first:border-t-0 md:px-12 lg:px-16"
                style={
                  {
                    opacity: reveal,
                    transform: `translate3d(0, ${(1 - reveal) * 36}px, 0)`,
                    borderColor: action.line,
                    "--cta-wash": action.wash,
                    "--cta-hover": action.hover,
                    "--cta-accent": action.accent,
                  } as CSSProperties
                }
              >
                <span
                  aria-hidden
                  className="absolute inset-y-0 start-0 w-[3px] transition-[width,box-shadow] duration-300 group-hover:w-1.5"
                  style={{
                    background: action.accent,
                    boxShadow: `0 0 18px ${action.accent}`,
                  }}
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -start-10 top-1/2 h-[120%] w-[36%] -translate-y-1/2 rounded-full opacity-28 blur-3xl transition-opacity duration-300 group-hover:opacity-42"
                  style={{ background: action.wash }}
                />

                <span className="relative z-[1] flex min-w-0 flex-col gap-1.5 md:gap-2">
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
