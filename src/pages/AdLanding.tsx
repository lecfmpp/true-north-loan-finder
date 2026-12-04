import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { ArrowRight, Check, X } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import { AD_LANDINGS } from "@/data/adLandings";

const FIT = ["$20K+ monthly revenue", "6+ months in business", "Business bank account"];
const NOT_FIT = ["Under $20K a month", "Not yet operating", "Personal account or personal expenses"];

const STEPS = [
  { title: "Tell us about your business", text: "Revenue, time operating and what the money is for." },
  { title: "Share your bank statements", text: "Providers review 3 to 6 months of business activity." },
  { title: "Review your offer", text: "See the advance amount, total repayment and remittance terms before you decide." },
];

const FAQ = [
  { q: "Do you lend the money?", a: "No. True North is a broker. We match your business with merchant cash advance providers who make the decision." },
  { q: "What does it cost to apply?", a: "There is no cost to apply. Costs are set by the funding provider and shown before you sign." },
  { q: "What will I need?", a: "3 to 6 months of business bank statements, business registration details and ID for the owners." },
  { q: "Is approval guaranteed?", a: "No. Financing is subject to provider review and approval." },
];

const AdLanding = () => {
  const { slug } = useParams();
  // Keeps gclid, fbclid and utm_* on the way into the estimator.
  const { search } = useLocation();
  const page = AD_LANDINGS.find((p) => p.slug === slug);
  // The phone action bar appears only once the hero button has scrolled away.
  const heroCta = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const el = heroCta.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [slug]);
  if (!page) return <Navigate to="/loan-estimator" replace />;

  const cta = (
    <Link
      to={{ pathname: "/loan-estimator", search }}
      className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-secondary px-8 text-lg font-semibold text-secondary-foreground transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto"
    >
      Check my funding options <ArrowRight className="h-5 w-5" aria-hidden />
    </Link>
  );

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <SEOHead title={page.title} description={page.sub} noindex />
      <header className="bg-primary">
        <div className="mx-auto flex max-w-5xl items-center px-4 py-2">
          <img src="/lovable-uploads/327718f8-3972-44ab-9e0a-0ab928587c31.png" alt="TrueNorth Business Loan" width={160} height={36} className="h-9 w-auto object-contain" />
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-5xl gap-8 px-4 pb-10 pt-5 md:grid-cols-[1.4fr_1fr] md:items-center md:py-20">
          <div>
            <p className="mb-2 text-sm font-semibold text-primary">{page.eyebrow}</p>
            <h1 className="mb-3 text-balance text-[2rem] font-bold leading-[1.1] md:text-5xl">{page.headline}</h1>
            <p className="mb-4 text-base text-muted-foreground md:text-lg">{page.sub}</p>
            <ul className="mb-5 space-y-2 font-semibold" aria-label="Requirements">
              {FIT.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="h-5 w-5 shrink-0 text-secondary" aria-hidden />{item}
                </li>
              ))}
            </ul>
            <div ref={heroCta}>{cta}</div>
            <p className="mt-3 text-sm text-muted-foreground">No cost to apply. We are a broker, not a lender.</p>
          </div>
          {/* Below the button on phones, so the picture never pushes it off the first screen. */}
          <div className="space-y-4">
          {page.image && (
            <img
              src={page.image.src}
              alt={page.image.alt}
              width={960}
              height={720}
              decoding="async"
              className="aspect-[4/3] w-full rounded-xl object-cover"
            />
          )}
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="mb-3 text-lg font-semibold">Not a fit yet</h2>
            <ul className="space-y-3 text-muted-foreground">
              {NOT_FIT.map((item) => (
                <li key={item} className="flex gap-3"><X className="h-5 w-5 shrink-0" aria-hidden />{item}</li>
              ))}
            </ul>
          </div>
          </div>
        </section>

        <section className="border-t border-border bg-card">
          <div className="mx-auto max-w-5xl px-4 py-12">
            <h2 className="mb-6 text-2xl font-semibold">{page.usesTitle}</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {page.uses.map((u) => (
                <div key={u.title}>
                  <h3 className="mb-1 font-semibold">{u.title}</h3>
                  <p className="text-muted-foreground">{u.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-12">
          <h2 className="mb-6 text-2xl font-semibold">How it works</h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="mb-2 block text-2xl font-bold text-secondary">{i + 1}</span>
                <h3 className="mb-1 font-semibold">{s.title}</h3>
                <p className="text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
          {page.showMcaCost && (
            /* LEGAL REVIEW: MCA cost wording and factor example need a lawyer before launch */
            <p className="mt-8 rounded-lg border border-border p-4 text-sm">
              A merchant cash advance is a purchase of future sales, not a bank loan, and usually costs more than one.
              Cost is quoted as a factor rate. Example: $50,000 at a 1.30 factor means $65,000 repaid. Your funding
              provider gives you the exact terms before you sign.
            </p>
          )}
        </section>

        <section className="border-t border-border bg-card">
          <div className="mx-auto max-w-3xl px-4 py-12">
            <h2 className="mb-4 text-2xl font-semibold">Common questions</h2>
            {FAQ.map((f) => (
              <details key={f.q} className="border-b border-border py-4">
                <summary className="cursor-pointer font-semibold">{f.q}</summary>
                <p className="mt-2 text-muted-foreground">{f.a}</p>
              </details>
            ))}
            <div className="mt-8 text-center">{cta}</div>
          </div>
        </section>
      </main>

      {showBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
          {cta}
        </div>
      )}

      <footer className="bg-primary px-4 pb-24 pt-8 text-sm md:pb-8 text-primary-foreground/80">
        <div className="mx-auto max-w-5xl space-y-3">
          <p>
            True North Business Loan is a business financing broker. We are not a lender. There is no cost to apply.
            Financing is subject to provider approval; costs and terms are set by the funding provider and shown before you sign.
          </p>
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

export default AdLanding;
