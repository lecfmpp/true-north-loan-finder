import { supabase } from "@/integrations/supabase/client";

// Sends the "complete application" to WiseFunnel (CRM form: "TrueNorth – Complete
// application"). The quiz already sent the "initial application" for the same
// email, so the CRM shows both for one person.
//
// PRIVACY: only business and contact facts are forwarded. SSN, date of birth,
// home address, tax ids and uploaded documents stay in TrueNorth's own database
// and are never sent to the CRM.
type Row = Record<string, unknown>;

const first = (d: Row, ...keys: string[]) => {
  for (const k of keys) {
    const v = d[k];
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  }
  return undefined;
};

export function buildApplicationPayload(kind: "canadian" | "usa", d: Row, applicationId?: string): Row {
  const principal = first(d, "principal_owner_name", "principal_name");
  const email = first(d, "email_address", "principal_email");
  const phone = first(d, "cell_phone", "principal_cell_phone", "business_phone", "telephone_number", "principal_home_phone", "home_phone");
  const docs = Array.isArray(d.document_files) ? d.document_files.length : 0;
  const payload: Row = {
    name: principal,
    email,
    phone,
    stage: "complete_application",
    application_type: kind,
    application_id: applicationId,
    quiz_response_id: d.quiz_response_id,
    legal_business_name: first(d, "legal_business_name", "legal_corporation_name"),
    dba_name: first(d, "dba_name"),
    business_address: first(d, "physical_address"),
    city: first(d, "city"),
    province_state: first(d, "state"),
    postal_code: first(d, "zip"),
    entity_type: first(d, "type_of_entity", "entity_type"),
    business_start_date: first(d, "business_start_date"),
    date_incorporated: first(d, "date_incorporated"),
    number_of_locations: first(d, "number_of_locations"),
    property_type: first(d, "business_property_type"),
    annual_gross_sales: first(d, "annual_gross_sales"),
    amount_requested: first(d, "amount_requested", "loan_amount_requested"),
    use_of_funds: first(d, "use_of_funds"),
    existing_advance: first(d, "existing_advance"),
    principal_name: principal,
    principal_title: first(d, "principal_title"),
    ownership_percentage: first(d, "ownership_percentage", "principal_ownership_percentage"),
    website: first(d, "website"),
    documents_uploaded: docs,
    consent_accepted_at: first(d, "consent_accepted_at"),
    consent_text: first(d, "consent_text"),
  };
  return Object.fromEntries(Object.entries(payload).filter(([, v]) => v !== undefined && v !== null));
}

/** Never throws: a CRM hiccup must not break the application flow. */
export async function sendApplicationToWisefunnel(kind: "canadian" | "usa", submission: Row, applicationId?: string) {
  try {
    const body = buildApplicationPayload(kind, submission, applicationId);
    if (!body.email) return;
    await supabase.functions.invoke("send-to-wisefunnel", { body: { ...body, form: "application" } });
  } catch (e) {
    console.error("Failed to forward application to WiseFunnel:", e);
  }
}
