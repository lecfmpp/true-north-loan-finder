// Central ad / conversion tracking for True North.
//
// Google Ads conversions live on account AW-17355985332 (configured in index.html
// alongside GA4).
//
// IMPORTANT (Fase 1): the Google Ads *conversion actions* must be created in the
// Google Ads account, and each one's send_to label pasted into CONVERSION_LABELS
// below. Until a label is filled in, the event still fires to GA4 and Meta, but
// Google Ads records NOTHING for it (so it can't be used for bidding yet).
//
// Event taxonomy (per the ads plan):
//   qualified_lead  -> PRIMARY. Only for tiers A/B, once per lead.
//   lead            -> review-tier lead.
//   application_step1_completed -> application form phase 1 (business info) done.
//   application_submitted -> full application submitted (phase 2, final step).
//   statements_uploaded   -> bank statements uploaded.
//
// NOTE: full A/B vs review tiering depends on the Fase 2 form fields (Under-450
// credit band, number of open advances, bankruptcy). Until that form ships, the
// tier passed in here is a PROVISIONAL score-based approximation — see Results.tsx.

const GOOGLE_ADS_ID = "AW-17355985332";

export type ConversionEvent =
  | "qualified_lead"
  | "lead"
  | "application_step1_completed"
  | "application_submitted"
  | "statements_uploaded";

// Google Ads conversion send_to values: "AW-<conversion id>/<label>".
// The "Submit lead form" conversion lives on account AW-17355985332. Both lead
// tiers map to it (the quiz fires exactly one of them per lead). Create the
// other actions in Google Ads and paste their send_to here to enable them.
export const CONVERSION_LABELS: Partial<Record<ConversionEvent, string>> = {
  qualified_lead: "AW-17355985332/ZUpCCIL86MUcELSj_dNA",
  lead: "AW-17355985332/ZUpCCIL86MUcELSj_dNA",
  application_submitted: "AW-17355985332/wBV0CKLs_scdELSj_dNA",
  // statements_uploaded: "AW-17355985332/________",
};

// Standard Meta Pixel event names for each conversion (both pixels receive it).
const META_EVENT: Record<ConversionEvent, string> = {
  qualified_lead: "Lead",
  lead: "Lead",
  application_step1_completed: "SubmitApplication",
  application_submitted: "CompleteRegistration",
  statements_uploaded: "SubmitApplication",
};

// Visiflow.me (rastro) milestone names for each conversion. Visiflow is the
// visit-recording / funnel tool installed in index.html; these let us track
// contacts (lead + application milestones) and tie them to the recorded session.
const RASTRO_EVENT: Record<ConversionEvent, string> = {
  qualified_lead: "lead_qualificado",
  lead: "lead",
  application_step1_completed: "aplicacao_fase1",
  application_submitted: "aplicacao_enviada",
  statements_uploaded: "extratos_enviados",
};

// Thin wrapper around the global rastro() queue (defined in index.html). Calls
// made before the async script loads are queued by the stub, so this is safe to
// call at any time. Never throws.
function rastro(...args: [string, ...unknown[]]): void {
  if (typeof window === "undefined") return;
  try {
    const r = (window as any).rastro as ((...a: unknown[]) => void) | undefined;
    r?.(...args);
  } catch {
    /* analytics must never break the app */
  }
}

/** Link the current anonymous Visiflow session to a known contact. */
export function identifyContact(id: string, props?: Record<string, unknown>): void {
  if (!id) return;
  rastro("identify", id, props ?? {});
}

/** Record a custom Visiflow milestone/conversion by name. */
export function trackEvent(name: string, props?: Record<string, unknown>): void {
  if (!name) return;
  rastro("track", name, props);
}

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
  opts: {
    dedupeKey?: string;
    value?: number;
    currency?: string;
    // When provided, the contact is identified in Visiflow (rastro) so the
    // recorded session is tied to this lead/applicant.
    contact?: { id?: string; email?: string; props?: Record<string, unknown> };
  } = {},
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

  // Visiflow.me (rastro): identify the contact, then record the milestone so it
  // shows up in the funnel and on the session recording.
  const contactId = opts.contact?.id || opts.contact?.email;
  if (contactId) {
    identifyContact(String(contactId), {
      ...(opts.contact?.email ? { email: opts.contact.email } : {}),
      ...(opts.contact?.props ?? {}),
    });
  }
  trackEvent(RASTRO_EVENT[event], { event, ...valueParams });

  if (key) markFired(key);
}

export { GOOGLE_ADS_ID };
