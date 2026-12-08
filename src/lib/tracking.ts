// Central ad / conversion tracking for True North.
//
// Google Ads conversions live on account AW-17355985332 (configured in index.html
// alongside GA4). The legacy AW-16458367327 tag is still loaded there too.
//
// IMPORTANT (Fase 1): the Google Ads *conversion actions* must be created in the
// Google Ads account, and each one's send_to label pasted into CONVERSION_LABELS
// below. Until a label is filled in, the event still fires to GA4 and Meta, but
// Google Ads records NOTHING for it (so it can't be used for bidding yet).
//
// Event taxonomy (per the ads plan):
//   qualified_lead  -> PRIMARY. Only for tiers A/B, once per lead.
//   lead            -> review-tier lead.
//   application_submitted -> full application submitted.
//   statements_uploaded   -> bank statements uploaded.
//
// NOTE: full A/B vs review tiering depends on the Fase 2 form fields (Under-450
// credit band, number of open advances, bankruptcy). Until that form ships, the
// tier passed in here is a PROVISIONAL score-based approximation — see Results.tsx.

const GOOGLE_ADS_ID = "AW-16458367327";

export type ConversionEvent =
  | "qualified_lead"
  | "lead"
  | "application_submitted"
  | "statements_uploaded";

// Google Ads conversion send_to values: "AW-<conversion id>/<label>".
// The "Submit lead form" conversion lives on account AW-17355985332. Both lead
// tiers map to it (the quiz fires exactly one of them per lead). Create the
// other actions in Google Ads and paste their send_to here to enable them.
export const CONVERSION_LABELS: Partial<Record<ConversionEvent, string>> = {
  qualified_lead: "AW-17355985332/ZUpCCIL86MUcELSj_dNA",
  lead: "AW-17355985332/ZUpCCIL86MUcELSj_dNA",
  // application_submitted: "AW-17355985332/________",
  // statements_uploaded: "AW-17355985332/________",
};

// Standard Meta Pixel event names for each conversion (both pixels receive it).
const META_EVENT: Record<ConversionEvent, string> = {
  qualified_lead: "Lead",
  lead: "Lead",
  application_submitted: "CompleteRegistration",
  statements_uploaded: "SubmitApplication",
};

function firedKey(event: ConversionEvent, dedupeKey: string) {
  return `tn_conv:${event}:${dedupeKey}`;
}

function hasFired(key: string): boolean {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function markFired(key: string) {
  try {
    localStorage.setItem(key, "1");
  } catch {
    /* ignore (private mode / blocked storage) */
  }
}

/**
 * Fire a conversion to Google Ads (if a label is configured), GA4, and Meta.
 * Pass a stable dedupeKey (e.g. the lead/response id) to guarantee once-per-lead.
 */
export function fireConversion(
  event: ConversionEvent,
  opts: { dedupeKey?: string; value?: number; currency?: string } = {},
): void {
  if (typeof window === "undefined") return;
  const w = window as any;
  const { dedupeKey, value, currency = "CAD" } = opts;

  const key = dedupeKey ? firedKey(event, dedupeKey) : "";
  if (key && hasFired(key)) return;

  const valueParams = value != null ? { value, currency } : {};

  // Google Ads conversion (only if its label has been created + pasted above)
  const label = CONVERSION_LABELS[event];
  if (w.gtag) {
    if (label) {
      w.gtag("event", "conversion", { send_to: label, ...valueParams });
    }
    // GA4 custom event for analysis regardless of Ads label
    w.gtag("event", event, { ...valueParams });
  }

  // Meta Pixel (fires on every initialised pixel)
  if (w.fbq) {
    w.fbq("track", META_EVENT[event], { content_name: event, ...valueParams });
  }

  if (key) markFired(key);
}

export { GOOGLE_ADS_ID };
