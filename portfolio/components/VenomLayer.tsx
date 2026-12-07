"use client";

import { useEffect, useRef } from "react";

/**
 * "Symbiote" tendrils for the main calls to action.
 *
 * Any element with the `data-venom` attribute grows viscous strands toward
 * the pointer when it comes within reach. Strands stretch, slither and snap
 * back (with a small drip) when pulled past their limit.
 *
 * Original implementation, inspired by the Venom Button demo by Extee Studio.
 * One shared, full-viewport canvas (pointer-events: none) serves every button.
 * Enabled only for a fine pointer with hover and when the user has not asked
 * for reduced motion; on touch screens and with reduced motion, nothing runs.
 */

const REACH = 120; // px around the button where strands start reaching
const MAX_STRANDS = 6;
const MAX_LEN = 170; // px a strand can stretch before it snaps
const SPAWN_MS = 55;

type Vec = { x: number; y: number };

type Strand = {
  offset: number; // position along the edge, relative to the nearest point
  tip: Vec;
  vel: Vec;
  phase: number;
  jitter: Vec;
  thickness: number;
  snapping: boolean;
  born: number;
};

type Drop = { x: number; y: number; vy: number; r: number; life: number };

export function VenomLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;

    const pointer: Vec & { active: boolean } = { x: -9999, y: -9999, active: false };
    let target: HTMLElement | null = null;
    let lastTarget: HTMLElement | null = null; // kept so strands can retract after the pointer leaves
    let strands: Strand[] = [];
    let drops: Drop[] = [];
    let lastSpawn = 0;
    let frame = 0;
    let running = false;
    let width = 0;
    let height = 0;
    let last = performance.now();

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Nearest point on the element's (rounded) rectangle outline.
    function anchorFor(rect: DOMRect, radius: number, offset: number, toward: Vec): Vec {
      const x = Math.min(Math.max(toward.x, rect.left), rect.right);
      const y = Math.min(Math.max(toward.y, rect.top), rect.bottom);
      const onSide = toward.x < rect.left || toward.x > rect.right;
      let ax = onSide ? x : Math.min(Math.max(x + offset, rect.left + radius), rect.right - radius);
      let ay = onSide ? Math.min(Math.max(y + offset, rect.top + 2), rect.bottom - 2) : y;
      // Pointer inside the button: anchor to the closest edge.
      if (toward.x > rect.left && toward.x < rect.right && toward.y > rect.top && toward.y < rect.bottom) {
        const edges = [
          { d: toward.y - rect.top, x: toward.x + offset, y: rect.top },
          { d: rect.bottom - toward.y, x: toward.x + offset, y: rect.bottom },
        ];
        const best = edges.sort((a, b) => a.d - b.d)[0];
        ax = Math.min(Math.max(best.x, rect.left + radius), rect.right - radius);
        ay = best.y;
      }
      return { x: ax, y: ay };
    }

    function findTarget(): HTMLElement | null {
      const nodes = document.querySelectorAll<HTMLElement>("[data-venom]");
      let best: HTMLElement | null = null;
      let bestDistance = Infinity;
      nodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        if (!rect.width || rect.bottom < 0 || rect.top > height) return;
        const dx = Math.max(rect.left - pointer.x, 0, pointer.x - rect.right);
        const dy = Math.max(rect.top - pointer.y, 0, pointer.y - rect.bottom);
        const distance = Math.hypot(dx, dy);
        if (distance < REACH && distance < bestDistance) {
          best = node;
          bestDistance = distance;
        }
      });
      return best;
    }

    function spawn(now: number, rect: DOMRect) {
      const index = strands.filter((strand) => !strand.snapping).length;
      const spread = (index - (MAX_STRANDS - 1) / 2) * 7 + (Math.random() - 0.5) * 8;
      const anchor = anchorFor(rect, 6, spread, pointer);
      strands.push({
        offset: spread,
        tip: { ...anchor },
        vel: { x: 0, y: 0 },
        phase: Math.random() * Math.PI * 2,
        jitter: { x: (Math.random() - 0.5) * 14, y: (Math.random() - 0.5) * 14 },
        thickness: 2.2 + Math.random() * 2.6,
        snapping: false,
        born: now,
      });
      lastSpawn = now;
    }

    function drawStrand(anchor: Vec, strand: Strand, color: string, time: number) {
      const dx = strand.tip.x - anchor.x;
      const dy = strand.tip.y - anchor.y;
      const length = Math.hypot(dx, dy);
      if (length < 1) return;
      const nx = -dy / length;
      const ny = dx / length;
      // Slither: the control point sways perpendicular to the strand.
      const sway = Math.sin(time * 6 + strand.phase) * Math.min(length * 0.22, 18);
      const sag = Math.min(length * 0.12, 14); // a little gravity
      const cx = anchor.x + dx * 0.5 + nx * sway;
      const cy = anchor.y + dy * 0.5 + ny * sway + sag;
      const stretch = Math.min(length / MAX_LEN, 1);
      const base = strand.thickness * (1.6 - stretch * 0.9);

      const steps = 18;
      const left: Vec[] = [];
      const right: Vec[] = [];
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const mt = 1 - t;
        const x = mt * mt * anchor.x + 2 * mt * t * cx + t * t * strand.tip.x;
        const y = mt * mt * anchor.y + 2 * mt * t * cy + t * t * strand.tip.y;
        const tx = 2 * mt * (cx - anchor.x) + 2 * t * (strand.tip.x - cx);
        const ty = 2 * mt * (cy - anchor.y) + 2 * t * (strand.tip.y - cy);
        const tl = Math.hypot(tx, ty) || 1;
        // Thick at the root, thinning toward the tip, with a small bulb at the end.
        const w = base * Math.pow(mt, 0.7) + 0.6 + (t > 0.9 ? (t - 0.9) * 10 * 1.1 : 0);
        left.push({ x: x + (-ty / tl) * w, y: y + (tx / tl) * w });
        right.push({ x: x - (-ty / tl) * w, y: y - (tx / tl) * w });
      }

      ctx!.beginPath();
      ctx!.moveTo(left[0].x, left[0].y);
      left.forEach((point) => ctx!.lineTo(point.x, point.y));
      for (let i = right.length - 1; i >= 0; i -= 1) ctx!.lineTo(right[i].x, right[i].y);
      ctx!.closePath();
      ctx!.fillStyle = color;
      ctx!.fill();

      // Root fillet so the strand melts into the button edge.
      ctx!.beginPath();
      ctx!.arc(anchor.x, anchor.y, base * 1.5, 0, Math.PI * 2);
      ctx!.fill();

      // Wet highlight along one side.
      ctx!.beginPath();
      ctx!.moveTo(left[1].x, left[1].y);
      for (let i = 2; i < steps - 3; i += 1) ctx!.lineTo(left[i].x, left[i].y);
      ctx!.strokeStyle = "rgba(255,255,255,0.28)";
      ctx!.lineWidth = 0.8;
      ctx!.stroke();
    }

    function tick(now: number) {
      const dt = Math.min((now - last) / 16.67, 2.5);
      last = now;
      const time = now / 1000;
      ctx!.clearRect(0, 0, width, height);

      const host = target ?? lastTarget;
      const rect = host?.getBoundingClientRect();
      const color = host ? getComputedStyle(host).backgroundColor : "rgba(155,108,255,1)";

      if (target && rect && pointer.active) {
        const reaching = strands.filter((strand) => !strand.snapping).length;
        if (reaching < MAX_STRANDS && now - lastSpawn > SPAWN_MS) spawn(now, rect);
      }

      for (const strand of strands) {
        if (!rect) {
          strand.snapping = true;
          continue;
        }
        const anchor = anchorFor(rect, 6, strand.offset, pointer.active ? pointer : strand.tip);
        const goal = strand.snapping
          ? anchor
          : { x: pointer.x + strand.jitter.x, y: pointer.y + strand.jitter.y };

        // Spring toward the goal: a quick lunge, a viscous settle.
        const stiffness = strand.snapping ? 0.22 : 0.09 + Math.min((now - strand.born) / 900, 1) * 0.06;
        strand.vel.x = (strand.vel.x + (goal.x - strand.tip.x) * stiffness * dt) * Math.pow(0.76, dt);
        strand.vel.y = (strand.vel.y + (goal.y - strand.tip.y) * stiffness * dt) * Math.pow(0.76, dt);
        strand.tip.x += strand.vel.x * dt;
        strand.tip.y += strand.vel.y * dt;

        const length = Math.hypot(strand.tip.x - anchor.x, strand.tip.y - anchor.y);
        if (!strand.snapping && (length > MAX_LEN || !pointer.active)) {
          strand.snapping = true;
          drops.push({ x: strand.tip.x, y: strand.tip.y, vy: 0.5, r: strand.thickness * 0.9, life: 1 });
        }
        drawStrand(anchor, strand, color, time);
      }

      strands = strands.filter((strand) => {
        if (!rect) return false;
        if (!strand.snapping) return true;
        const anchor = anchorFor(rect, 6, strand.offset, strand.tip);
        return Math.hypot(strand.tip.x - anchor.x, strand.tip.y - anchor.y) > 2;
      });

      // Drips left behind by a snapped strand.
      ctx!.fillStyle = color;
      drops = drops.filter((drop) => drop.life > 0);
      for (const drop of drops) {
        drop.vy += 0.35 * dt;
        drop.y += drop.vy * dt;
        drop.life -= 0.035 * dt;
        ctx!.globalAlpha = Math.max(drop.life, 0);
        ctx!.beginPath();
        ctx!.ellipse(drop.x, drop.y, drop.r, drop.r * 1.35, 0, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;

      if (strands.length || drops.length || target) {
        frame = requestAnimationFrame(tick);
      } else {
        running = false;
        lastTarget = null;
        ctx!.clearRect(0, 0, width, height);
      }
    }

    function setTarget(next: HTMLElement | null) {
      if (next === target) return;
      if (next && lastTarget && next !== lastTarget) {
        // Jumped straight to another button: drop the old strands.
        strands = [];
      } else {
        strands.forEach((strand) => (strand.snapping = true));
      }
      target = next;
      if (next) lastTarget = next;
    }

    function wake() {
      if (running) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      setTarget(findTarget());
      if (target || strands.length) wake();
    }

    function onLeave() {
      pointer.active = false;
      setTarget(null);
      if (strands.length) wake();
    }

    function onScroll() {
      if (!pointer.active) return;
      const next = findTarget();
      if (next !== target) {
        setTarget(next);
        wake();
      }
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("blur", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[75] h-full w-full" aria-hidden />;
}
