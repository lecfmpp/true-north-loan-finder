// One landing page per paid-ad theme. The headline and sub must stay in step
// with the ad that sends traffic here. No rates, timelines, approval promises
// or client numbers: none of those are verified.

export interface AdLandingConfig {
  slug: string;
  title: string; // <title>
  eyebrow: string;
  headline: string;
  sub: string;
  usesTitle: string;
  uses: { title: string; text: string }[];
  showMcaCost: boolean;
  /** Hero photo (4:3 WebP under /ad-landing/). Nothing renders until it is set. */
  image?: { src: string; alt: string };
}

export const AD_LANDINGS: AdLandingConfig[] = [
  {
    // Google AG1_Direct_MCA_Revenue
    slug: "mca",
    title: "Merchant Cash Advance Canada | TrueNorth",
    eyebrow: "For Canadian businesses",
    headline: "Merchant cash advance in Canada",
    sub: "Revenue-based funding that repays as sales come in. We match your business with providers who review your sales.",
    usesTitle: "How a merchant cash advance works",
    uses: [
      { title: "Based on your sales", text: "Providers look at your business deposits and card sales." },
      { title: "Repaid from revenue", text: "Remittances are daily or weekly, on the terms in your offer." },
      { title: "Cost shown up front", text: "You see the factor rate and total repayment before you sign." },
    ],
    showMcaCost: true,
    image: { src: "/ad-landing/mca.webp", alt: "Cafe owner taking a card payment at the counter" },
  },
  {
    // Google AG2_Fast_Working_Capital
    slug: "working-capital",
    title: "Merchant Cash Advance for Working Capital | TrueNorth",
    eyebrow: "Merchant cash advance",
    headline: "Fast business funding in Canada",
    sub: "A merchant cash advance for payroll, suppliers or a cash-flow gap, repaid from your sales.",
    usesTitle: "What the advance is often used for",
    uses: [
      { title: "Payroll", text: "Keep payroll on schedule while receivables are still open." },
      { title: "Suppliers", text: "Pay suppliers on time and protect your terms." },
      { title: "Cash-flow gaps", text: "Cover the weeks between doing the work and getting paid." },
    ],
    showMcaCost: true,
    image: { src: "/ad-landing/working-capital.webp", alt: "Workshop team reviewing a machined part" },
  },
  {
    // Google AG3_Retail_Hospitality_Inv
    slug: "retail-restaurant",
    title: "Merchant Cash Advance for Retail & Restaurants | TrueNorth",
    eyebrow: "Merchant cash advance",
    headline: "Retail and restaurant funding",
    sub: "Stock up, fix equipment or carry a slow stretch with an advance repaid from your sales.",
    usesTitle: "Built around how merchants spend",
    uses: [
      { title: "Inventory", text: "Order ahead of peak sales." },
      { title: "Equipment", text: "Replace or repair kitchen and store equipment." },
      { title: "Seasonal costs", text: "Staff up and market before demand arrives." },
    ],
    showMcaCost: true,
    image: { src: "/ad-landing/retail-restaurant.webp", alt: "Restaurant owner checking fresh ingredients in the kitchen" },
  },
  {
    // Google AG4_NonBank_FairCredit_SMB
    slug: "business-capital",
    title: "Non-Bank Merchant Cash Advance in Canada | TrueNorth",
    eyebrow: "Merchant cash advance",
    headline: "Non-bank business funding in Canada",
    sub: "Providers look at your sales and deposits, not only a bank checklist. We match you with them.",
    usesTitle: "What providers look at",
    uses: [
      { title: "Monthly deposits", text: "Consistent revenue through a business bank account." },
      { title: "Time operating", text: "At least six months in business." },
      { title: "Current obligations", text: "Advances or loans you are already repaying." },
    ],
    showMcaCost: true,
    image: { src: "/ad-landing/business-capital.webp", alt: "Contractor beside a pickup at a residential build" },
  },
  {
    // Meta ad A
    slug: "cash-flow",
    title: "Cover the Cash-Flow Gap | TrueNorth",
    eyebrow: "Merchant cash advance",
    headline: "Payroll is due Friday",
    sub: "The client pays in 30 days. See merchant cash advance options based on your sales.",
    usesTitle: "When timing is the problem",
    uses: [
      { title: "Payroll week", text: "Pay your team on time while invoices are still open." },
      { title: "Long payment terms", text: "Carry 30 or 60 day receivables without stalling." },
      { title: "Supplier bills", text: "Keep orders moving." },
    ],
    showMcaCost: true,
    image: { src: "/ad-landing/cash-flow.webp", alt: "Business owner working through payroll at a desk" },
  },
  {
    // Meta ad B
    slug: "20k",
    title: "Merchant Cash Advance for $20K+ Businesses | TrueNorth",
    eyebrow: "Merchant cash advance",
    headline: "Doing $20K+ a month?",
    sub: "Explore a merchant cash advance based on your sales. One short application.",
    usesTitle: "What the advance is often used for",
    uses: [
      { title: "Growth", text: "Add capacity, a location or a team." },
      { title: "Inventory", text: "Buy ahead of demand." },
      { title: "Working capital", text: "Even out the months between big receipts." },
    ],
    showMcaCost: true,
    image: { src: "/ad-landing/20k.webp", alt: "Business owner checking orders in a warehouse" },
  },
  {
    // Meta ad C
    slug: "growth",
    title: "Merchant Cash Advance for Inventory and Growth | TrueNorth",
    eyebrow: "Merchant cash advance",
    headline: "Stock up before the rush",
    sub: "Fund inventory, equipment or growth with an advance repaid from your sales.",
    usesTitle: "Get ready for the busy season",
    uses: [
      { title: "Inventory", text: "Have product on the shelf when customers arrive." },
      { title: "Equipment", text: "Add or replace what limits your output." },
      { title: "Expansion", text: "Plan your next location or line of business." },
    ],
    showMcaCost: true,
    image: { src: "/ad-landing/growth.webp", alt: "Shop owner unpacking new inventory" },
  },
];
