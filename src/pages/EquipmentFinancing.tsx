import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";

const URL = "https://truenorthbusinessloan.ca/equipment-financing/";
const IMG = "/blog-images/business-equipment-financing-forklift-workshop";
const OG_IMAGE = "https://truenorthbusinessloan.ca/blog-images/business-equipment-financing-canada.png";

// Every outside figure on this page comes from one of these, opened on 2027-01-01.
const SOURCES = {
  bdc: "https://www.bdc.ca/en/financing/equipment-loan",
  csbfp:
    "https://ised-isde.canada.ca/site/canada-small-business-financing-program/en/canada-small-business-financing-program/find-loan-your-small-business/helping-small-businesses-get-loans",
  prime: "https://www.bankofcanada.ca/rates/banking-and-financial-statistics/posted-interest-rates-offered-by-chartered-banks/",
  cra: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4002/t4002-10.html",
};

const linkClass = "font-medium text-primary underline decoration-secondary decoration-2 underline-offset-4 hover:decoration-primary";
const bodyClass = "font-serif text-[17px] leading-[1.7] text-foreground/85";
const h2Class = "scroll-mt-24 text-2xl md:text-3xl font-bold font-sans text-primary leading-tight mt-14 mb-4";

const In = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className={linkClass}>{children}</Link>
);
const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} className={linkClass} target="_blank" rel="noopener">{children}</a>
);

const toc = [
  ["how-it-works", "How it works"],
  ["rates", "Rates"],
  ["payments", "Monthly payments"],
  ["options", "Loan, lease or CSBFP"],
  ["qualify", "How to qualify"],
  ["new-business", "New businesses"],
  ["equipment", "What you can finance"],
  ["apply", "How to apply"],
  ["faq", "Questions"],
];

// Standard loan formula, 9% a year, monthly payments, no down payment or fees.
const payments = [
  ["$25,000", "$795", "$519", "$402"],
  ["$50,000", "$1,590", "$1,038", "$804"],
  ["$100,000", "$3,180", "$2,076", "$1,609"],
  ["$250,000", "$7,950", "$5,190", "$4,022"],
];

const options = [
  {
    title: "Equipment loan",
    rows: [
      ["Who owns it", "You, from day one"],
      ["Best for", "Machines and vehicles you will keep for years"],
      ["Watch for", "Down payment, fees and early-payout terms"],
    ],
  },
  {
    title: "Equipment lease",
    rows: [
      ["Who owns it", "The leasing company, until any buyout"],
      ["Best for", "Equipment you plan to replace often"],
      ["Watch for", "The buyout price and the rate inside the payment"],
    ],
  },
  {
    title: "CSBFP loan",
    rows: [
      ["Who owns it", "You; the lender takes security on the equipment"],
      ["Best for", "Start-ups and businesses with revenue of $10 million or less"],
      ["Watch for", "A 2% registration fee, and farms are not eligible"],
    ],
  },
];

const checklist = [
  "A business bank account",
  "6 months or more in business",
  "$10,000 or more in monthly revenue",
  "A quote or invoice for the equipment",
  "Recent bank statements and financial statements",
  "For used equipment: age, hours or mileage, serial number and service records",
];

const equipment: { title: string; text: string; link?: { to: string; text: string } }[] = [
  {
    title: "Trucks and trailers",
    text: "Highway tractors, box trucks, delivery vans and trailers.",
    link: { to: "/transportation/", text: "Transportation financing" },
  },
  {
    title: "Production machinery",
    text: "CNC machines, packaging lines, forklifts and shop tools.",
    link: { to: "/manufacturing/", text: "Manufacturing financing" },
  },
  {
    title: "Construction equipment",
    text: "Excavators, skid steers, loaders and attachments.",
    link: {
      to: "/blog/construction-business-loans-in-canada-funding-crews-gear-and-gaps/",
      text: "Construction business loans",
    },
  },
  {
    title: "Restaurant and retail",
    text: "Ovens, refrigeration, display cases and point-of-sale systems.",
    link: {
      to: "/blog/restaurant-business-loans-in-canada-what-lenders-look-for/",
      text: "Restaurant business loans",
    },
  },
  {
    title: "Medical and dental",
    text: "Exam, imaging, treatment and lab equipment.",
    link: {
      to: "/blog/medical-practice-financing-in-canada-equipment-and-expansion/",
      text: "Medical practice financing",
    },
  },
  { title: "Computers and office", text: "Computers, servers, software and furniture." },
];

const steps = [
  ["Get a written quote", "Ask the seller for the price, model, year and serial number. Add delivery, installation and training."],
  ["Apply once", "The loan estimator takes about 60 seconds and matches your business with lenders in our network."],
  ["Compare the full cost", "Put the rate, fees, term and total paid side by side. A low payment can hide a long term."],
  ["Sign and buy", "Lenders often decide in 24 to 48 hours. The lender sets the final terms and the funding date."],
];

const faqs: { q: string; a: string; link?: { to: string; text: string } }[] = [
  {
    q: "What is a good interest rate for an equipment loan in Canada?",
    a: "There is no single answer, because lenders price each file. One public yardstick is the Canada Small Business Financing Program: its floating-rate term loans cannot cost more than the lender's prime rate plus 3%. Compare each offer with that level. If it is well above, ask the lender why, and check the fees and total cost.",
  },
  {
    q: "Is it hard to get equipment financing?",
    a: "It is often easier than an unsecured loan, because the equipment secures the debt. Lenders still check your revenue, time in business and credit, and approval is never guaranteed.",
  },
  {
    q: "Can I finance used equipment in Canada?",
    a: "Yes. BDC and the Canada Small Business Financing Program both cover new and used equipment. Lenders usually want to know the age, condition and resale value.",
    link: { to: "/blog/used-vs-new-equipment-which-one-lenders-prefer-to-finance/", text: "Compare used and new equipment" },
  },
  {
    q: "Do I need a down payment?",
    a: "Sometimes. It depends on the lender, the equipment and your risk profile. BDC, for example, says it may finance up to 125% of the purchase price to cover costs such as shipping, installation and training, but may also ask for a down payment in some cases.",
  },
  {
    q: "Can I get an equipment loan with bad credit?",
    a: "It is possible, since the equipment adds security, but expect fewer offers and a higher cost. Strong revenue, a larger down payment and equipment that holds its value all help.",
    link: { to: "/blog/how-to-get-a-business-loan-with-bad-credit-in-canada/", text: "Read about business loans with bad credit" },
  },
  {
    q: "Can I get an equipment loan for 10 years?",
    a: "Yes, with some lenders. BDC lists up to 12 years to repay its equipment loan. A term longer than the equipment's useful life is risky: you could still be paying for a machine you no longer use.",
  },
  {
    q: "Is financed equipment tax deductible?",
    a: "If you buy, you generally claim capital cost allowance (CCA) each year, plus the loan interest. The Canada Revenue Agency lists common rates of 20% for Class 8 equipment, 30% for trucks and tractors in Class 10, and 55% for computers in Class 50. Ask your accountant which class and first-year rules apply to you.",
  },
];

const TABLE_CELL = "px-3 py-3 sm:px-4 text-left";

const EquipmentFinancing = () => (
  <div className="min-h-screen bg-background">
    <SEOHead
      title="Equipment Financing Canada: Rates, Payments, How to Qualify"
      description="Business equipment financing in Canada from $5K to $800K. See how rates work, sample monthly payments, loan vs lease, and what lenders ask for."
      canonicalUrl={URL}
      ogImage={OG_IMAGE}
      keywords={["equipment financing canada", "business equipment financing", "equipment loan canada", "equipment financing rates canada", "machinery financing canada"]}
      structuredData={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebPage",
            "@id": `${URL}#webpage`,
            url: URL,
            name: "Business Equipment Financing in Canada",
            inLanguage: "en-CA",
            dateModified: "2027-01-01",
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: `https://truenorthbusinessloan.ca${IMG}-1600.webp`,
              caption: "Forklift moving timber in a carpentry workshop",
              creditText: "Pickawood / Unsplash",
            },
          },
          {
            "@type": "Service",
            name: "Equipment Financing",
            serviceType: "Business equipment financing",
            url: URL,
            description: "Matching Canadian businesses with lenders for equipment financing from $5,000 to $800,000.",
            areaServed: { "@type": "Country", name: "Canada" },
            provider: { "@type": "Organization", name: "True North Business Loan", url: "https://truenorthbusinessloan.ca/" },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://truenorthbusinessloan.ca/" },
              { "@type": "ListItem", position: 2, name: "Equipment Financing", item: URL },
            ],
          },
          {
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ],
      }}
    />
    <Header />

    <main>
      <section className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-10 lg:py-16">
        <div className="mx-auto max-w-6xl px-5">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-foreground/70">
            <Link to="/" className="underline underline-offset-4">Home</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span aria-current="page">Equipment Financing</span>
          </nav>
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <div>
              <h1 className="mb-5 font-sans text-4xl font-bold leading-[1.15] text-primary lg:text-5xl">
                Business Equipment Financing in Canada
              </h1>
              <p className="mb-6 font-serif text-lg leading-[1.7] text-foreground/85">
                Equipment financing lets you buy machinery, vehicles or technology and pay for it over time, with the
                equipment as security. Lenders in our network offer $5K to $800K and often decide in 24 to 48 hours.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button asChild variant="cta" size="xl">
                  <Link to="/loan-estimator/">See my equipment loan options</Link>
                </Button>
                <Button asChild variant="outline" size="xl">
                  <a href="#payments">See sample payments</a>
                </Button>
              </div>
              <p className="mt-4 text-sm text-foreground/70">Takes about 60 seconds. Approval depends on the lender.</p>
            </div>
            <figure>
              <img
                src={`${IMG}-1024.webp`}
                srcSet={`${IMG}-640.webp 640w, ${IMG}-1024.webp 1024w, ${IMG}-1600.webp 1600w`}
                sizes="(min-width: 1024px) 540px, 100vw"
                width={1024}
                height={576}
                alt="Orange forklift moving timber in a carpentry workshop"
                className="h-auto w-full rounded-xl shadow-[var(--shadow-card)]"
              />
              <figcaption className="mt-2 text-xs text-foreground/70">Photo: Pickawood / Unsplash</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[44rem] px-5 pb-16">
        <nav aria-label="On this page" className="mt-10 rounded-xl border border-border bg-muted/40 p-5">
          <p className="mb-3 font-sans font-semibold text-primary">On this page</p>
          <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {toc.map(([id, label]) => (
              <li key={id}><a href={`#${id}`} className={linkClass}>{label}</a></li>
            ))}
          </ul>
        </nav>

        <h2 id="how-it-works" className={h2Class}>How does equipment financing work in Canada?</h2>
        <p className={bodyClass}>
          A lender pays for the equipment and you repay it in regular payments over a set term. The equipment secures
          the loan, so the lender can take it back if you stop paying.
        </p>
        <p className={`${bodyClass} mt-4`}>
          That security is why equipment loans are often easier to get than unsecured loans. It also keeps your cash
          free for payroll, inventory and slow months.
        </p>

        <h2 id="rates" className={h2Class}>What are equipment financing rates in Canada?</h2>
        <p className={bodyClass}>
          Lenders set the rate file by file, based on your credit, revenue, time in business and the equipment itself.
          No honest page can promise you one number. These public figures help you judge an offer:
        </p>
        <dl className="my-6 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col-reverse justify-end rounded-xl border border-border border-l-4 border-l-secondary p-5">
            <dt className="mt-1 text-[15px] leading-relaxed text-foreground/85">
              Prime rate published by the <Out href={SOURCES.prime}>Bank of Canada</Out> for December 30, 2026. Each
              lender sets its own prime.
            </dt>
            <dd className="font-sans text-3xl font-bold text-primary">4.95%</dd>
          </div>
          <div className="flex flex-col-reverse justify-end rounded-xl border border-border border-l-4 border-l-[#efab4d] p-5">
            <dt className="mt-1 text-[15px] leading-relaxed text-foreground/85">
              The most a lender can charge on a floating-rate term loan under the{" "}
              <Out href={SOURCES.csbfp}>Canada Small Business Financing Program</Out>. At a 4.95% prime, that is 7.95%.
            </dt>
            <dd className="font-sans text-3xl font-bold text-primary">Prime + 3%</dd>
          </div>
        </dl>
        <p className={bodyClass}>
          Loans outside that program have no such cap and can cost more. Ask each lender for the annual rate, every fee
          and the total you will repay. Our guide to{" "}
          <In to="/blog/the-fees-behind-a-business-loan-what-the-rate-does-not-tell-you/">business loan fees</In> lists
          the charges to look for.
        </p>

        <h2 id="payments" className={h2Class}>How much are the monthly payments?</h2>
        <p className={bodyClass}>
          Financing $100,000 over five years costs about $2,076 a month at a 9% rate. A longer term lowers the payment
          but adds interest: about $24,550 over five years, against $35,150 over seven.
        </p>
        <div className="my-6 overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-[15px]">
            <caption className="sr-only">Example monthly payments at a 9% annual rate</caption>
            <thead className="bg-primary text-primary-foreground">
              <tr>
                {["Amount", "3 years", "5 years", "7 years"].map((h) => (
                  <th key={h} scope="col" className={`${TABLE_CELL} font-semibold`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map(([amount, ...cells]) => (
                <tr key={amount} className="border-t border-border even:bg-muted/40">
                  <th scope="row" className={`${TABLE_CELL} font-semibold text-primary`}>{amount}</th>
                  {cells.map((c, i) => <td key={i} className={TABLE_CELL}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed text-foreground/70">
          Example only, not a quote. Assumes a fixed 9% annual rate, equal monthly payments, no down payment, no fees
          and no sales tax. Rounded to the nearest dollar.
        </p>

        <h2 id="options" className={h2Class}>Should you choose a loan, a lease or the CSBFP?</h2>
        <p className={bodyClass}>
          Choose a loan for equipment you will keep, and a lease for equipment you will replace often. Ask your
          bank about the Canada Small Business Financing Program (CSBFP) too, especially if you are a start-up.
        </p>
        <div className="my-6 grid gap-4 md:grid-cols-3 lg:-mx-24">
          {options.map((o) => (
            <div key={o.title} className="rounded-xl border border-border border-t-4 border-t-secondary p-5">
              <h3 className="mb-3 font-sans text-lg font-semibold text-primary">{o.title}</h3>
              <dl className="space-y-3 text-[15px] leading-relaxed">
                {o.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-semibold text-primary">{k}</dt>
                    <dd className="text-foreground/85">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className={bodyClass}>
          Under the <Out href={SOURCES.csbfp}>CSBFP rules</Out>, up to $500,000 of a term loan can go toward equipment
          and leasehold improvements. You apply through a bank, caisse populaire or credit union, not through us. See
          our full <In to="/blog/canada-small-business-financing-program-csbfp-guide/">CSBFP guide</In>, or the
          five-year <In to="/blog/equipment-lease-vs-loan-canada/">lease vs loan cost comparison</In>.
        </p>

        <h2 id="qualify" className={h2Class}>What do you need to qualify for an equipment loan?</h2>
        <p className={bodyClass}>
          Lenders in our network usually look for a business bank account, at least 6 months in business and $10,000 or
          more in monthly revenue. Have these ready:
        </p>
        <ul className="my-6 grid gap-3">
          {checklist.map((c) => (
            <li key={c} className="flex items-start gap-3 text-[17px] leading-relaxed text-foreground/85">
              <CheckCircle aria-hidden="true" className="mt-1 h-5 w-5 flex-shrink-0 text-secondary" />
              {c}
            </li>
          ))}
        </ul>
        <p className={bodyClass}>
          Other lenders set a different bar. <Out href={SOURCES.bdc}>BDC</Out>, Canada's development bank, asks for 12
          months or more of revenue and a good credit history. Our{" "}
          <In to="/blog/the-document-checklist-that-speeds-up-a-business-loan-decision/">document checklist</In> covers
          the paperwork in detail.
        </p>

        <h2 id="new-business" className={h2Class}>Can a new business get equipment financing?</h2>
        <p className={bodyClass}>
          Yes, but the choices are narrower. The CSBFP accepts start-ups, and the bank or credit union makes the
          decision. Expect to show a business plan, and possibly to put money down or sign a personal guarantee.
        </p>
        <p className={`${bodyClass} mt-4`}>
          If you have less than 6 months of history, start with our guide to{" "}
          <In to="/blog/startup-business-loans-in-canada-options-before-you-have-history/">startup business loans</In>.
        </p>

        <h2 id="equipment" className={h2Class}>What equipment can you finance?</h2>
        <p className={bodyClass}>
          Most equipment a business uses to earn revenue can be financed, new or used. Items with a clear resale value
          are the easiest to approve.
        </p>
        <div className="my-6 grid gap-4 sm:grid-cols-2">
          {equipment.map((e) => (
            <div key={e.title} className="rounded-xl border border-border p-5">
              <h3 className="mb-1 font-sans text-lg font-semibold text-primary">{e.title}</h3>
              <p className="text-[15px] leading-relaxed text-foreground/85">{e.text}</p>
              {e.link && <p className="mt-2 text-[15px]"><In to={e.link.to}>{e.link.text}</In></p>}
            </div>
          ))}
        </div>

        <h2 id="apply" className={h2Class}>How do you apply for equipment financing?</h2>
        <p className={bodyClass}>Start with the quote, then compare offers on total cost, not on the payment alone.</p>
        <ol className="my-6 space-y-5">
          {steps.map(([title, text], i) => (
            <li key={title} className="flex items-start gap-4">
              <span aria-hidden="true" className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary font-sans font-bold text-primary-foreground">
                {i + 1}
              </span>
              <div>
                <h3 className="font-sans text-lg font-semibold text-primary">{title}</h3>
                <p className="text-[17px] leading-relaxed text-foreground/85">{text}</p>
              </div>
            </li>
          ))}
        </ol>

        <h2 id="faq" className={h2Class}>Equipment financing questions</h2>
        <div className="divide-y divide-border border-y border-border">
          {faqs.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 [&::-webkit-details-marker]:hidden">
                <h3 className="font-sans text-[17px] font-semibold leading-snug text-primary">{f.q}</h3>
                <span aria-hidden="true" className="text-2xl leading-none text-primary group-open:rotate-45">+</span>
              </summary>
              <p className={`${bodyClass} mt-3`}>{f.a}</p>
              {f.link && <p className="mt-2 text-[17px]"><In to={f.link.to}>{f.link.text}</In></p>}
            </details>
          ))}
        </div>

        <aside className="mt-10 text-sm leading-relaxed text-foreground/70">
          <p>
            Sources, checked January 1, 2027: <Out href={SOURCES.bdc}>BDC equipment loan</Out>,{" "}
            <Out href={SOURCES.csbfp}>Canada Small Business Financing Program</Out>,{" "}
            <Out href={SOURCES.prime}>Bank of Canada prime rate</Out> and{" "}
            <Out href={SOURCES.cra}>Canada Revenue Agency CCA rates</Out>.
          </p>
          <p className="mt-3">
            True North matches businesses with lenders and is not a lender. This page is general information, not
            financial or tax advice.
          </p>
        </aside>
      </div>

      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-2xl px-5 text-center">
          <h2 className="mb-4 font-sans text-3xl font-bold leading-tight">See your equipment loan options</h2>
          <p className="mb-8 font-serif text-lg leading-[1.7]">
            One application, matched with lenders in our network. Takes about 60 seconds.
          </p>
          <Button asChild size="xl" variant="cta">
            <Link to="/loan-estimator/">Apply in 60 seconds</Link>
          </Button>
        </div>
      </section>
    </main>

    <Footer />
  </div>
);

export default EquipmentFinancing;
