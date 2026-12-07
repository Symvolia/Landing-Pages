"use client";

import { useEffect, useRef } from "react";

/**
 * Generative waveform drawn on <canvas>, behind the hero copy.
 * - Follows the pointer slowly (amplitude envelope centred on the cursor).
 * - Pauses when off-screen or when the tab is hidden.
 * - prefers-reduced-motion: draws a single static frame.
 * - Purely decorative (aria-hidden), no audio.
 */
export function Waveform({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0.62, y: 0.5, tx: 0.62, ty: 0.5 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let running = false;
    let visible = true;
    let colors = readColors();

    function readColors() {
      const styles = getComputedStyle(document.documentElement);
      return {
        acc: styles.getPropertyValue("--acc").trim() || "#9b6cff",
        line: styles.getPropertyValue("--line-3").trim() || "rgba(243,241,250,.36)",
      };
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Each layer is a sum of sines; the envelope lifts the wave near the cursor.
    const layers = [
      { amp: 0.11, freqs: [0.009, 0.021], speed: 0.6, width: 1.25, alpha: 0.95, accent: true },
      { amp: 0.07, freqs: [0.013, 0.031], speed: -0.45, width: 1, alpha: 0.5, accent: false },
      { amp: 0.045, freqs: [0.006, 0.043], speed: 0.9, width: 1, alpha: 0.32, accent: false },
    ];

    function draw(time: number) {
      const t = time / 1000;
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      ctx!.clearRect(0, 0, width, height);
      // Keep the wave in the lower band of the hero, clear of the copy.
      const scale = Math.min(height, 640);
      const mid = height - Math.min(height * 0.16, 120);
      const lift = 0.6 + (1 - pointer.y) * 0.8;

      for (const layer of layers) {
        ctx!.beginPath();
        for (let x = 0; x <= width; x += 3) {
          const nx = x / width;
          const distance = (nx - pointer.x) / 0.22;
          const envelope = 0.25 + 0.75 * Math.exp(-distance * distance);
          const wave =
            Math.sin(x * layer.freqs[0] + t * layer.speed) * 0.65 +
            Math.sin(x * layer.freqs[1] - t * layer.speed * 1.7) * 0.35;
          const y = mid + wave * layer.amp * scale * envelope * lift;
          if (x === 0) ctx!.moveTo(x, y);
          else ctx!.lineTo(x, y);
        }
        ctx!.globalAlpha = layer.alpha;
        ctx!.strokeStyle = layer.accent ? colors.acc : colors.line;
        ctx!.lineWidth = layer.width;
        ctx!.stroke();
      }
      ctx!.globalAlpha = 1;
    }

    function loop(time: number) {
      if (!running) return;
      draw(time);
      frame = requestAnimationFrame(loop);
    }

    function start() {
      if (reduce || running || !visible || document.hidden) return;
      running = true;
      frame = requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(frame);
    }

    function onPointer(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      pointer.tx = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
      pointer.ty = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);
    }

    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    resize();
    draw(4200);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (!running) draw(4200);
    });
    resizeObserver.observe(canvas);

    const intersection = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) start();
      else stop();
    });
    intersection.observe(canvas);

    // Repaint with the new palette when the theme switches.
    const themeObserver = new MutationObserver(() => {
      colors = readColors();
      if (!running) draw(4200);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
