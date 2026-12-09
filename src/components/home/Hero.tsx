"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { OvalLogo } from "@/components/brand/OvalLogo";
import { site } from "@/data/site";
import { asset, withBase } from "@/lib/asset";

function clamp(n: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, n));
}

function easeInOut(t: number) {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
}

function easeOutCubic(t: number) {
  const x = clamp(t);
  return 1 - (1 - x) ** 3;
}

/** Timeline within one gesture: text out → video → CTAs */
const TEXT_END = 0.18;
const CTA_START = 0.72;
const ANIM_MS = 3400;

const ctaTone = {
  accent: "#b8925a",
  wash: "rgba(184, 146, 90, 0.18)",
  hover: "rgba(184, 146, 90, 0.28)",
  line: "rgba(184, 146, 90, 0.55)",
} as const;

const endActions = [
  {
    href: withBase("/sell/"),
    label: "רכישת רכב",
    sub: "נבדוק ונציע הצעה הוגנת",
    ...ctaTone,
  },
  {
    href: withBase("/stock/"),
    label: "מכירת רכב",
    sub: "מלאי יוקרה נבחר",
    ...ctaTone,
  },
  {
    href: withBase("/contact/"),
    label: "קביעת פגישה",
    sub: "שיחה עם מיכאל",
    ...ctaTone,
  },
] as const;

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const frostRef = useRef<HTMLDivElement>(null);
  const ctaNavRef = useRef<HTMLElement>(null);
  const ctaItemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const progressRef = useRef(0);
  const animatingRef = useRef(false);
  const animFromRef = useRef(0);
  const animToRef = useRef(0);
  const animStartRef = useRef(0);
  const videoPlayingRef = useRef(false);
  /** When Safari blocks play(), forward uses currentTime scrub instead */
  const scrubFallbackRef = useRef(false);
  /** Frame time frozen when CTAs appear — reverse scrubs from here, never from video end */
  const freezeTimeRef = useRef(0);
  const lastSeekRef = useRef(0);
  const rafRef = useRef(0);
  const touchYRef = useRef<number | null>(null);
  const ctaLiveRef = useRef(false);

  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const paint = (p: number) => {
      progressRef.current = p;

      const textT = clamp(p / TEXT_END);
      const textOpacity = 1 - easeOutCubic(textT);
      const textY = textT * 28;
      const veil = 0.22 + (1 - textOpacity) * 0.12;

      const blurT = easeInOut(clamp((p - 0.35) / 0.55));
      const ctaRaw = clamp((p - CTA_START) / (1 - CTA_START));
      const ctaT = easeOutCubic(ctaRaw);

      if (textRef.current) {
        textRef.current.style.opacity = String(textOpacity);
        textRef.current.style.transform = `translate3d(0, ${textY}px, 0)`;
        textRef.current.style.pointerEvents = textOpacity < 0.08 ? "none" : "auto";
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = textOpacity > 0.55 ? "0.55" : "0";
      }
      if (veilRef.current) {
        veilRef.current.style.background = `linear-gradient(180deg, rgba(7,7,7,${0.35 + veil * 0.25}) 0%, transparent 28%, transparent 45%, rgba(7,7,7,${0.4 + ctaT * 0.35}) 78%, rgba(7,7,7,${0.72 + ctaT * 0.2}) 100%)`;
      }
      if (frostRef.current) {
        // Real blur on a cheap overlay (not on the <video> filter)
        frostRef.current.style.opacity = String(blurT);
        frostRef.current.style.backdropFilter = blurT > 0.02 ? `blur(${blurT * 14}px)` : "none";
        frostRef.current.style.webkitBackdropFilter =
          blurT > 0.02 ? `blur(${blurT * 14}px)` : "none";
      }
      if (ctaNavRef.current) {
        const live = ctaT > 0.12;
        ctaNavRef.current.style.opacity = String(ctaT);
        ctaNavRef.current.style.transform = `translate3d(0, ${(1 - ctaT) * 48}px, 0)`;
        if (live !== ctaLiveRef.current) {
          ctaLiveRef.current = live;
          ctaNavRef.current.style.pointerEvents = live ? "auto" : "none";
        }
      }
      endActions.forEach((_, i) => {
        const el = ctaItemRefs.current[i];
        if (!el) return;
        const reveal = easeOutCubic(clamp((ctaT - i * 0.16) / 0.55));
        el.style.opacity = String(reveal);
        el.style.transform = `translate3d(0, ${(1 - reveal) * 36}px, 0)`;
      });
    };

    const warm = async () => {
      try {
        video.muted = true;
        await video.play();
        video.pause();
      } catch {
        /* ignore */
      }
      try {
        video.currentTime = 0.001;
      } catch {
        /* ignore */
      }
      setReady(true);
      paint(0);
    };

    const onMeta = () => {
      void warm();
    };
    if (video.readyState >= 1) onMeta();
    else video.addEventListener("loadedmetadata", onMeta);

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyTouch = document.body.style.touchAction;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    const buttonsUnlocked = () => progressRef.current >= 0.98;

    const freezeVideo = (capture = false) => {
      if (!video.paused) video.pause();
      videoPlayingRef.current = false;
      if (capture) {
        freezeTimeRef.current = Number.isFinite(video.currentTime)
          ? video.currentTime
          : freezeTimeRef.current;
      }
    };

    const seekTo = (time: number, now: number, minGap = 40) => {
      if (now - lastSeekRef.current < minGap) return;
      if (Math.abs(video.currentTime - time) < 0.045) return;
      lastSeekRef.current = now;
      try {
        video.currentTime = time;
      } catch {
        /* ignore */
      }
    };

    const mappedForwardTime = (p: number, end: number) => {
      if (p <= TEXT_END) return 0.001;
      const t = clamp((p - TEXT_END) / (CTA_START - TEXT_END));
      return easeInOut(t) * end;
    };

    /**
     * Must run in the same turn as wheel/touch — Safari blocks play() from rAF later.
     */
    const unlockPlayFromGesture = () => {
      scrubFallbackRef.current = false;
      video.muted = true;
      video.playsInline = true;
      video.defaultMuted = true;
      const duration = video.duration;
      if (duration && Number.isFinite(duration)) {
        const end = Math.max(0.05, duration - 0.04);
        const remainVid = Math.max(0.08, end - video.currentTime);
        // Rough wall-clock until CTA_START under easeInOut(progress)
        const remainMs = Math.max(400, CTA_START * ANIM_MS);
        video.playbackRate = clamp(remainVid / (remainMs / 1000), 0.55, 2.2);
      }
      videoPlayingRef.current = true;
      const playAttempt = video.play();
      if (playAttempt !== undefined) {
        playAttempt.catch(() => {
          videoPlayingRef.current = false;
          scrubFallbackRef.current = true;
        });
      }
    };

    /**
     * Forward: play unlocked on gesture (or scrub fallback on Safari), freeze at CTAs.
     * Reverse: scrub from frozen time back to 0.
     */
    const syncVideo = (p: number, now: number, forward: boolean) => {
      const duration = video.duration;
      if (!duration || !Number.isFinite(duration)) return;
      const end = Math.max(0.05, duration - 0.04);

      if (forward && !reduceMotion) {
        // Text phase: keep gesture-started playback alive (do not pause — Safari)
        if (p <= TEXT_END) {
          if (scrubFallbackRef.current) {
            freezeVideo();
            seekTo(0.001, now);
          }
          return;
        }

        if (p < CTA_START) {
          if (video.ended) {
            freezeVideo(true);
            return;
          }

          // Safari blocked play(): scrub timeline instead
          if (scrubFallbackRef.current || (video.paused && !videoPlayingRef.current)) {
            scrubFallbackRef.current = true;
            freezeVideo();
            seekTo(mappedForwardTime(p, end), now, 32);
            return;
          }

          // Native play path (Chrome / unlocked Safari)
          if (video.paused) {
            // Lost playback mid-flight — fall back to scrub rather than rAF play()
            scrubFallbackRef.current = true;
            seekTo(mappedForwardTime(p, end), now, 32);
          }
          return;
        }

        freezeVideo(true);
        return;
      }

      // Reverse: keep frozen frame while CTAs are still visible
      if (p >= CTA_START) {
        freezeVideo();
        return;
      }

      freezeVideo();
      const from = freezeTimeRef.current > 0.05 ? freezeTimeRef.current : video.currentTime;
      let target = 0;
      if (p > TEXT_END) {
        const t = clamp((p - TEXT_END) / (CTA_START - TEXT_END));
        target = easeInOut(t) * from;
      }
      seekTo(target, now, 40);
    };

    const runTo = (to: 0 | 1) => {
      if (animatingRef.current) return;
      if (Math.abs(progressRef.current - to) < 0.01) return;
      if (to === 0 && !buttonsUnlocked()) return;

      if (reduceMotion) {
        progressRef.current = to;
        paint(to);
        syncVideo(to, performance.now(), false);
        return;
      }

      // Safari: unlock media in the gesture call stack (wheel / touch / key)
      if (to === 1) unlockPlayFromGesture();
      else {
        freezeVideo();
        scrubFallbackRef.current = false;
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
        paint(p);
        syncVideo(p, now, animToRef.current === 1);

        if (t >= 1) {
          paint(animToRef.current);
          // Forward end: freeze frame only. Reverse end: scrub via syncVideo.
          if (animToRef.current === 1) freezeVideo(true);
          else syncVideo(animToRef.current, now, false);
          animatingRef.current = false;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    paint(0);

    return () => {
      cancelAnimationFrame(rafRef.current);
      video.removeEventListener("loadedmetadata", onMeta);
      window.removeEventListener("wheel", onWheel, true);
      window.removeEventListener("touchstart", onTouchStart, true);
      window.removeEventListener("touchmove", onTouchMove, true);
      window.removeEventListener("keydown", onKey, true);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.touchAction = prevBodyTouch;
    };
  }, []);

  return (
    <section
      className="fixed inset-0 z-40 h-[100svh] overflow-hidden overscroll-none"
      aria-label={site.brandFull}
    >
      <div className="absolute inset-0 overflow-hidden bg-background">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full scale-105 object-cover object-[50%_45%]"
          style={{
            opacity: ready ? 1 : 0,
            transition: ready ? "opacity 0.45s ease" : undefined,
          }}
          muted
          defaultMuted
          playsInline
          preload="auto"
          disableRemotePlayback
          // Safari iOS / macOS: keep inline + muted for gesture unlock
          {...{ "webkit-playsinline": "true", "x-webkit-airplay": "deny" }}
          aria-hidden
        >
          <source src={asset("/hero/three-cars-forward.mp4")} type="video/mp4" />
        </video>

        <div
          ref={frostRef}
          className="pointer-events-none absolute inset-0 z-[1] bg-black/25"
          style={{ opacity: 0 }}
          aria-hidden
        />

        <div
          className="hero-gradient hero-gradient-neon absolute inset-0 z-[1]"
          style={{ opacity: 0.85 }}
        />
        <div ref={veilRef} className="pointer-events-none absolute inset-0 z-[1]" aria-hidden />

        <div
          ref={textRef}
          className="relative z-10 mx-auto flex h-full w-full max-w-7xl items-end px-5 pb-24 pt-40 will-change-transform md:px-8 md:pb-32"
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
          ref={hintRef}
          className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex justify-center"
          style={{ opacity: 0.55 }}
        >
          <span className="text-[10px] tracking-[0.35em] text-white/35 uppercase">גלול להמשך</span>
        </div>

        <nav
          ref={ctaNavRef}
          className="absolute inset-0 z-20 flex h-full w-full flex-col will-change-transform"
          style={{ opacity: 0, transform: "translate3d(0,48px,0)", pointerEvents: "none" }}
          aria-label="פעולות ראשיות"
        >
          {endActions.map((action, i) => (
            <a
              key={action.href}
              ref={(el) => {
                ctaItemRefs.current[i] = el;
              }}
              href={action.href}
              className="hero-end-cta group relative flex min-h-0 flex-1 w-full items-center justify-between gap-6 overflow-hidden border-t px-5 first:border-t-0 md:px-12 lg:px-16"
              style={
                {
                  opacity: 0,
                  transform: "translate3d(0,36px,0)",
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
                <span className="font-display text-3xl tracking-wide text-foreground transition-colors duration-300 group-hover:text-white md:text-5xl lg:text-6xl">
                  {action.label}
                </span>
                <span className="text-sm md:text-lg" style={{ color: "rgba(200,194,182,0.88)" }}>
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
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
