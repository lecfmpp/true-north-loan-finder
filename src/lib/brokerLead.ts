// Broker leads go to their own WiseFunnel funnel, separate from loan leads.
const BROKER_SITE_ID = "4d0c6ae9-34a0-4a40-91bd-37f56eeeb8c7";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

/**
 * /broker-leads?teste=1 tries the form without counting a conversion in Meta,
 * Google or Visiflow. The lead reaches WiseFunnel marked as a test. Only the
 * page view is still counted.
 */
export const isTestMode = (search: string): boolean => new URLSearchParams(search).get("teste") === "1";

/** Counts the visit in the broker funnel and notes which ad the lead came from. */
export function loadBrokerTracking(): void {
  if (isTestMode(window.location.search)) return;
  const id = "wf-broker";
  if (document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = "https://wisefunnel.io/wf.js";
  script.dataset.site = BROKER_SITE_ID;
  document.body.appendChild(script);
}

/** Sends the form to WiseFunnel through our server. Never throws, so booking is never blocked. */
export async function sendBrokerLead(contact: { name: string; email: string; phone: string }, answers: Record<string, string>): Promise<void> {
  const params = new URLSearchParams(window.location.search);
  const test = isTestMode(window.location.search);
  const utms = Object.fromEntries(UTM_KEYS.map((key) => [key, params.get(key) ?? ""]));
  try {
    const res = await fetch("/api/broker-lead", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...contact,
        ...(test ? { name: `TEST - ${contact.name}`, test: "yes" } : {}),
        page: window.location.origin + window.location.pathname,
        leads_per_month_today: answers.leads_today,
        leads_are_qualified: answers.qualified,
        salespeople: answers.salespeople,
        new_leads_per_day_capacity: answers.daily_capacity,
        ...utms,
      }),
    });
    if (!res.ok) console.error("Broker lead not delivered to WiseFunnel:", res.status);
  } catch (error) {
    console.error("Broker lead not delivered to WiseFunnel:", error);
  }
}
