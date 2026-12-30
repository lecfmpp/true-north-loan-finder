import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { CircleHelp } from "lucide-react";
import { cn } from "@/lib/utils";
import { FINE } from "./ui";

// Replaces the site footer inside the funnel: no navigation to leave by. One short
// line stays visible; the full disclosures open from the "?" link.
// LEGAL REVIEW: confirm the MCA cost disclosure and screen terms may be collapsed
// (the main site's Footer.tsx shows them without a click).
const FunnelFooter = ({ details, className }: { details?: ReactNode; className?: string }) => (
  <footer className={cn("border-t px-5 py-3 text-center", className)}>
    <div className={cn("mx-auto max-w-md", FINE)}>
      <p>We're a broker, not a lender. Not an approval or offer.</p>
      <details className="group">
        <summary className="mx-auto flex min-h-[44px] w-fit cursor-pointer list-none items-center gap-1.5 underline underline-offset-4 [&::-webkit-details-marker]:hidden">
          <CircleHelp className="h-4 w-4" aria-hidden="true" />
          Understand the terms before you apply
        </summary>
        <div className="space-y-2 pb-2 text-left">
          {details}
          <p>
            True North Business Loan is a business financing broker. We are not a lender. Financing is subject to
            lender approval; approval, rates and terms depend on the funding source and your business. No cost to apply.
          </p>
          <p>
            A merchant cash advance is a purchase of future sales, not a bank loan, and usually costs more than one.
            Cost is quoted as a factor rate. Example: $50,000 at a 1.30 factor means $65,000 repaid. Your lender
            provides the exact terms before you sign.
          </p>
        </div>
      </details>
      <p className="flex flex-wrap justify-center gap-x-4">
        <Link to="/privacy" className="py-2 underline underline-offset-4">Privacy Policy</Link>
        <Link to="/terms" className="py-2 underline underline-offset-4">Terms of Service</Link>
        <a href="mailto:info@truenorthbusinessloan.ca" className="py-2 underline underline-offset-4">Contact us</a>
      </p>
    </div>
  </footer>
);

export default FunnelFooter;
