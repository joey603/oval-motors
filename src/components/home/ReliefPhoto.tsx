"use client";

import { useEffect, useRef } from "react";

type ReliefPhotoProps = {
  src: string;
  alt: string;
  /** Scroll progress 0–1 → gentle depth motion */
  progress?: number;
  objectPosition?: string;
  className?: string;
  /** Desktop punch-in scale */
  scale?: number;
};

/**
 * Photo with light 3D relief: parallax from scroll + pointer,
 * using luminance as a soft depth map (no separate depth asset).
 */
export function ReliefPhoto({
  src,
  alt,
  progress = 0,
  objectPosition = "50% 45%",
  className = "",
  scale = 1,
}: ReliefPhotoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(progress);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });
  const reduceRef = useRef(false);

  progressRef.current = progress;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    reduceRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: true,
      premultipliedAlpha: false,
    });
    if (!gl) return;

    const vs = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        v_uv.y = 1.0 - v_uv.y;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fs = `
      precision mediump float;
      varying vec2 v_uv;
      uniform sampler2D u_img;
      uniform vec2 u_offset;
      uniform float u_scale;
      uniform vec2 u_cover;
      uniform vec2 u_focus;

      float luma(vec3 c) {
        return dot(c, vec3(0.299, 0.587, 0.114));
      }

      void main() {
        // object-fit: cover around focus point
        vec2 uv = (v_uv - u_focus) / u_cover + u_focus;
        uv = (uv - 0.5) / u_scale + 0.5;

        vec3 base = texture2D(u_img, clamp(uv, 0.001, 0.999)).rgb;
        float d = clamp(1.0 - luma(base) * 0.55 + (1.0 - length(uv - u_focus)) * 0.45, 0.05, 1.0);

        vec2 shifted = uv + u_offset * d;
        vec3 col = texture2D(u_img, clamp(shifted, 0.001, 0.999)).rgb;

        // Soft edge when we sample outside after parallax
        float edge = smoothstep(0.0, 0.02, shifted.x) * smoothstep(1.0, 0.98, shifted.x)
                   * smoothstep(0.0, 0.02, shifted.y) * smoothstep(1.0, 0.98, shifted.y);
        col *= mix(0.92, 1.0, edge);

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const compile = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uImg = gl.getUniformLocation(prog, "u_img");
    const uOffset = gl.getUniformLocation(prog, "u_offset");
    const uScale = gl.getUniformLocation(prog, "u_scale");
    const uCover = gl.getUniformLocation(prog, "u_cover");
    const uFocus = gl.getUniformLocation(prog, "u_focus");

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    // placeholder pixel
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([20, 20, 20, 255]),
    );

    let imgW = 1;
    let imgH = 1;
    let ready = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgW = img.naturalWidth || 1;
      imgH = img.naturalHeight || 1;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      ready = true;
    };
    img.src = src;

    const focus = (() => {
      const parts = objectPosition.trim().split(/\s+/);
      const parse = (v: string, fallback: number) => {
        if (v.endsWith("%")) return clamp01(parseFloat(v) / 100);
        return fallback;
      };
      return {
        x: parse(parts[0] ?? "50%", 0.5),
        y: parse(parts[1] ?? "45%", 0.45),
      };
    })();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const onPointer = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      // Only react while the sticky chapter is on screen
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      pointerRef.current = {
        x: clamp01((e.clientX - r.left) / Math.max(1, r.width)),
        y: clamp01((e.clientY - r.top) / Math.max(1, r.height)),
      };
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let raf = 0;
    const smooth = { x: 0, y: 0 };
    const tick = () => {
      const p = progressRef.current;
      // Scroll: gentle orbit-like shift; pointer: fine relief
      const scrollX = (p - 0.5) * 0.045;
      const scrollY = Math.sin(p * Math.PI) * -0.012;
      const ptr = pointerRef.current;
      const targetX = reduceRef.current ? 0 : scrollX + (ptr.x - 0.5) * 0.028;
      const targetY = reduceRef.current ? 0 : scrollY + (ptr.y - 0.5) * 0.02;
      smooth.x += (targetX - smooth.x) * 0.12;
      smooth.y += (targetY - smooth.y) * 0.12;

      const cw = canvas.width;
      const ch = canvas.height;
      const canvasAspect = cw / Math.max(1, ch);
      const imgAspect = imgW / Math.max(1, imgH);
      // cover scale in UV space
      let coverX = 1;
      let coverY = 1;
      if (imgAspect > canvasAspect) {
        coverX = canvasAspect / imgAspect;
      } else {
        coverY = imgAspect / canvasAspect;
      }

      gl.uniform1i(uImg, 0);
      gl.uniform2f(uOffset, smooth.x, smooth.y);
      gl.uniform1f(uScale, Math.max(1, scale));
      gl.uniform2f(uCover, coverX, coverY);
      gl.uniform2f(uFocus, focus.x, focus.y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Keep animating even before image for smooth pointer; no-op cost is tiny
      void ready;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [src, objectPosition, scale]);

  return (
    <div ref={wrapRef} className={`absolute inset-0 ${className}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        aria-hidden
      />
      {/* SEO / a11y fallback text — visual is canvas */}
      <span className="sr-only">{alt}</span>
    </div>
  );
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}
