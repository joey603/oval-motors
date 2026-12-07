"use client";

import { useEffect, useRef, useState } from "react";

type ImmersiveChapterProps = {
  index: string;
  title: string;
  text: string;
  videoSrc: string;
  ctaLabel?: string;
  ctaHref?: string;
  /** Cap scrub at this time (seconds) — e.g. freeze on door open */
  endAt?: number;
  /** Desktop only: slightly lighter vignette around the car */
  softDesktopVignette?: boolean;
};

function clamp(n: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, n));
}

/** Smoothstep ease for less jumpy scrub mapping */
function easeInOut(t: number) {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
}

export function ImmersiveChapter({
  index,
  title,
  text,
  videoSrc,
  ctaLabel,
  ctaHref,
  endAt,
  softDesktopVignette = false,
}: ImmersiveChapterProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef(0);
  const targetTimeRef = useRef(0);
  const smoothTimeRef = useRef(0);
  const seekingRef = useRef(false);
  const rafRef = useRef<number>(0);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastUi = 0;

    const onMeta = () => {
      setReady(true);
      // Warm decoder a bit for scrubbing
      try {
        video.currentTime = 0.001;
      } catch {
        /* ignore */
      }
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
      const raw = readProgress();
      const p = easeInOut(raw);
      progressRef.current = p;

      const now = performance.now();
      // Throttle React UI updates (~30fps) — keep video loop at 60fps
      if (now - lastUi > 32) {
        lastUi = now;
        setProgress(p);
      }

      const inView = section.getBoundingClientRect().bottom > 0 && section.getBoundingClientRect().top < window.innerHeight;

      if (!reduceMotion && inView && video.duration && Number.isFinite(video.duration)) {
        if (!video.paused) video.pause();

        const full = Math.max(0, video.duration - 0.05);
        const duration =
          typeof endAt === "number" && endAt > 0
            ? Math.min(full, endAt)
            : full;
        targetTimeRef.current = p * duration;

        // Hydraulic lerp toward target (smooth even if scroll jumps)
        const current = smoothTimeRef.current;
        const target = targetTimeRef.current;
        const delta = target - current;
        // Higher lerp when far, softer when close
        const alpha = Math.abs(delta) > 0.35 ? 0.28 : 0.18;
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
  }, [endAt]);

  const reveal = Math.sin(clamp((progress - 0.05) / 0.55) * Math.PI);
  const opacity = 0.12 + reveal * 0.88;
  const translate = (1 - reveal) * 36;
  const scale = 1.06 - progress * 0.05;
  const vignetteBase = 0.52 + progress * 0.28;
  const vignette =
    isDesktop && softDesktopVignette ? vignetteBase * 0.72 : vignetteBase;
  const desktopFade = softDesktopVignette ? 0.82 : 1;

  return (
    <section
      ref={sectionRef}
      className="relative h-[320vh]"
      aria-label={`${index}. ${title}`}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-black">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-contain object-center will-change-transform md:object-cover"
          style={{
            transform: `scale(${isDesktop ? scale : 1})`,
            opacity: ready ? 1 : 0,
            transition: "opacity 0.5s ease",
            // Mobile: dissolve the square studio light into black (Safari needs -webkit-)
            ...(isDesktop
              ? {}
              : {
                  WebkitMaskImage:
                    "radial-gradient(ellipse 82% 76% at 50% 46%, #000 24%, #000 48%, transparent 78%)",
                  maskImage:
                    "radial-gradient(ellipse 82% 76% at 50% 46%, #000 24%, #000 48%, transparent 78%)",
                }),
          }}
          src={videoSrc}
          muted
          playsInline
          preload="auto"
          aria-hidden
        />

        {/* Mobile: soft oval matte on the 4:3 frame (no hard square edges) */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center md:hidden"
          aria-hidden
        >
          <div
            className="relative aspect-[4/3] w-full max-h-[100svh]"
            style={{
              background: `
                radial-gradient(ellipse 58% 54% at 50% 44%, transparent 0%, transparent 28%, rgba(7,7,7,0.36) 52%, rgba(7,7,7,0.8) 76%, #070707 100%),
                linear-gradient(180deg, transparent 56%, rgba(7,7,7,0.65) 80%, #070707 100%)
              `,
            }}
          />
        </div>

        {/* Vignette globale — ovale douce (desktop garde aussi les bandes latérales cinéma) */}
        <div
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background: isDesktop
              ? `
              radial-gradient(ellipse ${softDesktopVignette ? "72% 60%" : "66% 54%"} at 48% 42%, transparent 0%, transparent ${softDesktopVignette ? "44%" : "38%"}, rgba(0,0,0,${vignette * 0.72}) 71%, rgba(0,0,0,${Math.min(0.93, vignette + 0.16)}) 100%),
              linear-gradient(90deg, rgba(7,7,7,${0.86 * desktopFade}) 0%, rgba(7,7,7,${0.3 * desktopFade}) 26%, rgba(7,7,7,${0.07 * desktopFade}) 50%, rgba(7,7,7,${0.3 * desktopFade}) 76%, rgba(7,7,7,${0.86 * desktopFade}) 100%),
              linear-gradient(180deg, rgba(7,7,7,${0.72 * desktopFade}) 0%, rgba(7,7,7,${0.2 * desktopFade}) 16%, transparent 30%, transparent 52%, rgba(7,7,7,${0.45 * desktopFade}) 69%, rgba(7,7,7,${0.92 * desktopFade}) 85%, #070707 100%)
            `
              : `
              radial-gradient(ellipse 74% 62% at 50% 42%, transparent 0%, transparent 34%, rgba(0,0,0,${vignette * 0.42}) 62%, rgba(0,0,0,0.82) 86%, #070707 100%),
              linear-gradient(180deg, rgba(7,7,7,0.42) 0%, transparent 19%, transparent 58%, rgba(7,7,7,0.34) 76%, #070707 100%)
            `,
          }}
        />

        {/* Desktop: bande basse opaque pour enterrer la toolbar */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-[1] hidden bg-gradient-to-t from-[#070707] from-40% via-[#070707]/95 to-transparent md:block ${softDesktopVignette ? "h-[12vh]" : "h-[16vh]"}`}
          aria-hidden
        />

        <div className="absolute start-5 top-1/2 z-20 hidden h-44 w-px -translate-y-1/2 bg-white/12 md:start-8 md:block">
          <div
            className="absolute inset-x-0 top-0 w-px bg-champagne"
            style={{ height: `${progress * 100}%` }}
          />
        </div>

        <div
          className="relative z-10 mx-auto flex h-full max-w-7xl items-end px-5 pb-20 md:items-center md:px-8 md:pb-0"
          style={{
            opacity,
            transform: `translate3d(0, ${translate}px, 0)`,
          }}
        >
          <div className="max-w-xl md:ms-auto md:max-w-lg">
            <p className="mb-4 font-display text-4xl text-champagne/80 md:text-5xl">{index}</p>
            <h3 className="font-display mb-5 text-4xl tracking-wide text-foreground md:text-6xl">
              {title}
            </h3>
            <p className="max-w-md text-base leading-8 text-silver md:text-lg">{text}</p>
            {ctaLabel && ctaHref ? (
              <a
                href={ctaHref}
                className="mt-8 inline-flex rounded-full border border-champagne/40 px-6 py-3 text-sm text-champagne transition hover:border-champagne hover:bg-champagne/10"
              >
                {ctaLabel}
              </a>
            ) : null}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex justify-center">
          <span className="text-[10px] tracking-[0.35em] text-white/30 uppercase">
            גלול להמשך
          </span>
        </div>
      </div>
    </section>
  );
}
