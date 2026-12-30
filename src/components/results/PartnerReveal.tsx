import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { STATEMENT_MONTHS } from "@/lib/partnerMatch";
import { FINE, PRIMARY, TITLE } from "@/components/funnel/ui";

// PENDING CLARIO before publishing:
//  1. written authorisation for their name and logo (their Terms require it);
//  2. TIMELINE (from their Terms 4.5) and the number of statement months;
//  3. the financing count below (their figure, dated November 10, 2026).
const NEXT_STEP = "Send your bank statements today so the review can start.";
const TIMELINE =
  "Clario's stated timeline: initial review in 2–4 hours once your file is in; credit decision in 24–48 hours. Timelines vary.";

// Shown inside the footer's "?" panel.
export const PARTNER_DETAILS = (
  <>
    <p>Clario Capital: merchant cash advance funding for Canadian small businesses, based in Vancouver. 295+ financings closed.*</p>
    <p>{TIMELINE}</p>
    <p>True North may be paid by the partner.</p>
    <p>*Reported by Clario Capital as of November 10, 2026.</p>
  </>
);

export const PartnerLogo = ({ className = "h-8" }: { className?: string }) => (
  <img src="/partners/clario-capital.svg" alt="Clario Capital" width={202} height={30} className={`mx-auto w-auto ${className}`} />
);

const PartnerReveal = ({ firstName, onStart }: { firstName: string; onStart: () => void }) => (
  <section className="text-center animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none">
    <p className="mx-auto mb-3 flex w-fit items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-sm font-medium text-primary">
      <Check className="h-4 w-4 text-secondary" aria-hidden="true" />
      Initial requirements met
    </p>
    <h1 className={TITLE}>{firstName ? `${firstName}, your` : "Your"} suggested funding partner</h1>

    <div className="mt-6 rounded-2xl border bg-card p-5">
      <PartnerLogo />
      <p className="mt-4 text-base font-medium text-foreground">{NEXT_STEP}</p>
      <Button type="button" onClick={onStart} className={`mt-4 ${PRIMARY}`}>
        Start my application
      </Button>
      <p className={`mt-3 ${FINE}`}>2 short steps. Have {STATEMENT_MONTHS} of business bank statements ready.</p>
    </div>

  </section>
);

export default PartnerReveal;
