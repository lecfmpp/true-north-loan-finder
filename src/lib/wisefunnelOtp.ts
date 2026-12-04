// SMS OTP for the quiz, backed by WiseFunnel's own `twilio-otp` edge function
// (Twilio Verify). On a successful `verify` that call also writes
// phone_verified_status = 'verified' on the lead (matched by lead_id + phone)
// inside WiseFunnel, so the verified flag is never asserted by the browser.
const WISEFUNNEL_OTP_URL =
  "https://iwvlmpgeodctctmaacja.supabase.co/functions/v1/twilio-otp";
// Public identifiers of the WiseFunnel workspace / funnel this quiz feeds.
const WORKSPACE_ID = "f131a6c1-682d-4a8a-818e-b8168eda27bd";
// WiseFunnel's public anon key (safe to ship in the browser). The Supabase
// gateway rejects calls to the function without it (401 "Missing authorization header").
const WISEFUNNEL_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml3dmxtcGdlb2RjdGN0bWFhY2phIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYwMzY3MTUsImV4cCI6MjA4MTYxMjcxNX0.hMs9OGPTdhPAs0lSKzDWE1Cc-K27NoW11--niolkoWY";
const FUNNEL_ID = "60c95f45-ba9b-4d3c-ad5c-ed1e4b94eec8";

/** US/Canada numbers typed as 10 digits (or 1 + 10) become E.164. */
export const toE164 = (digits: string): string => {
  const d = digits.replace(/\D/g, "");
  if (d.length === 10) return `+1${d}`;
  if (d.length === 11 && d.startsWith("1")) return `+${d}`;
  return `+${d}`;
};

async function call(body: Record<string, unknown>) {
  const res = await fetch(WISEFUNNEL_OTP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: WISEFUNNEL_ANON_KEY,
      Authorization: `Bearer ${WISEFUNNEL_ANON_KEY}`,
    },
    body: JSON.stringify({ workspace_id: WORKSPACE_ID, funnel_id: FUNNEL_ID, ...body }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.error || "Verification service error");
  return json;
}

export const sendPhoneOtp = (phone: string) =>
  call({ action: "send", phone: toE164(phone) });

export const verifyPhoneOtp = async (phone: string, code: string, leadId: string) => {
  const json = await call({ action: "verify", phone: toE164(phone), code, lead_id: leadId });
  return json?.status === "approved";
};
