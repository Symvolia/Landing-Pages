"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { CONSENT_EVENT, readConsent, type Consent } from "@/lib/consent";

/** Google Analytics 4 — loaded only after the visitor accepts analytics cookies. */
export function Analytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID;
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!id) return;
    const frame = requestAnimationFrame(() => setAllowed(readConsent()?.analytics === true));
    const onChange = (event: Event) => {
      const granted = (event as CustomEvent<Consent>).detail.analytics;
      // Stop GA immediately if consent is withdrawn; a reload drops the script.
      (window as unknown as Record<string, boolean>)[`ga-disable-${id}`] = !granted;
      if (!granted && allowed) location.reload();
      setAllowed(granted);
    };
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(CONSENT_EVENT, onChange);
    };
  }, [id, allowed]);

  if (!id || !allowed) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`}
      </Script>
    </>
  );
}
