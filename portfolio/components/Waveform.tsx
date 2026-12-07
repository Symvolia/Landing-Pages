"use client";

import { useEffect, useRef } from "react";
import { isSoundOn, theremin } from "@/lib/sound";

/**
 * Generative waveform drawn on <canvas>, behind the hero copy.
 * - Follows the pointer slowly (amplitude envelope centred on the cursor).
 * - Pauses when off-screen or when the tab is hidden.
 * - prefers-reduced-motion: draws a single static frame.
 * - Decorative (aria-hidden). When the visitor has turned sound on, moving the
 *   pointer over the hero "plays" it: x picks the note, y the brightness, speed
 *   the volume (see lib/sound.ts). Silent when the pointer is still.
 */
export function Waveform({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0.62, y: 0.5, tx: 0.62, ty: 0.5, inside: false, moved: 0 };
    let energy = 0; // smoothed pointer speed, lifts the wave while it is being played
    let lastMove = -1e9; // when the pointer last moved; after a pause the wave drifts on its own
    let width = 0;
    let height = 0;
    // Stacked layout (phones/tablets): the wave runs in the gap above the catalogue panel
    let stackedMid = 0;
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
      const anchor = document.querySelector("[data-wave-anchor]");
      stackedMid = 0;
      if (anchor && window.innerWidth < 1024) {
        const top = anchor.getBoundingClientRect().top - rect.top;
        if (top > 0 && top < height) stackedMid = top - 56;
      }
    }

    // Each layer is a sum of sines; the envelope lifts the wave near the cursor.
    const layers = [
      { amp: 0.11, freqs: [0.009, 0.021], speed: 0.6, width: 1.25, alpha: 0.95, accent: true },
      { amp: 0.07, freqs: [0.013, 0.031], speed: -0.45, width: 1, alpha: 0.5, accent: false },
      { amp: 0.045, freqs: [0.006, 0.043], speed: 0.9, width: 1, alpha: 0.32, accent: false },
    ];

    function draw(time: number) {
      const t = time / 1000;
      // Idle (and on touch screens): let the focus point wander slowly so the wave stays alive
      if (time - lastMove > 2500) {
        pointer.tx = 0.5 + 0.32 * Math.sin(t * 0.23);
        pointer.ty = 0.55 + 0.18 * Math.sin(t * 0.37 + 1.3);
      }
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      ctx!.clearRect(0, 0, width, height);
      // Keep the wave in the lower band of the hero, clear of the copy.
      const scale = stackedMid ? 300 : Math.min(height, 640);
      // On tall heroes (phones) keep the wave inside the first screen, under the buttons
      const headerH = 72;
      const mid = stackedMid || Math.min(height - Math.min(height * 0.16, 120), window.innerHeight - headerH - 44);
      const lift = (0.6 + (1 - pointer.y) * 0.8) * (1 + energy * 0.9);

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
      // Sound: speed of the pointer this frame drives the instrument
      const speed = pointer.moved;
      pointer.moved *= 0.5;
      const playing = isSoundOn() && pointer.inside;
      energy += ((playing ? Math.min(speed / 40, 1) : 0) - energy) * 0.12;
      if (playing) theremin.update(pointer.tx, pointer.ty, speed);
      else theremin.release();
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
      theremin.release(true);
      cancelAnimationFrame(frame);
    }

    function onPointer(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      pointer.inside = event.pointerType === "mouse" && nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1;
      const tx = Math.min(Math.max(nx, 0), 1);
      const ty = Math.min(Math.max(ny, 0), 1);
      pointer.moved += Math.hypot((tx - pointer.tx) * rect.width, (ty - pointer.ty) * rect.height);
      lastMove = performance.now();
      pointer.tx = tx;
      pointer.ty = ty;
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
