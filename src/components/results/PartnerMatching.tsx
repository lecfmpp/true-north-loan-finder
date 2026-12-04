import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { TEXT_LINK, TITLE } from "@/components/funnel/ui";

// Each line is a criterion meetsPartnerProfile() really checks. No lender is
// shown or described as contacted.
const STEPS = [
  "Monthly sales",
  "Time in business",
  "Business bank account",
  "Use of funds",
  "Open advances or loans",
  "Credit range",
];

const STEP_MS = 350;

const PartnerMatching = ({ onDone }: { onDone: () => void }) => {
  const [done, setDone] = useState(0);
  const total = STEPS.length;

  useEffect(() => {
    const t = setTimeout(
      () => (done >= total ? onDone() : setDone(done + 1)),
      done >= total ? 700 : STEP_MS,
    );
    return () => clearTimeout(t);
  }, [done, onDone, total]);

  return (
    <section className="mx-auto max-w-md py-2 text-left">
      <h1 className={`text-center ${TITLE}`}>Checking your profile</h1>
      <div
        className="mt-5 h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label="Profile check"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
      >
        <div
          className="h-full origin-left bg-secondary transition-transform duration-500 ease-out"
          style={{ transform: `scaleX(${done / total})` }}
        />
      </div>
      <ul className="mt-5 space-y-3" aria-live="polite">
        {STEPS.map((label, i) => (
          <li
            key={label}
            className={`flex items-center gap-3 text-base transition-opacity duration-300 ${i <= done ? "opacity-100" : "opacity-35"}`}
          >
            <span
              className={`flex h-6 w-6 flex-none items-center justify-center rounded-full ${i < done ? "bg-secondary text-white animate-in zoom-in duration-300" : "bg-muted text-muted-foreground"}`}
            >
              {i < done ? <Check className="h-4 w-4" /> : i === done ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            </span>
            {label}
          </li>
        ))}
      </ul>
      <div className="mt-4 text-center">
        <button type="button" onClick={onDone} className={TEXT_LINK}>
          Skip
        </button>
      </div>
    </section>
  );
};

export default PartnerMatching;
