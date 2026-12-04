import { Checkbox } from "@/components/ui/checkbox";
import { Link } from "react-router-dom";
import { FINE } from "./ui";

// LEGAL REVIEW REQUIRED: consent wording not yet checked by a lawyer (CASL / PIPEDA / Law 25).
export const CONSENT_TEXT =
  "I agree that True North Business Loan may contact me by phone, text or email about my request, and share my information with Clario Capital or another funding partner to assess it. True North is a broker and may be paid by the partner. I can withdraw consent at any time.";

const Consent = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
  <div className="flex items-start gap-3 text-left">
    <Checkbox id="consent" checked={checked} onCheckedChange={(v) => onChange(v === true)} className="mt-0.5 h-5 w-5" />
    <div className={FINE}>
      <label htmlFor="consent">{CONSENT_TEXT}</label>{" "}
      <Link to="/privacy" target="_blank" className="underline underline-offset-2">Privacy Policy</Link>
    </div>
  </div>
);

export default Consent;
