// Who gets to see the partner presentation on /results.
// Canadian business, CA$20K+/month in sales, 6+ months, business bank account,
// credit 450+, at most one open advance or loan.
// PENDING CLARIO: every constant below, until they confirm it in writing.

export interface MatchProfile {
  responseId: string;
  country: string;
  monthlyRevenue: number;
  timeInBusiness: string;
  bankAccountType: string;
  creditScore: string;
  useOfFunds: string;
  openPositions: string;
  province: string;
}

const MIN_MONTHLY_REVENUE = 20000; // Clario publishes $10K+; ads target $20K+
const OK_TIME_IN_BUSINESS = ["6-12", "1-2", "2-5", "5+"];
const OK_CREDIT = ["700+", "600-699", "450-599"]; // "unsure" goes to review
const OK_USE_OF_FUNDS = ["working-capital", "inventory", "expansion", "equipment"];
const OK_OPEN_POSITIONS = ["0", "1"];
export const STATEMENT_MONTHS = "3 to 6 months";

export function meetsPartnerProfile(p: MatchProfile | null): p is MatchProfile {
  return (
    !!p &&
    p.country === "CA" &&
    p.monthlyRevenue >= MIN_MONTHLY_REVENUE &&
    OK_TIME_IN_BUSINESS.includes(p.timeInBusiness) &&
    p.bankAccountType === "business" &&
    OK_CREDIT.includes(p.creditScore) &&
    OK_USE_OF_FUNDS.includes(p.useOfFunds) &&
    OK_OPEN_POSITIONS.includes(p.openPositions)
  );
}

// The anon visitor cannot read quiz_responses back (RLS), so the quiz hands the
// answers to the results page through sessionStorage. No contact data in here.
const KEY = "tn_match_profile";

export function saveMatchProfile(profile: MatchProfile): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    /* storage blocked: the results page keeps the standard flow */
  }
}

export function readMatchProfile(responseId: string): MatchProfile | null {
  try {
    const p = JSON.parse(sessionStorage.getItem(KEY) || "null") as MatchProfile | null;
    return p && p.responseId === responseId ? p : null;
  } catch {
    return null;
  }
}
