/**
 * Cookie consent, stored in localStorage (no cookie needed for the choice itself).
 * The choice is asked again after 12 months.
 */
export type Consent = { analytics: boolean; ts: number };

const KEY = "np-consent";
const MAX_AGE = 1000 * 60 * 60 * 24 * 365;
export const CONSENT_EVENT = "np-consent-change";
export const OPEN_SETTINGS_EVENT = "np-consent-open";

export function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Consent;
    if (typeof value.analytics !== "boolean" || Date.now() - value.ts > MAX_AGE) return null;
    return value;
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean) {
  const value: Consent = { analytics, ts: Date.now() };
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* storage blocked: the choice lasts for this page view */
  }
  if (!analytics) clearAnalyticsCookies();
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}

/** Remove Google Analytics cookies (_ga, _ga_XXXX) on this domain and its parent. */
function clearAnalyticsCookies() {
  const host = location.hostname;
  const domains = ["", host, `.${host}`, `.${host.replace(/^www\./, "")}`];
  document.cookie.split(";").forEach((entry) => {
    const name = entry.split("=")[0].trim();
    if (!name.startsWith("_ga")) return;
    domains.forEach((domain) => {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    });
  });
}
