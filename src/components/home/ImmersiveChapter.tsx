"use client";

import { useEffect, useRef, useState } from "react";

type ImmersiveChapterProps = {
  index: string;
  title: string;
  text: string;
  videoSrc: string;
  ctaLabel?: string;
  ctaHref?: string;
  /** Start scrub at this time (seconds) — skip earlier camera move */
  startAt?: number;
  /** Cap scrub at this time (seconds) — e.g. freeze on door open */
  endAt?: number;
  /** Desktop only: slightly lighter vignette around the car */
  softDesktopVignette?: boolean;
  /** Pull the camera back so the car isn’t cropped too tight */
  desktopZoomOut?: boolean;
  /** CSS object-position to recenter the car in frame (e.g. "42% 45%") */
  objectPosition?: string;
  /** Extra bottom fade to hide baked-in video UI (toolbar) without covering the car */
  maskVideoChrome?: boolean;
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
  startAt,
  endAt,
  softDesktopVignette = false,
  desktopZoomOut = false,
  objectPosition = "50% 45%",
  maskVideoChrome = false,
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

    const initialTime =
      typeof startAt === "number" && startAt > 0 ? startAt : 0.001;

    const onMeta = () => {
      // Safari/iOS often stays black until play() has run once on a muted video.
      const warm = async () => {
        try {
          await video.play();
          video.pause();
        } catch {
          /* autoplay may be blocked — still show first frame if possible */
        }
        try {
          video.currentTime = initialTime;
          smoothTimeRef.current = initialTime;
          targetTimeRef.current = initialTime;
        } catch {
          /* ignore */
        }
        setReady(true);
      };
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
      const raw = readProgress();
      const p = easeInOut(raw);
      progressRef.current = p;

      const now = performance.now();
      // Throttle React UI updates (~30fps) — keep video loop at 60fps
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
        const start =
          typeof startAt === "number" && startAt > 0
            ? Math.min(startAt, full)
            : 0;
        const end =
          typeof endAt === "number" && endAt > 0
            ? Math.min(full, endAt)
            : full;
        const span = Math.max(0.05, end - start);
        targetTimeRef.current = start + p * span;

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
  }, [startAt, endAt]);

  const reveal = Math.sin(clamp((progress - 0.05) / 0.55) * Math.PI);
  const opacity = 0.12 + reveal * 0.88;
  const translate = (1 - reveal) * 36;
  // Desktop only: cover + mild punch-in. Mobile: contain (full car), no scale.
  const scale = !isDesktop
    ? 1
    : desktopZoomOut
      ? 1.0 - progress * 0.015
      : 1.06 - progress * 0.05;
  const vignetteBase = 0.42 + progress * 0.22;
  const vignette =
    isDesktop && softDesktopVignette ? vignetteBase * 0.5 : vignetteBase;
  const desktopFade = softDesktopVignette ? 0.55 : 0.85;
  // Same RGB as --background (#070707)
  const ink = "7, 7, 7";
  // Ch.03: dim bright studio wash at the start, ease off as scrub progresses
  const studioDim = maskVideoChrome ? 0.16 + (1 - progress) * 0.14 : 0;

  return (
    <section
      ref={sectionRef}
      className="relative h-[320vh]"
      aria-label={`${index}. ${title}`}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-background">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-contain object-center will-change-transform md:object-cover"
          style={{
            // Custom framing only on desktop; mobile stays centered contain
            objectPosition: isDesktop ? objectPosition : "center center",
            transform: `scale(${scale})`,
            opacity: ready ? 1 : 0,
            transition: "opacity 0.5s ease",
          }}
          muted
          playsInline
          preload="auto"
          aria-hidden
        >
          <source src={videoSrc} type="video/mp4" />
        </video>

        {/* Mobile: clear window on car + strong top/bottom fades so studio edge has no hard line */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center md:hidden"
          aria-hidden
        >
          <div
            className="relative aspect-[4/3] w-full max-h-[100svh]"
            style={{
              background: `
                radial-gradient(ellipse 78% 68% at 50% 48%, transparent 0%, transparent 40%, rgba(${ink},0.22) 58%, rgba(${ink},0.6) 76%, rgb(${ink}) 100%),
                linear-gradient(180deg, rgb(${ink}) 0%, rgba(${ink},0.85) 8%, rgba(${ink},0.4) 22%, transparent 36%, transparent 58%, rgba(${ink},0.45) 74%, rgba(${ink},0.9) 88%, rgb(${ink}) 100%)
              `,
            }}
          >
            {/* Ch.03: hide Otherlife toolbar under the car only */}
            {maskVideoChrome ? (
              <div
                className="absolute inset-x-0 bottom-0 h-[22%]"
                style={{
                  background: `linear-gradient(to top, rgb(${ink}) 0%, rgb(${ink}) 35%, rgba(${ink},0.75) 62%, rgba(${ink},0.25) 82%, transparent 100%)`,
                }}
              />
            ) : null}
          </div>
        </div>

        {/* Desktop: soft full-bleed veil (no framed letterbox) */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] hidden md:block"
          style={{
            background: `
              radial-gradient(ellipse 92% 82% at 48% 44%, transparent 0%, transparent 45%, rgba(${ink},${vignette * 0.35}) 68%, rgba(${ink},${Math.min(0.88, vignette + 0.25)}) 86%, rgb(${ink}) 100%),
              linear-gradient(90deg, rgba(${ink},${0.92 * desktopFade}) 0%, rgba(${ink},${0.45 * desktopFade}) 8%, rgba(${ink},${0.12 * desktopFade}) 22%, transparent 40%, transparent 60%, rgba(${ink},${0.12 * desktopFade}) 78%, rgba(${ink},${0.45 * desktopFade}) 92%, rgba(${ink},${0.92 * desktopFade}) 100%),
              linear-gradient(180deg, rgba(${ink},${0.9 * desktopFade}) 0%, rgba(${ink},${0.4 * desktopFade}) 8%, rgba(${ink},${0.1 * desktopFade}) 20%, transparent 34%, transparent 62%, rgba(${ink},${0.2 * desktopFade}) 78%, rgba(${ink},${0.7 * desktopFade}) 90%, rgb(${ink}) 100%)
            `,
          }}
        />

        {/* Ch.03: soften bright studio at the start (all sizes) */}
        {maskVideoChrome ? (
          <div
            className="pointer-events-none absolute inset-0 z-[1]"
            aria-hidden
            style={{
              background: `radial-gradient(ellipse 70% 60% at 50% 42%, rgba(${ink},${studioDim}) 0%, rgba(${ink},${studioDim * 0.55}) 55%, transparent 78%)`,
            }}
          />
        ) : null}

        {/* Mobile ambient — extend fade into letterbox so top/bottom demarcation disappears */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] md:hidden"
          style={{
            background: `
              radial-gradient(ellipse 90% 70% at 50% 48%, transparent 0%, transparent 44%, rgba(${ink},0.3) 66%, rgba(${ink},0.75) 82%, rgb(${ink}) 100%),
              linear-gradient(180deg, rgb(${ink}) 0%, rgb(${ink}) 12%, rgba(${ink},0.7) 22%, rgba(${ink},0.2) 34%, transparent 42%, transparent 58%, rgba(${ink},0.25) 70%, rgba(${ink},0.75) 84%, rgb(${ink}) 100%)
            `,
          }}
          aria-hidden
        />
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-[1] hidden bg-gradient-to-t from-background via-background/50 to-transparent md:block ${maskVideoChrome ? "h-[11vh]" : "h-[14vh]"}`}
          aria-hidden
        />

        {/* Desktop ch.03: extra low strip — masks video buttons, stays under the car */}
        {maskVideoChrome ? (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] hidden h-[16vh] md:block"
            aria-hidden
            style={{
              background: `linear-gradient(to top, rgb(${ink}) 0%, rgb(${ink}) 28%, rgba(${ink},0.85) 52%, rgba(${ink},0.35) 72%, transparent 100%)`,
            }}
          />
        ) : null}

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
