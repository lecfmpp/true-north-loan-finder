// Download all documents of one application as a single .zip.
// Link format (put in the WiseFunnel CRM by send-to-wisefunnel):
//   <project>/functions/v1/application-documents-zip?id=<application uuid>&k=<hmac>
// k = HMAC-SHA256(service role key, application id), hex. Without the right k
// nothing is returned, so the link is a capability: share it only with people
// who may see the documents. Deploy with --no-verify-jwt.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.5";
import { zipSync } from "https://esm.sh/fflate@0.8.2";

const BUCKET = "application-documents";
const TABLES = ["canadian_applications", "usa_applications_simplified"];

export async function sign(id: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(id));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const safeEqual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};

const text = (msg: string, status: number) =>
  new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const id = url.searchParams.get("id") || "";
  const k = url.searchParams.get("k") || "";
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return text("Server configuration error", 500);
  if (!/^[0-9a-f-]{36}$/i.test(id) || !k) return text("Not found", 404);
  if (!safeEqual(await sign(id, serviceKey), k)) return text("Not found", 404);

  const db = createClient(supabaseUrl, serviceKey);
  let files: string[] = [];
  for (const t of TABLES) {
    const { data } = await db.from(t).select("document_files").eq("id", id).maybeSingle();
    if (data) { files = Array.isArray(data.document_files) ? data.document_files : []; break; }
  }
  if (!files.length) return text("No documents for this application", 404);

  const entries: Record<string, Uint8Array> = {};
  const used = new Set<string>();
  let n = 0;
  for (const raw of files) {
    const path = String(raw).replace(/^\/+/, "").replace(/^.*\/application-documents\//, "");
    const { data, error } = await db.storage.from(BUCKET).download(path);
    if (error || !data) { console.error("download failed", path, error?.message); continue; }
    n++;
    // file names are random; keep the extension and number them
    const ext = path.includes(".") ? path.split(".").pop() : "bin";
    let name = `document-${n}.${ext}`;
    while (used.has(name)) name = `document-${n}-${used.size}.${ext}`;
    used.add(name);
    entries[name] = new Uint8Array(await data.arrayBuffer());
  }
  if (!n) return text("Documents could not be read", 502);

  // already-compressed formats (pdf/jpg/png) gain little; store them as is
  const zip = zipSync(entries, { level: 0 });
  return new Response(zip, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="application-${id.slice(0, 8)}-documents.zip"`,
      "Cache-Control": "no-store",
    },
  });
});
