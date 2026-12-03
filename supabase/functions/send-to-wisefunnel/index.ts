import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// WiseFunnel external-lead webhook.
// Configured through Supabase Function secrets (set by the "Deploy send-to-wisefunnel"
// GitHub workflow, or by hand: supabase secrets set NAME=value):
//   WISEFUNNEL_WEBHOOK_URL, WISEFUNNEL_FUNNEL_ID, WISEFUNNEL_WEBHOOK_SECRET
// The secret has NO fallback on purpose: this repository is public.
const WEBHOOK_BASE =
  Deno.env.get("WISEFUNNEL_WEBHOOK_URL") ??
  "https://iwvlmpgeodctctmaacja.supabase.co/functions/v1/external-lead-webhook";
const FUNNEL_ID =
  Deno.env.get("WISEFUNNEL_FUNNEL_ID") ??
  "60c95f45-ba9b-4d3c-ad5c-ed1e4b94eec8";
// The "complete application" is its own CRM form (same workspace, same secret).
const APPLICATION_FUNNEL_ID =
  Deno.env.get("WISEFUNNEL_APPLICATION_FUNNEL_ID") ??
  "2f7cca6e-547d-43ad-aa58-4408daeceb3e";
const SECRET = Deno.env.get("WISEFUNNEL_WEBHOOK_SECRET");

async function hmacHex(id: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(id));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * For a complete application with uploaded documents, add a link that
 * downloads them as one zip. The link is only issued when the application
 * exists, has documents and its e-mail matches the one being forwarded.
 */
async function documentsZipUrl(applicationId: unknown, email: unknown): Promise<string | null> {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const id = String(applicationId ?? "");
  if (!supabaseUrl || !serviceKey || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  for (const [table, col] of [["canadian_applications", "email_address"], ["usa_applications_simplified", "email_address"]]) {
    const r = await fetch(`${supabaseUrl}/rest/v1/${table}?id=eq.${id}&select=document_files,${col}`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    });
    if (!r.ok) continue;
    const row = (await r.json())?.[0];
    if (!row) continue;
    const hasDocs = Array.isArray(row.document_files) && row.document_files.length > 0;
    const same = String(row[col] ?? "").trim().toLowerCase() === String(email ?? "").trim().toLowerCase();
    if (!hasDocs || !same) return null;
    return `${supabaseUrl}/functions/v1/application-documents-zip?id=${id}&k=${await hmacHex(id, serviceKey)}`;
  }
  return null;
}

/**
 * Split a single "Full Name" field into first/last.
 * First token -> first_name, the remainder -> last_name.
 */
function splitName(full: unknown): { first_name: string; last_name: string } {
  const parts = String(full ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { first_name: "", last_name: "" };
  if (parts.length === 1) return { first_name: parts[0], last_name: "" };
  return { first_name: parts[0], last_name: parts.slice(1).join(" ") };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload = await req.json().catch(() => ({}));

    // Accept either an already-split name or a single full-name field.
    const fullName: string =
      payload.name ??
      payload.full_name ??
      [payload.first_name, payload.last_name].filter(Boolean).join(" ") ??
      "";

    let first_name: string = payload.first_name ?? "";
    let last_name: string = payload.last_name ?? "";
    if (!first_name && !last_name) {
      ({ first_name, last_name } = splitName(fullName));
    }

    if (!payload.email && !payload.phone) {
      return new Response(
        JSON.stringify({ error: "email or phone is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Forward everything the funnel sent (extra fields land in WiseFunnel's
    // quiz_answers), with the identity fields normalized on top.
    const body = {
      ...payload,
      name: fullName || `${first_name} ${last_name}`.trim(),
      first_name,
      last_name,
    };

    if (!SECRET) {
      console.error("WISEFUNNEL_WEBHOOK_SECRET is not set");
      return new Response(
        JSON.stringify({ error: "WiseFunnel webhook is not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { form, ...forwarded } = body as Record<string, unknown>;
    if (form === "application" && Number(forwarded.documents_uploaded) > 0) {
      const link = await documentsZipUrl(forwarded.application_id, forwarded.email).catch(() => null);
      if (link) forwarded.documents_zip_url = link;
    }
    const funnelId = form === "application" ? APPLICATION_FUNNEL_ID : FUNNEL_ID;
    const url = `${WEBHOOK_BASE}?funnel_id=${encodeURIComponent(funnelId)}&secret=${encodeURIComponent(SECRET)}`;

    const wfRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(forwarded),
    });

    const text = await wfRes.text();
    let parsed: unknown = text;
    try {
      parsed = JSON.parse(text);
    } catch {
      // keep raw text
    }

    if (!wfRes.ok) {
      console.error("WiseFunnel webhook failed", wfRes.status, text);
      return new Response(
        JSON.stringify({ error: "WiseFunnel webhook failed", status: wfRes.status, response: parsed }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    console.log("WiseFunnel lead forwarded", parsed);
    return new Response(
      JSON.stringify({ success: true, wisefunnel: parsed }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("send-to-wisefunnel error", error);
    return new Response(
      JSON.stringify({ error: String((error as Error)?.message ?? error) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
