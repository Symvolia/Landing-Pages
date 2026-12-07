"use client";

import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";

/**
 * A call-to-action rendered by the Venom Button engine (exteestudio, MIT; see lib/venom).
 *
 * Server-side and without WebGL2 it is a normal `.btn`. Everywhere else (desktop and
 * phones) the engine takes over: the real <a>/<button> becomes a transparent hit area
 * over a WebGL canvas that draws the goo slab, its label and the tendrils. On touch
 * screens the tendrils reach for the finger while it is pressed, and the canvas margin
 * is smaller to keep the GPU work light.
 */
type Common = { label: string; children: ReactNode; className?: string };
type AnchorProps = Common & { as?: "a" } & Omit<ComponentPropsWithoutRef<"a">, "children" | "className">;
type ButtonProps = Common & { as: "button" } & Omit<ComponentPropsWithoutRef<"button">, "children" | "className">;

export function VenomButton(props: AnchorProps | ButtonProps) {
  const { label, children, className = "", as = "a", ...rest } = props;
  const hostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<HTMLElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const hitEl = hitRef.current;
    if (!host || !canvas || !hitEl) return;

    let engine: { destroy: () => void } | null = null;
    let cancelled = false;

    import("@/lib/venom/engine").then(({ createVenom }) => {
      if (cancelled) return;
      const fontFamily = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
      const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      engine = createVenom({ canvas, hitEl, host, labelText: label, fontFamily, margin: fine ? 240 : 140 });
      if (engine) setLive(true);
    });

    return () => {
      cancelled = true;
      engine?.destroy();
      host.style.width = "";
      host.style.height = "";
      setLive(false);
    };
  }, [label]);

  const hitClass = live ? "venom-hit" : `btn btn-primary btn-arrow ${className}`;

  return (
    <span ref={hostRef} className="venom-host" data-live={live ? "" : undefined}>
      <canvas ref={canvasRef} className="venom-canvas" aria-hidden />
      {as === "button" ? (
        <button
          ref={hitRef as React.RefObject<HTMLButtonElement>}
          className={hitClass}
          {...(rest as Omit<ButtonProps, keyof Common | "as">)}
        >
          {children}
        </button>
      ) : (
        <a
          ref={hitRef as React.RefObject<HTMLAnchorElement>}
          className={hitClass}
          {...(rest as Omit<AnchorProps, keyof Common | "as">)}
        >
          {children}
        </a>
      )}
    </span>
  );
}
