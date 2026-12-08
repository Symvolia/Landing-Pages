"use client";

import { useEffect, useRef } from "react";

/**
 * Site-wide ambient background: "drawn to the light".
 *
 * Small points of light drift through a slow flow field, at different depths
 * (they parallax with the scroll). The pointer is a soft light: nearby points
 * are drawn toward it and circle around it, linked by faint hairlines.
 * A click sends a ripple that pushes them away.
 *
 * - One fixed canvas behind all content (pointer-events: none, aria-hidden).
 * - Colours come from the theme's CSS variables and follow the theme switch.
 * - Fewer points on small screens; DPR capped at 1.5.
 * - Pauses while the tab is hidden; a single still frame with reduced motion.
 */

type Mote = {
  x: number; // position in page space (y without scroll parallax)
  y: number;
  vx: number;
  vy: number;
  depth: number; // 0.25 (far) .. 1 (near): size, brightness, parallax
  phase: number;
  accent: boolean;
};

type Ripple = { x: number; y: number; r: number; life: number };

const REACH = 300; // px: how far the light attracts
const LINK = 120;
const CONSTELLATION = 78; // px: faint links that are always visible between close points // px: max distance for a hairline between two points near the light

export function AmbientField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let motes: Mote[] = [];
    let ripples: Ripple[] = [];
    let frame = 0;
    let running = false;
    let last = performance.now();
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false, glow: 0 };
    let colors = readColors();

    function readColors() {
      const styles = getComputedStyle(document.documentElement);
      const dark = document.documentElement.classList.contains("dark");
      return {
        acc: styles.getPropertyValue("--acc").trim() || "#9b6cff",
        fg: dark ? "243,241,250" : "21,19,27",
        accRgb: dark ? "155,108,255" : "100,56,217",
        strength: dark ? 1.25 : 1.35, // light theme needs more: dark points on paper read weaker
      };
    }

    function seed() {
      const area = width * height;
      const count = Math.round(Math.min(160, Math.max(50, area / 9500)));
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        depth: 0.25 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
        accent: Math.random() < 0.18,
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!motes.length) seed();
    }

    function step(dt: number, time: number) {
      const t = time / 1000;
      pointer.x += (pointer.tx - pointer.x) * 0.18;
      pointer.y += (pointer.ty - pointer.y) * 0.18;
      pointer.glow += ((pointer.active ? 1 : 0) - pointer.glow) * 0.06;
      const scroll = window.scrollY;

      for (const mote of motes) {
        // slow flow field: gentle, coherent drift
        const fx = Math.sin(mote.y * 0.004 + t * 0.15 + mote.phase) * 0.012;
        const fy = Math.cos(mote.x * 0.004 - t * 0.12 + mote.phase) * 0.012;
        mote.vx += fx * dt;
        mote.vy += fy * dt - 0.0015 * dt; // a faint upward lift, like warm air

        // the light: attract within reach, then orbit instead of collapsing onto it
        const sy = mote.y - scroll * (mote.depth - 0.5) * 0.4;
        const dx = pointer.x - mote.x;
        const dy = pointer.y - sy;
        const dist = Math.hypot(dx, dy);
        if (pointer.glow > 0.05 && dist < REACH && dist > 1) {
          const pull = (1 - dist / REACH) * 0.08 * pointer.glow * mote.depth;
          const orbit = dist < 70 ? -1 : 1;
          mote.vx += ((dx / dist) * pull * orbit + (-dy / dist) * pull * 0.9) * dt;
          mote.vy += ((dy / dist) * pull * orbit + (dx / dist) * pull * 0.9) * dt;
        }

        // ripples from clicks push points outward
        for (const ripple of ripples) {
          const rx = mote.x - ripple.x;
          const ry = sy - ripple.y;
          const rd = Math.hypot(rx, ry);
          if (rd > 1 && Math.abs(rd - ripple.r) < 40) {
            const push = (1 - Math.abs(rd - ripple.r) / 40) * 0.9 * ripple.life;
            mote.vx += (rx / rd) * push;
            mote.vy += (ry / rd) * push;
          }
        }

        mote.vx *= Math.pow(0.955, dt);
        mote.vy *= Math.pow(0.955, dt);
        mote.x += mote.vx * dt * mote.depth;
        mote.y += mote.vy * dt * mote.depth;

        // wrap around the viewport (in parallax space)
        const margin = 30;
        if (mote.x < -margin) mote.x = width + margin;
        if (mote.x > width + margin) mote.x = -margin;
        const py = mote.y - scroll * (mote.depth - 0.5) * 0.4;
        if (py < -margin) mote.y += height + margin * 2;
        if (py > height + margin) mote.y -= height + margin * 2;
      }

      for (const ripple of ripples) {
        ripple.r += 9 * dt;
        ripple.life -= 0.022 * dt;
      }
      ripples = ripples.filter((ripple) => ripple.life > 0);
    }

    function draw(time: number) {
      const t = time / 1000;
      const scroll = window.scrollY;
      ctx!.clearRect(0, 0, width, height);

      // the light itself: a soft glow under the pointer
      if (pointer.glow > 0.02) {
        const glow = ctx!.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, REACH);
        glow.addColorStop(0, `rgba(${colors.accRgb},${0.22 * pointer.glow * colors.strength})`);
        glow.addColorStop(1, `rgba(${colors.accRgb},0)`);
        ctx!.fillStyle = glow;
        ctx!.fillRect(pointer.x - REACH, pointer.y - REACH, REACH * 2, REACH * 2);
      }

      // positions on screen (with depth parallax)
      const points = motes.map((mote) => ({
        mote,
        x: mote.x,
        y: mote.y - scroll * (mote.depth - 0.5) * 0.4,
      }));

      // a faint constellation that is always there: close points are linked
      ctx!.lineWidth = 0.5;
      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const dx = points[i].x - points[j].x;
          if (dx > CONSTELLATION || dx < -CONSTELLATION) continue;
          const d = Math.hypot(dx, points[i].y - points[j].y);
          if (d < CONSTELLATION) {
            const depth = Math.min(points[i].mote.depth, points[j].mote.depth);
            const alpha = (1 - d / CONSTELLATION) * 0.11 * depth * colors.strength;
            ctx!.strokeStyle = `rgba(${colors.fg},${alpha})`;
            ctx!.beginPath();
            ctx!.moveTo(points[i].x, points[i].y);
            ctx!.lineTo(points[j].x, points[j].y);
            ctx!.stroke();
          }
        }
      }

      // brighter hairlines between points that gathered around the light
      if (pointer.glow > 0.05) {
        ctx!.lineWidth = 0.6;
        const near = points.filter((p) => Math.hypot(p.x - pointer.x, p.y - pointer.y) < REACH);
        for (let i = 0; i < near.length; i += 1) {
          for (let j = i + 1; j < near.length; j += 1) {
            const d = Math.hypot(near[i].x - near[j].x, near[i].y - near[j].y);
            if (d < LINK) {
              const alpha = (1 - d / LINK) * 0.5 * pointer.glow * colors.strength;
              ctx!.strokeStyle = `rgba(${colors.accRgb},${alpha})`;
              ctx!.beginPath();
              ctx!.moveTo(near[i].x, near[i].y);
              ctx!.lineTo(near[j].x, near[j].y);
              ctx!.stroke();
            }
          }
        }
      }

      for (const { mote, x, y } of points) {
        const twinkle = 0.65 + 0.35 * Math.sin(t * (0.6 + mote.depth) + mote.phase);
        const nearLight = Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / REACH) * pointer.glow;
        const alpha = Math.min(0.95, (0.18 + 0.42 * mote.depth) * twinkle * colors.strength + nearLight * 0.55);
        const radius = 0.7 + mote.depth * 1.7 + nearLight * 1;
        ctx!.fillStyle = mote.accent || nearLight > 0.3 ? `rgba(${colors.accRgb},${alpha})` : `rgba(${colors.fg},${alpha * 0.8})`;
        ctx!.beginPath();
        ctx!.arc(x, y, radius, 0, Math.PI * 2);
        ctx!.fill();
      }

      // ripple rings
      for (const ripple of ripples) {
        ctx!.strokeStyle = `rgba(${colors.accRgb},${0.3 * ripple.life * colors.strength})`;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.arc(ripple.x, ripple.y, ripple.r, 0, Math.PI * 2);
        ctx!.stroke();
      }
    }

    function loop(time: number) {
      if (!running) return;
      const dt = Math.min((time - last) / 16.67, 3);
      last = time;
      step(dt, time);
      draw(time);
      frame = requestAnimationFrame(loop);
    }

    function start() {
      if (reduce || running || document.hidden) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(frame);
    }

    function onMove(event: PointerEvent) {
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      if (!pointer.active) {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
      }
      // touch: the light follows the finger only while it is down
      pointer.active = event.pointerType === "mouse" || event.pointerType === "pen" || event.buttons > 0;
    }

    function onDown(event: PointerEvent) {
      onMove(event);
      ripples.push({ x: event.clientX, y: event.clientY, r: 4, life: 1 });
      if (ripples.length > 4) ripples.shift();
    }

    function onUp(event: PointerEvent) {
      if (event.pointerType !== "mouse") pointer.active = false;
    }

    function onLeave() {
      pointer.active = false;
    }

    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    resize();
    draw(0);

    const themeObserver = new MutationObserver(() => {
      colors = readColors();
      if (!running) draw(0);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onLeave, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 -z-10 h-full w-full" aria-hidden />;
}
