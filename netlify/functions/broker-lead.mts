// Forwards a /broker-leads form submission to WiseFunnel (form "Wiseleads –
// TrueNorth Broker Leads"). Loan leads go through the send-to-wisefunnel
// Supabase function instead, to a different funnel.
//
// The webhook address contains a secret and this repository is public, so it
// lives only in the Netlify environment variable WISEFUNNEL_BROKER_WEBHOOK_URL.

// The only fields passed on, so the endpoint cannot be used to send anything else.
const FIELDS = [
  "name",
  "email",
  "phone",
  "page",
  "test",
  "leads_per_month_today",
  "leads_are_qualified",
  "salespeople",
  "new_leads_per_day_capacity",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
];

const reply = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

export default async (req: Request) => {
  const input = await req.json().catch(() => null);
  if (!input || typeof input !== "object") return reply(400, { error: "Invalid JSON" });

  const lead: Record<string, string> = {};
  for (const field of FIELDS) {
    const value = (input as Record<string, unknown>)[field];
    if (typeof value === "string" && value.trim()) lead[field] = value.trim().slice(0, 300);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email ?? "")) return reply(400, { error: "A valid email is required" });

  const url = process.env.WISEFUNNEL_BROKER_WEBHOOK_URL;
  if (!url) {
    console.error("WISEFUNNEL_BROKER_WEBHOOK_URL is not set");
    return reply(500, { error: "Not configured" });
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      console.error("WiseFunnel webhook failed", res.status, (await res.text()).slice(0, 500));
      return reply(502, { error: "WiseFunnel did not accept the lead" });
    }
  } catch (error) {
    // Name only: some fetch errors include the address, which holds the secret.
    console.error("WiseFunnel webhook unreachable", (error as Error).name);
    return reply(502, { error: "WiseFunnel is unreachable" });
  }
  return reply(200, { success: true });
};

export const config = {
  path: "/api/broker-lead",
  method: "POST",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
