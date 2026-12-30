// Everything the quiz already collected, mapped onto the application forms so
// the applicant confirms instead of retyping. Used by the Canadian and the US
// application pages.
export const QUIZ_PREFILL_COLUMNS =
  "founding_year, founding_month, founding_day, loan_amount, monthly_revenue, use_of_funds, company_name, city_province, phone, name, country";

export interface QuizPrefillRow {
  founding_year?: number | null; founding_month?: number | null; founding_day?: number | null;
  loan_amount?: number | null; monthly_revenue?: number | null; use_of_funds?: string | null;
  company_name?: string | null; city_province?: string | null; phone?: string | null;
  name?: string | null; country?: string | null;
}

const PROVINCES: Record<string, string> = {
  "alberta": "AB", "british columbia": "BC", "manitoba": "MB", "new brunswick": "NB",
  "newfoundland and labrador": "NL", "northwest territories": "NT", "nova scotia": "NS", "nunavut": "NU",
  "ontario": "ON", "prince edward island": "PE", "quebec": "QC", "saskatchewan": "SK", "yukon": "YT",
};
const US_STATES: Record<string, string> = {
  "alabama": "AL", "alaska": "AK", "arizona": "AZ", "arkansas": "AR", "california": "CA", "colorado": "CO",
  "connecticut": "CT", "delaware": "DE", "florida": "FL", "georgia": "GA", "hawaii": "HI", "idaho": "ID",
  "illinois": "IL", "indiana": "IN", "iowa": "IA", "kansas": "KS", "kentucky": "KY", "louisiana": "LA",
  "maine": "ME", "maryland": "MD", "massachusetts": "MA", "michigan": "MI", "minnesota": "MN",
  "mississippi": "MS", "missouri": "MO", "montana": "MT", "nebraska": "NE", "nevada": "NV",
  "new hampshire": "NH", "new jersey": "NJ", "new mexico": "NM", "new york": "NY", "north carolina": "NC",
  "north dakota": "ND", "ohio": "OH", "oklahoma": "OK", "oregon": "OR", "pennsylvania": "PA",
  "rhode island": "RI", "south carolina": "SC", "south dakota": "SD", "tennessee": "TN", "texas": "TX",
  "utah": "UT", "vermont": "VT", "virginia": "VA", "washington": "WA", "west virginia": "WV",
  "wisconsin": "WI", "wyoming": "WY",
};
const USE_OF_FUNDS: Record<string, string> = {
  equipment: "Equipment & machinery",
  inventory: "Inventory & stock",
  expansion: "Business expansion",
  "working-capital": "Working capital",
  "real-estate": "Real estate",
  other: "Other",
};

/** "Ontario" -> "ON" (Canada) / "Texas" -> "TX" (US); "" when unknown. */
export const stateCode = (name?: string | null, country: "CA" | "US" = "CA"): string => {
  const n = String(name || "").trim().toLowerCase();
  if (!n) return "";
  const table = country === "CA" ? PROVINCES : US_STATES;
  if (table[n]) return table[n];
  const code = n.toUpperCase();
  return Object.values(table).includes(code) ? code : "";
};

export const formatPhone = (value?: string | null): string => {
  const d = String(value || "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  if (d.length !== 10) return String(value || "");
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
};

/**
 * Fields to fill from the quiz, only where the applicant has not typed
 * anything yet. `country` decides how the province/state name becomes a code.
 */
export function quizPrefillUpdates(
  quiz: QuizPrefillRow,
  current: Record<string, unknown>,
  country: "CA" | "US",
): Record<string, string> {
  const out: Record<string, string> = {};
  const empty = (k: string) => !String(current[k] ?? "").trim();
  if (empty("business_start_date") && quiz.founding_year) {
    const m = quiz.founding_month || 1, d = quiz.founding_day || 1;
    out.business_start_date = `${quiz.founding_year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }
  if (empty("amount_requested") && quiz.loan_amount) out.amount_requested = String(quiz.loan_amount);
  if (empty("annual_gross_sales") && quiz.monthly_revenue) out.annual_gross_sales = String(Number(quiz.monthly_revenue) * 12);
  if (empty("use_of_funds") && quiz.use_of_funds) out.use_of_funds = USE_OF_FUNDS[quiz.use_of_funds] || quiz.use_of_funds;
  if (empty("legal_business_name") && quiz.company_name) out.legal_business_name = quiz.company_name;
  if (empty("principal_owner_name") && quiz.name) out.principal_owner_name = quiz.name;
  if (empty("state")) {
    const code = stateCode(quiz.city_province, country);
    if (code) out.state = code;
  }
  // The quiz phone was confirmed by SMS: use it for both the business and the cell line.
  if (quiz.phone) {
    if (empty("business_phone")) out.business_phone = formatPhone(quiz.phone);
    if (empty("cell_phone")) out.cell_phone = formatPhone(quiz.phone);
  }
  return out;
}
