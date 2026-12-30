import { ChangeEvent, FormEvent, InputHTMLAttributes, ReactNode, forwardRef, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Check, Mail, MessageSquare, Users, X } from "lucide-react";
import CalBooking from "@/components/CalBooking";
import SEOHead from "@/components/SEOHead";
import VideoEmbed from "@/components/VideoEmbed";
import { isTestMode, loadBrokerTracking, sendBrokerLead } from "@/lib/brokerLead";
import { formatPhone, isEmail, normalizePhone, suggestEmail } from "@/lib/contactFormat";
import { trackEvent as sendEvent } from "@/lib/tracking";

// ---- Settings ---------------------------------------------------------------
// Sales video: a YouTube or Vimeo link, or a file in /public ("/videos/vsl.mp4").
// While empty, visitors see the page without a video frame.
const VSL_URL = "/videos/broker-leads-vsl.mp4";
const VSL_POSTER = "/videos/broker-leads-vsl.jpg";
const CAL_LINK = "leandro-campos-wisefunnel/15min";
const FUNDING_RATE = 0.15;
const LEAD_COST = { min: 100, max: 150, start: 100 };

// ---- Copy -------------------------------------------------------------------
const PROOF = ["Exclusive to you", "Email and phone verified", "Delivered in seconds"];

// Brokers with no leads today are not asked whether those leads are qualified.
const NO_LEADS = "None yet";

const QUESTIONS = [
  {
    id: "leads_today",
    label: "How many leads do you generate a month today?",
    options: [NO_LEADS, "1 to 50", "51 to 200", "More than 200"],
  },
  {
    id: "qualified",
    label: "Are those leads qualified?",
    options: ["Yes, most", "Some of them", "No"],
  },
  {
    id: "salespeople",
    label: "How many salespeople do you have?",
    options: ["Just me", "2 to 5", "6 to 15", "More than 15"],
  },
  {
    id: "daily_capacity",
    label: "How many new leads can you handle a day?",
    options: ["1 to 5", "6 to 15", "16 to 30", "More than 30"],
  },
];

const LISTS = ["Sold to many brokers at once", "Already called by your competitors", "You compete on who dials first"];
const OURS = [
  "Your own campaign on Google Ads and Meta Ads",
  "Every lead goes to you and nobody else",
  "Your data is never shared with other brokers",
];

const DELIVERY = [
  { icon: Mail, title: "Email", text: "The full lead lands in your inbox." },
  { icon: MessageSquare, title: "SMS", text: "A text to your phone, so you can call right away." },
  { icon: Users, title: "Your CRM", text: "The lead goes straight into the CRM your team already uses." },
];

const FAQ = [
  {
    q: "Are the leads shared with other brokers?",
    a: "No. You have your own campaign, and the leads it brings in go only to you.",
  },
  {
    q: "How much does a lead cost?",
    a: "Leads start at $100 each. We go over your price on the call.",
  },
  {
    q: "What makes a lead qualified?",
    a: "You tell us the lead profile you need and your campaign is built around it. Email and phone are verified before the lead reaches you.",
  },
  {
    q: "What if a lead gave false information?",
    a: "We replace it. We screen every lead first, but if the details turn out to be fake, you get a new lead.",
  },
  {
    q: "How many leads should I start with?",
    a: "We recommend at least 50 leads a month. If you are not sure you can handle that, you can start with a trial of 25. Leads are paid for upfront.",
  },
  {
    q: "How fast do I get each lead?",
    a: "Within seconds of the business owner submitting the form, by email, by SMS or in your CRM.",
  },
  {
    q: "Do you guarantee funded deals?",
    a: "No. Our current clients fund about 15% of their leads on average. Your result depends on how fast you respond, the product you sell and the lead profile you ask for.",
  },
];

const money = (n: number) => `${n < 0 ? "-" : ""}$${Math.abs(Math.round(n)).toLocaleString("en-US")}`;

const buttonClass =
  "inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-secondary px-8 text-lg font-semibold text-secondary-foreground transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto";

// ---- Calculator -------------------------------------------------------------
interface SliderProps {
  id: string;
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

const SliderField = ({ id, label, value, display, min, max, step, onChange }: SliderProps) => (
  <div>
    <div className="mb-2 flex items-baseline justify-between gap-4">
      <label htmlFor={id} className="font-semibold">{label}</label>
      <output htmlFor={id} className="shrink-0 text-xl font-bold tabular-nums">{display}</output>
    </div>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-valuetext={display}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-11 w-full cursor-pointer accent-secondary"
    />
  </div>
);

const Calculator = () => {
  const [leads, setLeads] = useState(50);
  const [cost, setCost] = useState(LEAD_COST.start);
  const [commission, setCommission] = useState(3500);

  // Whole deals only. Rounded first because 0.15 is not exact in floating point.
  const funded = Math.floor(Number((leads * FUNDING_RATE).toFixed(4)));
  const spend = leads * cost;
  const earned = funded * commission;

  return (
    <div className="grid overflow-hidden rounded-xl border border-border bg-card md:grid-cols-2">
      <div className="space-y-6 p-6 md:p-8">
        <SliderField id="calc-leads" label="Leads a month" value={leads} display={String(leads)} min={25} max={300} step={5} onChange={setLeads} />
        <SliderField id="calc-cost" label="Cost per lead" value={cost} display={money(cost)} min={LEAD_COST.min} max={LEAD_COST.max} step={5} onChange={setCost} />
        <SliderField id="calc-commission" label="Your average commission per deal" value={commission} display={money(commission)} min={500} max={15000} step={250} onChange={setCommission} />
      </div>
      <div className="bg-primary p-6 text-primary-foreground md:p-8" aria-live="polite">
        <p className="font-semibold">Left after paying for leads</p>
        <p className="mb-6 text-5xl font-bold tabular-nums">{money(earned - spend)}<span className="text-lg font-semibold"> a month</span></p>
        <dl className="space-y-3 border-t border-primary-foreground/25 pt-5">
          {[
            ["Funded deals (15% of leads)", String(funded)],
            ["Commission earned", money(earned)],
            ["Cost of leads", money(spend)],
            ["Lead cost per funded deal", money(spend / funded)],
          ].map(([term, value]) => (
            <div key={term} className="flex justify-between gap-4">
              <dt>{term}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
};

// ---- Booking ----------------------------------------------------------------
interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: ReactNode;
}

const Field = forwardRef<HTMLInputElement, FieldProps>(({ id, label, error, ...input }, ref) => (
  <div>
    <label htmlFor={id} className="mb-2 block font-semibold">{label}</label>
    <input
      ref={ref}
      id={id}
      required
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      className="min-h-[48px] w-full rounded-lg border border-input bg-background px-4 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary aria-[invalid=true]:border-destructive"
      {...input}
    />
    {error && <div id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium text-destructive">{error}</div>}
  </div>
));
Field.displayName = "Field";

type Contact = "name" | "email" | "phone";
const CONTACT_CHECKS: Record<Contact, (value: string) => string | null> = {
  name: (v) => (v.trim() ? null : "Enter your name."),
  email: (v) => (isEmail(v.trim()) ? null : "Enter a full email address, like name@company.ca."),
  phone: (v) => (normalizePhone(v) ? null : "Enter a 10-digit Canadian number, like (416) 555-0123."),
};

const adTags = () => window as unknown as Record<"fbq" | "gtag", ((...args: unknown[]) => void) | undefined>;

const Booking = () => {
  const { search } = useLocation();
  const testMode = isTestMode(search);
  const trackEvent: typeof sendEvent = (...args) => { if (!testMode) sendEvent(...args); };
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Contact, string | null>>>({});
  const [emailHint, setEmailHint] = useState<string | null>(null);
  const emailConfirmed = useRef("");
  const inputs = useRef<Partial<Record<Contact, HTMLInputElement | null>>>({});
  const [step, setStep] = useState(0);
  const leadSent = useRef(false);
  const lastSent = useRef("");
  const booked = useRef(false);
  const moved = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  // One question per screen, then contact details, then the calendar.
  const questions = QUESTIONS.filter((q) => q.id !== "qualified" || answers.leads_today !== NO_LEADS);
  const contactStep = questions.length;
  const question = questions[step];

  const goTo = (next: number) => {
    moved.current = true;
    setStep(next);
  };

  // Moves keyboard and screen-reader users to the new screen, but not on page load.
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
  }, [step]);

  const answer = (id: string, option: string) => {
    const next = { ...answers, [id]: option };
    if (id === "leads_today" && option === NO_LEADS) delete next.qualified;
    setAnswers(next);
    trackEvent("broker_form_step", { step: id, answer: option });
    goTo(step + 1);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = { name: CONTACT_CHECKS.name(name), email: CONTACT_CHECKS.email(email), phone: CONTACT_CHECKS.phone(phone) };
    setErrors(found);
    const wrong = (Object.keys(found) as Contact[]).find((field) => found[field]);
    // A likely typo stops the form once. Sending the same address again confirms it.
    const hint = found.email ? null : suggestEmail(email.trim());
    const askEmail = Boolean(hint) && emailConfirmed.current !== email;
    if (hint) {
      setEmailHint(hint);
      emailConfirmed.current = email;
    }
    if (wrong || askEmail) {
      inputs.current[wrong ?? "email"]?.focus();
      return;
    }
    trackEvent("broker_form_completed", answers);
    // Sent before booking, so brokers who never pick a time are kept too.
    // Sent again only if they went back and changed something.
    const contact = { name: name.trim(), email: email.trim(), phone: normalizePhone(phone) ?? "" };
    const current = JSON.stringify([contact, answers]);
    if (lastSent.current !== current) {
      lastSent.current = current;
      void sendBrokerLead(contact, answers);
    }
    // Custom event on purpose: the standard "Lead" is a business owner looking for a loan.
    // Counted once, even if the broker goes back and changes an answer.
    if (!leadSent.current && !testMode) {
      leadSent.current = true;
      const w = adTags();
      w.fbq?.("trackCustom", "BrokerLead", { content_name: "broker_leads_form" });
      w.gtag?.("event", "broker_lead");
    }
    goTo(contactStep + 1);
  };

  const change = (field: Contact, value: string) => {
    ({ name: setName, email: setEmail, phone: setPhone })[field](value);
    setErrors((prev) => ({ ...prev, [field]: null }));
    if (field === "email") setEmailHint(null);
  };

  // Checks a field when the person leaves it, but does not complain about one still empty.
  const check = (field: Contact, value: string) => {
    if (!value.trim()) return;
    const error = CONTACT_CHECKS[field](value);
    setErrors((prev) => ({ ...prev, [field]: error }));
    if (field === "email") setEmailHint(suggestEmail(value.trim()));
  };

  // Writes the formatted number at once, keeping the cursor after the same digit.
  const typePhone = ({ target }: ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(target.value);
    const after = target.value.slice(target.selectionStart ?? target.value.length).replace(/\D/g, "").length;
    let caret = formatted.length;
    for (let left = after; left > 0 && caret > 0; caret--) if (/\d/.test(formatted[caret - 1])) left--;
    target.value = formatted;
    target.setSelectionRange(caret, caret);
    change("phone", formatted);
  };

  const onBooked = () => {
    if (booked.current) return;
    booked.current = true;
    if (testMode) return;
    const w = adTags();
    w.fbq?.("track", "Schedule", { content_name: "broker_leads_call" });
    w.gtag?.("event", "broker_call_booked");
    trackEvent("broker_call_booked", answers);
  };

  if (step > contactStep) {
    const ad = new URLSearchParams(search).get("utm_content");
    const notes = [
      ...(testMode ? ["TEST"] : []),
      ...questions.map((q) => `${q.label} ${answers[q.id]}`),
      `Phone: ${normalizePhone(phone) ?? phone}`,
      ...(ad ? [`Ad: ${ad}`] : []),
    ].join("\n");
    return (
      <div className="rounded-xl border border-border bg-card p-4 md:p-8">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6">
          <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">Pick a time for your call</h2>
          <button type="button" onClick={() => goTo(0)} className="min-h-[44px] underline">Change my answers</button>
        </div>
        <CalBooking calLink={CAL_LINK} name={name} email={email} notes={notes} onBooked={onBooked} />
        <p className="mt-4 text-sm text-muted-foreground">
          Calendar not loading?{" "}
          <a href={`https://cal.com/${CAL_LINK}`} target="_blank" rel="noreferrer" className="underline">Book on Cal.com</a>
        </p>
      </div>
    );
  }

  const total = contactStep + 1;

  return (
    <div className="rounded-xl border border-border bg-card p-6 md:p-8">
      <div className="mb-6">
        <div className="mb-2 flex min-h-[44px] items-center justify-between gap-4">
          <p className="font-semibold">Book your 15 minute call</p>
          {step > 0 && (
            <button type="button" onClick={() => goTo(step - 1)} className="inline-flex min-h-[44px] items-center gap-1 px-2 underline">
              <ArrowLeft className="h-4 w-4" aria-hidden />Back
            </button>
          )}
        </div>
        <div
          role="progressbar"
          aria-label="Booking progress"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={step + 1}
          className="h-2 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-secondary transition-[width] duration-300" style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>
      </div>

      {/* Fixed minimum height, so the page does not jump between screens. */}
      <div className="min-h-[300px] md:min-h-[240px]">
        {question ? (
          <>
            <h2 ref={heading} tabIndex={-1} className="mb-5 text-2xl font-semibold outline-none">{question.label}</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {question.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={answers[question.id] === option}
                  onClick={() => answer(question.id, option)}
                  className="min-h-[56px] rounded-lg border border-input px-5 text-left text-lg font-medium transition-colors hover:border-primary hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2 ref={heading} tabIndex={-1} className="mb-5 text-2xl font-semibold outline-none">Who is the call with?</h2>
            <div className="grid gap-4 md:grid-cols-3">
              <Field
                ref={(el) => { inputs.current.name = el; }}
                id="broker-name"
                label="Your name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => change("name", e.target.value)}
                error={errors.name}
              />
              <Field
                ref={(el) => { inputs.current.email = el; }}
                id="broker-email"
                label="Work email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="name@company.ca"
                value={email}
                onChange={(e) => change("email", e.target.value)}
                onBlur={(e) => check("email", e.target.value)}
                error={emailHint ? (
                  <>
                    Did you mean{" "}
                    <button type="button" onClick={() => change("email", emailHint)} className="min-h-[44px] break-all text-left underline">{emailHint}</button>?
                  </>
                ) : errors.email}
              />
              <Field
                ref={(el) => { inputs.current.phone = el; }}
                id="broker-phone"
                label="Phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="(416) 555-0123"
                value={phone}
                onChange={typePhone}
                onBlur={(e) => check("phone", e.target.value)}
                error={errors.phone}
              />
            </div>
            <button type="submit" className={`${buttonClass} mt-6`}>See available times</button>
          </form>
        )}
      </div>
    </div>
  );
};

// ---- Page -------------------------------------------------------------------
const BrokerLeads = () => {
  const { hash, search } = useLocation();

  useEffect(loadBrokerTracking, []);

  // Calculator ads link to #calculator. The page loads lazily and ScrollToTop runs first, so scroll here.
  useEffect(() => {
    if (hash !== "#calculator") return;
    const frame = requestAnimationFrame(() => document.getElementById("calculator")?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  const isFile = /\.(mp4|webm)$/i.test(VSL_URL);
  const showVideo = Boolean(VSL_URL) || import.meta.env.DEV;

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <SEOHead
        title="Exclusive Business Loan Leads for Brokers | True North"
        description="Verified business loan leads from your own Google and Meta campaigns. Never shared, delivered in seconds by email, SMS or CRM."
        canonicalUrl="https://truenorthbusinessloan.ca/broker-leads"
        noindex
      />
      {isTestMode(search) && (
        <p role="status" className="bg-foreground px-4 py-2 text-center font-semibold text-background">
          Test mode: this form does not count as a conversion
        </p>
      )}
      <header className="bg-primary">
        <div className="mx-auto flex max-w-5xl items-center px-4 py-2">
          <img src="/lovable-uploads/327718f8-3972-44ab-9e0a-0ab928587c31.png" alt="TrueNorth Business Loan" width={160} height={36} className="h-9 w-auto object-contain" />
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-5xl px-4 pb-8 pt-8 md:pt-14">
          <h1 className="mb-4 max-w-4xl text-balance text-[2rem] font-bold leading-[1.1] md:text-5xl">
            Business loan leads no other broker is calling
          </h1>
          <p className="mb-5 max-w-3xl text-lg text-muted-foreground">
            We run Google and Meta campaigns just for you. Business owners looking for funding fill in the form, and the
            lead reaches you in seconds.
          </p>
          <ul className="flex flex-col gap-2 font-semibold sm:flex-row sm:flex-wrap sm:gap-x-8">
            {PROOF.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="h-5 w-5 shrink-0 text-secondary" aria-hidden />{item}
              </li>
            ))}
          </ul>
          {showVideo && (
            <div className="mt-8 aspect-video w-full overflow-hidden rounded-xl bg-primary">
              {isFile ? (
                <video src={VSL_URL} poster={VSL_POSTER} controls playsInline preload="metadata" className="h-full w-full" />
              ) : (
                <VideoEmbed url={VSL_URL} title="How our broker leads work" />
              )}
            </div>
          )}
        </section>

        <section id="book" className="mx-auto max-w-5xl scroll-mt-4 px-4 pb-14">
          <Booking />
        </section>

        <section className="border-t border-border bg-card">
          <div className="mx-auto max-w-5xl px-4 py-14">
            <h2 className="mb-2 text-3xl font-semibold">This is not a lead list</h2>
            <p className="mb-8 max-w-3xl text-lg text-muted-foreground">
              Each broker gets a separate campaign. The business owner answers your ad, and only you get their details.
            </p>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-border p-6">
                <h3 className="mb-4 text-lg font-semibold">A bought list</h3>
                <ul className="space-y-3 text-muted-foreground">
                  {LISTS.map((item) => (
                    <li key={item} className="flex gap-3"><X className="h-6 w-5 shrink-0" aria-hidden />{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border-2 border-secondary p-6">
                <h3 className="mb-4 text-lg font-semibold">Your True North leads</h3>
                <ul className="space-y-3">
                  {OURS.map((item) => (
                    <li key={item} className="flex gap-3"><Check className="h-6 w-5 shrink-0 text-secondary" aria-hidden />{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="calculator" className="scroll-mt-4 border-t border-border">
          <div className="mx-auto max-w-5xl px-4 py-14">
            <h2 className="mb-2 text-3xl font-semibold">How much could you earn?</h2>
            <p className="mb-8 text-lg text-muted-foreground">Move the sliders to match your business.</p>
            <Calculator />
            <p className="mt-4 text-sm text-muted-foreground">
              The 15% funding rate is an average taken from our current clients. Yours may vary with your response time,
              the type of product you sell and the lead profile you require. This is an estimate, not a promise of income.
            </p>
            <a href="#book" className={`${buttonClass} mt-8`}>Book your call</a>
          </div>
        </section>

        <section className="border-t border-border bg-card">
          <div className="mx-auto max-w-5xl px-4 py-14">
            <h2 className="mb-2 text-3xl font-semibold">Get each lead in seconds</h2>
            <p className="mb-8 text-lg text-muted-foreground">Email and phone are already verified. Choose where the lead goes.</p>
            <div className="grid gap-8 md:grid-cols-3">
              {DELIVERY.map(({ icon: Icon, title, text }) => (
                <div key={title}>
                  <Icon className="mb-3 h-7 w-7 text-secondary" aria-hidden />
                  <h3 className="mb-1 text-lg font-semibold">{title}</h3>
                  <p className="text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-border">
          <div className="mx-auto max-w-5xl px-4 py-14">
            <h2 className="mb-4 text-3xl font-semibold">Common questions</h2>
            {FAQ.map((f) => (
              <details key={f.q} className="border-b border-border py-4">
                <summary className="cursor-pointer text-lg font-semibold">{f.q}</summary>
                <p className="mt-2 max-w-3xl text-muted-foreground">{f.a}</p>
              </details>
            ))}
            <a href="#book" className={`${buttonClass} mt-8`}>Book your call</a>
          </div>
        </section>
      </main>

      <footer className="bg-primary px-4 py-8 text-sm text-primary-foreground/80">
        <div className="mx-auto max-w-5xl space-y-3">
          <p>True North Business Loan is a business financing broker, not a lender. Results vary by broker and are not guaranteed.</p>
          <p>Kitchener, Ontario, Canada · info@truenorthbusinessloan.ca</p>
          <p className="flex gap-4">
            <Link to="/privacy" className="inline-flex min-h-[44px] items-center underline">Privacy</Link>
            <Link to="/terms" className="inline-flex min-h-[44px] items-center underline">Terms</Link>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default BrokerLeads;
