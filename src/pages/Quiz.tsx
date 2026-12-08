import { formatPhoneCA } from "@/lib/fieldFormat";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Check, ChevronDown, Loader2 } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import Header from "@/components/Header";
import SEOHead from "@/components/SEOHead";
import FunnelFooter from "@/components/funnel/FunnelFooter";
import Consent, { CONSENT_TEXT } from "@/components/funnel/Consent";
import { FINE, HELPER, INPUT, PRIMARY, TEXT_LINK, TITLE } from "@/components/funnel/ui";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { sendPhoneOtp, verifyPhoneOtp } from "@/lib/wisefunnelOtp";
import { saveMatchProfile, meetsPartnerProfile } from "@/lib/partnerMatch";
import { fireConversion } from "@/lib/tracking";

interface QuizData {
  loanAmount: string;
  useOfFunds: string;
  timeInBusiness: string;
  foundingMonth: string;
  foundingYear: string;
  monthlyRevenue: string;
  creditScore: string;
  name: string;
  email: string;
  phone: string;
  companyName: string;
  bankAccountType: string;
  homeownerStatus: string;
  openPositions: string;
  industry: string;
  consent: boolean;
  country: string;
  stateProvince: string;
  leadSource: string;
}

// Phone number formatting: (416) 555-1234. A pasted +1 or leading 1 is dropped.
const formatPhoneNumber = formatPhoneCA;

const Quiz = () => {
  const { toast } = useToast();
  
  // Canadian Provinces list for autocomplete
  const canadianProvinces = [
    "Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador",
    "Northwest Territories", "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island",
    "Quebec", "Saskatchewan", "Yukon"
  ];
  const [currentStep, setCurrentStep] = useState(1);
  const [quizData, setQuizData] = useState<QuizData>({
    loanAmount: "",
    useOfFunds: "",
    timeInBusiness: "",
    foundingMonth: "",
    foundingYear: "",
    monthlyRevenue: "",
    creditScore: "",
    name: "",
    email: "",
    phone: "",
    companyName: "",
    bankAccountType: "",
    homeownerStatus: "",
    openPositions: "",
    industry: "",
    consent: false,
    country: "CA", // this campaign only takes Canadian businesses
    stateProvince: "",
    leadSource: ""
  });
  const [stateOpen, setStateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Phone OTP stage: shown after the lead is saved/forwarded, before leaving the quiz.
  const [otp, setOtp] = useState<null | { leadId: string; phone: string; nextUrl: string; stage: 'code' | 'phone'; forward: Record<string, unknown> }>(null);
  const [otpPhoneInput, setOtpPhoneInput] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpError, setOtpError] = useState("");

  // Enhanced attribution tracking function with better Google Ads detection
  const getAttributionSource = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const referrer = document.referrer;
    
    // Priority order for attribution
    
    // 1. Google Ads (highest priority) - Multiple ways to detect
    if (urlParams.get('gclid') || urlParams.get('gbraid') || urlParams.get('wbraid')) {
      return 'google_ads';
    }
    
    // 2. Facebook/Meta Ads
    if (urlParams.get('fbclid')) {
      return 'facebook_ads';
    }
    
    // 3. Microsoft Ads
    if (urlParams.get('msclkid')) {
      return 'microsoft_ads';
    }
    
    // 4. LinkedIn Ads
    if (urlParams.get('li_fat_id')) {
      return 'linkedin_ads';
    }
    
    // 5. Twitter Ads
    if (urlParams.get('twclid')) {
      return 'twitter_ads';
    }
    
    // 6. UTM Source (with enhanced logic)
    if (urlParams.get('utm_source')) {
      const source = urlParams.get('utm_source')?.toLowerCase();
      const medium = urlParams.get('utm_medium')?.toLowerCase();
      const campaign = urlParams.get('utm_campaign')?.toLowerCase();
      
      // Detect paid vs organic based on medium
      if (medium) {
        const paidMediums = ['cpc', 'ppc', 'paid', 'adwords', 'ads', 'sem', 'paid_search', 'paidsearch'];
        if (paidMediums.includes(medium)) {
          if (source?.includes('google')) return 'google_ads';
          if (source?.includes('facebook') || source?.includes('fb') || source?.includes('meta')) return 'facebook_ads';
          if (source?.includes('linkedin')) return 'linkedin_ads';
          if (source?.includes('microsoft') || source?.includes('bing')) return 'microsoft_ads';
          if (source?.includes('twitter') || source?.includes('x')) return 'twitter_ads';
          return `${source}_ads`;
        }
        
        if (['email', 'newsletter'].includes(medium)) {
          return 'email_campaign';
        }
        
        if (['referral', 'affiliate'].includes(medium)) {
          return 'partner_referral';
        }
        
        if (['social'].includes(medium)) {
          if (source?.includes('facebook') || source?.includes('fb')) return 'facebook_organic';
          if (source?.includes('linkedin')) return 'linkedin_organic';
          if (source?.includes('twitter') || source?.includes('x')) return 'twitter_organic';
          if (source?.includes('youtube')) return 'youtube_organic';
          return `${source}_organic`;
        }
        
        // Create descriptive attribution with medium
        return `${source}_${medium}`;
      }
      
      // No medium provided: avoid ambiguous "google"
      if (source?.includes('google')) return 'google_organic';
      
      // Fallback to just source
      return source || 'unknown_utm';
    }
    
    // 7. Direct source parameter
    if (urlParams.get('source')) {
      return urlParams.get('source') || 'unknown_source';
    }
    
    // 8. Referrer parameter
    if (urlParams.get('ref') || urlParams.get('referrer')) {
      return urlParams.get('ref') || urlParams.get('referrer') || 'unknown_ref';
    }
    
    // 9. Document referrer analysis
    if (referrer) {
      try {
        const referrerDomain = new URL(referrer).hostname.toLowerCase();
        if (referrerDomain !== window.location.hostname) {
          // Enhanced referrer detection
          if (referrerDomain.includes('google.')) {
            // Check if it's likely from Google Ads vs organic
            const referrerUrl = new URL(referrer);
            if (referrerUrl.pathname.includes('/aclk') || referrerUrl.search.includes('gclid')) {
              return 'google_ads';
            }
            return 'google_organic';
          }
          
          if (referrerDomain.includes('facebook.') || referrerDomain.includes('fb.')) {
            return referrerDomain.includes('m.facebook') ? 'facebook_organic' : 'facebook_organic';
          }
          
          if (referrerDomain.includes('linkedin.')) return 'linkedin_organic';
          if (referrerDomain.includes('twitter.') || referrerDomain.includes('t.co')) return 'twitter_organic';
          if (referrerDomain.includes('youtube.')) return 'youtube_organic';
          if (referrerDomain.includes('bing.')) return 'bing_organic';
          if (referrerDomain.includes('yahoo.')) return 'yahoo_organic';
          if (referrerDomain.includes('duckduckgo.')) return 'duckduckgo_organic';
          
          // Return clean domain name for other referrers
          return referrerDomain.replace('www.', '').replace(/\./g, '_');
        }
      } catch (e) {
        console.warn('Could not parse referrer URL:', referrer);
      }
    }
    
    // 10. Check for internal navigation attribution stored in localStorage
    const storedAttribution = localStorage.getItem('lead_attribution');
    if (storedAttribution && storedAttribution !== 'direct') {
      return storedAttribution;
    }
    
    // 11. Default fallback
    return 'direct';
  };

  // Extract lead source from URL when component mounts
  useEffect(() => {
    // Get attribution source with enhanced tracking
    const attributionSource = getAttributionSource();
    
    // Store attribution in localStorage for persistence across pages
    localStorage.setItem('lead_attribution', attributionSource);
    
    setQuizData(prevData => ({
      ...prevData,
      leadSource: attributionSource
    }));
  }, []);

  const totalSteps = 10;
  const progress = (currentStep / totalSteps) * 100;

  useEffect(() => { window.scrollTo(0, 0); }, [currentStep]);

  // --- Partial-progress autosave (abandoned-quiz capture) --------------------
  // Persists whatever has been entered so far to public.quiz_response_drafts via
  // the upsert_quiz_draft RPC, keyed by a per-session draft id. Fire-and-forget:
  // it never blocks the UI and swallows all errors. This is for drop-off analysis
  // only — a SEPARATE table from quiz_responses. It does NOT create a lead and does
  // NOT trigger any CRM forwarding. Contact fields are only entered on the final
  // step, so earlier drafts normally have no email/phone (analytics, not leads).
  const draftIdRef = useRef<string>("");
  if (!draftIdRef.current) {
    let id = "";
    try { id = sessionStorage.getItem("quiz_draft_id") || ""; } catch { /* no storage */ }
    if (!id) {
      id = (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function")
        ? crypto.randomUUID()
        : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
          });
      try { sessionStorage.setItem("quiz_draft_id", id); } catch { /* no storage */ }
    }
    draftIdRef.current = id;
  }

  const saveDraft = (step: number) => {
    try {
      const d = quizData;
      let timeInBusiness: string | null = null;
      if (d.foundingMonth && d.foundingYear) {
        const now = new Date();
        const founded = new Date(parseInt(d.foundingYear), parseInt(d.foundingMonth) - 1);
        const months =
          (now.getFullYear() - founded.getFullYear()) * 12 + (now.getMonth() - founded.getMonth());
        timeInBusiness =
          months >= 60 ? "5+" : months >= 24 ? "2-5" : months >= 12 ? "1-2" : months >= 6 ? "6-12" : "startup";
      }
      const p = {
        current_step: step,
        loan_amount: d.loanAmount ? Number(d.loanAmount) : null,
        loan_amount_range: amountBands.find((b) => b.id === d.loanAmount)?.label || null,
        use_of_funds: d.useOfFunds || null,
        time_in_business: timeInBusiness,
        monthly_revenue: d.monthlyRevenue ? Number(d.monthlyRevenue) : null,
        monthly_sales_range: salesBands.find((b) => b.id === d.monthlyRevenue)?.label || null,
        credit_score: d.creditScore || null,
        name: d.name || null,
        email: d.email || null,
        phone: (d.phone || "").replace(/[^\d]/g, "") || null,
        company_name: d.companyName || null,
        country: d.country || null,
        city_province: d.stateProvince || null,
        bank_account_type: d.bankAccountType || null,
        homeowner_status: d.homeownerStatus || null,
        open_positions: d.openPositions || null,
        industry: d.industry || null,
        score: calculateScore(),
        attribution_channel:
          (typeof localStorage !== "undefined" && localStorage.getItem("lead_attribution")) ||
          d.leadSource ||
          "direct",
        attribution_url: typeof window !== "undefined" ? window.location.href : null,
      };
      (supabase as any)
        .rpc("upsert_quiz_draft", { p_draft_id: draftIdRef.current, p })
        .then(undefined, () => { /* ignore — autosave must never surface errors */ });
    } catch {
      /* never let autosave interfere with the quiz */
    }
  };

  // Autosave once the visitor has answered at least the first question (step >= 2),
  // capturing the snapshot each time they reach a new step (incl. back/forward).
  useEffect(() => {
    if (currentStep >= 2) saveDraft(currentStep);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  const useOfFundsOptions = [
    { id: "equipment", label: "Equipment & machinery" },
    { id: "inventory", label: "Inventory & stock" },
    { id: "expansion", label: "Business expansion" },
    { id: "working-capital", label: "Working capital" },
    { id: "real-estate", label: "Real estate" },
    { id: "other", label: "Other" }
  ];

  const creditScoreOptions = [
    { id: "700+", label: "700+" },
    { id: "600-699", label: "600–699" },
    { id: "450-599", label: "450–599" },
    { id: "under-450", label: "Under 450" },
    { id: "unsure", label: "Not sure" }
  ];

  // The database column is numeric, so a band is saved as its lower bound
  // ("under" bands as a figure inside them) and its label goes to the CRM.
  const amountBands = [
    { id: "5000", label: "$5K–$10K" },
    { id: "10000", label: "$10K–$25K" },
    { id: "25000", label: "$25K–$50K" },
    { id: "50000", label: "$50K–$100K" },
    { id: "100000", label: "$100K–$150K" },
    { id: "150000", label: "$150K–$250K" },
    { id: "250000", label: "$250K–$500K" },
    { id: "500000", label: "$500K+" }
  ];
  const salesBands = [
    { id: "5000", label: "Under $10K" },
    { id: "10000", label: "$10K–$19,999" },
    { id: "20000", label: "$20K–$49,999" },
    { id: "50000", label: "$50K–$99,999" },
    { id: "100000", label: "$100K+" }
  ];
  const openPositionOptions = [
    { id: "0", label: "None" },
    { id: "1", label: "1" },
    { id: "2", label: "2" },
    { id: "3+", label: "3 or more" }
  ];
  const industryOptions = [
    "Construction and trades", "Food and hospitality", "Restaurant", "Retail", "Automotive",
    "Personal services", "Manufacturing", "Transportation", "Other"
  ].map((label) => ({ id: label, label }));

  // Helper function to convert credit score text to number
  const getCreditScoreValue = (creditScore: string) => {
    switch (creditScore) {
      case "700+": return 725;
      case "600-699": return 650;
      case "450-599": return 525;
      case "under-450": return 400;
      default: return 650; // "unsure": conservative estimate, as before
    }
  };

  const calculateScore = () => {
    let score = 0; // Start from 0 for cleaner calculation
    
    // 1. REVENUE ABOVE 10K/MONTH (40 points max - most important)
    const monthlyRevenue = Number(quizData.monthlyRevenue);
    if (monthlyRevenue >= 100000) {
      score += 40; // $100k+ = excellent
    } else if (monthlyRevenue >= 50000) {
      score += 35; // $50k-99k = very good
    } else if (monthlyRevenue >= 25000) {
      score += 30; // $25k-49k = good
    } else if (monthlyRevenue >= 10000) {
      score += 25; // $10k-24k = minimum threshold met
    } else {
      score += 0; // Below $10k = no points
    }
    
    // 2. BUSINESS AGE ABOVE 6 MONTHS (35 points max - second most important)
    if (quizData.foundingMonth && quizData.foundingYear) {
      const currentDate = new Date();
      const foundingDate = new Date(parseInt(quizData.foundingYear), parseInt(quizData.foundingMonth) - 1);
      const ageInMonths = (currentDate.getFullYear() - foundingDate.getFullYear()) * 12 + 
                         (currentDate.getMonth() - foundingDate.getMonth());
      
      if (ageInMonths >= 60) {
        score += 35; // 5+ years = excellent stability
      } else if (ageInMonths >= 36) {
        score += 30; // 3-5 years = very stable
      } else if (ageInMonths >= 24) {
        score += 25; // 2-3 years = stable
      } else if (ageInMonths >= 12) {
        score += 20; // 1-2 years = established
      } else if (ageInMonths >= 6) {
        score += 15; // 6-12 months = minimum threshold met
      } else {
        score += 0; // Under 6 months = no points
      }
    }
    
    // 3. CREDIT SCORE ABOVE 600 (25 points max - third most important)
    const creditScoreValue = getCreditScoreValue(quizData.creditScore);
    if (creditScoreValue >= 750) {
      score += 25; // Excellent credit
    } else if (creditScoreValue >= 700) {
      score += 20; // Good credit
    } else if (creditScoreValue >= 650) {
      score += 15; // Fair credit
    } else if (creditScoreValue >= 600) {
      score += 10; // Minimum threshold met
    } else {
      score += 0; // Below 600 = no points
    }
    
    return Math.min(score, 100);
  };

  // Choosing an option only records the answer. Moving on is always the
  // visitor's click on the Next button (no automatic advance).
  const handleOptionSelect = (field: string, value: string) => {
    setQuizData((prev) => ({ ...prev, [field]: value }));
  };

  // Email utilities
  const sanitizeEmail = (value?: string) => (value || '').trim().replace(/[\s,;]+$/, '').toLowerCase();
  const isValidEmail = (email: string) => /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email);

  // After the lead is saved and forwarded, verify the phone by SMS code before
  // leaving the quiz. Fails open: if there is no WiseFunnel lead id or the SMS
  // cannot be sent, the visitor continues and the lead simply stays unverified.
  const continueOrVerify = async (nextUrl: string, leadId: string | null, phone: string, forward: Record<string, unknown>) => {
    if (!leadId) {
      window.location.href = nextUrl;
      return;
    }
    setOtpCode("");
    setOtpError("");
    try {
      await sendPhoneOtp(phone);
      setOtp({ leadId, phone, nextUrl, stage: 'code', forward });
    } catch (e) {
      console.error('Failed to send verification code:', e);
      const msg = String((e as Error)?.message || '');
      if (/invalid|not a valid|phone number|\bTo\b/i.test(msg)) {
        // Probably a mistyped number: let the visitor fix it instead of skipping the check.
        setOtpPhoneInput(formatPhoneNumber(phone));
        setOtpError("We could not send a text to that number. Please check it and try again.");
        setOtp({ leadId, phone, nextUrl, stage: 'phone', forward });
      } else {
        // Service problem on our side: never block the visitor.
        window.location.href = nextUrl;
      }
    }
  };

  const handleChangePhone = async () => {
    if (!otp) return;
    const digits = otpPhoneInput.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 11) {
      setOtpError("Please enter a valid 10-digit phone number.");
      return;
    }
    setOtpBusy(true);
    setOtpError("");
    try {
      // Same e-mail, so the lead already in the CRM is updated with the corrected phone.
      await supabase.functions.invoke('send-to-wisefunnel', { body: { ...otp.forward, phone: digits } });
      await sendPhoneOtp(digits);
      setOtpCode("");
      setOtp({ ...otp, phone: digits, stage: 'code' });
    } catch (e) {
      setOtpError("We could not send a text to that number. Please check it and try again.");
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otpCode.length < 4) return;
    setOtpBusy(true);
    setOtpError("");
    try {
      const ok = await verifyPhoneOtp(otp.phone, otpCode, otp.leadId);
      if (ok) {
        window.location.href = otp.nextUrl;
        return;
      }
      setOtpError("That code is not correct. Please try again.");
    } catch (e) {
      setOtpError((e as Error)?.message || "Could not verify the code. Please try again.");
    } finally {
      setOtpBusy(false);
    }
  };

  const handleResendOtp = async () => {
    if (!otp) return;
    setOtpBusy(true);
    setOtpError("");
    try {
      await sendPhoneOtp(otp.phone);
      setOtpCode("");
      toast({ title: "Code sent", description: "We sent you a new verification code." });
    } catch (e) {
      setOtpError((e as Error)?.message || "Could not resend the code.");
    } finally {
      setOtpBusy(false);
    }
  };

  const saveQuizResponse = async (data: QuizData) => {
    setIsSubmitting(true);
    
    try {
      const score = calculateScore();
      
      
      // Convert founding date to time in business format
      let timeInBusiness = '';
      if (data.foundingMonth && data.foundingYear) {
        const currentDate = new Date();
        const foundingDate = new Date(parseInt(data.foundingYear), parseInt(data.foundingMonth) - 1);
        const ageInMonths = (currentDate.getFullYear() - foundingDate.getFullYear()) * 12 + 
                           (currentDate.getMonth() - foundingDate.getMonth());
        
        if (ageInMonths >= 60) timeInBusiness = '5+';
        else if (ageInMonths >= 24) timeInBusiness = '2-5';
        else if (ageInMonths >= 12) timeInBusiness = '1-2';
        else if (ageInMonths >= 6) timeInBusiness = '6-12';
        else timeInBusiness = 'startup';
      }

      // Get the most recent attribution source (could have changed during session)
      const finalAttribution = localStorage.getItem('lead_attribution') || data.leadSource || 'direct';

      // Compute a full source URL for auditing
      const urlParams = new URLSearchParams(window.location.search);
      const referrerFull = document.referrer || '';
      let sourceUrl: string | null = null;
      try {
        sourceUrl = referrerFull ? new URL(referrerFull).toString() : null;
      } catch (e) {
        sourceUrl = referrerFull || null;
      }
      if (!sourceUrl) {
        const hasSourceParams = ['utm_source','gclid','gbraid','wbraid','fbclid','msclkid','li_fat_id','twclid','ref','referrer','source']
          .some((p) => urlParams.get(p));
        if (hasSourceParams) sourceUrl = window.location.href;
      }
      
      // Validate and sanitize phone before submission
      const sanitizedPhone = (data.phone || '').replace(/[^\d]/g, '');
      if (sanitizedPhone.length < 10 || sanitizedPhone.length > 15) {
        toast({
          title: "Invalid phone number",
          description: "Please enter a valid phone (10-15 digits).",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }
      // Validate and sanitize email before submission
      const sanitizedEmail = sanitizeEmail(data.email || '');
      if (!isValidEmail(sanitizedEmail)) {
        toast({
          title: "Invalid email address",
          description: "Please enter a valid email (e.g., name@domain.com).",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }

      // Save to local Supabase database
      const payload = {
        loan_amount: Number(data.loanAmount),
        use_of_funds: data.useOfFunds,
        time_in_business: timeInBusiness,
        monthly_revenue: Number(data.monthlyRevenue),
        credit_score: data.creditScore,
        name: data.name,
        email: sanitizedEmail,
        phone: sanitizedPhone,
        company_name: data.companyName,
        country: data.country,
        city_province: data.stateProvince,
        score: score,
        status: 'New',
        attribution_channel: finalAttribution,
        attribution_url: sourceUrl,
        bank_account_type: data.bankAccountType,
        // Not database columns yet: submit_quiz_response ignores them, the CRM keeps them.
        loan_amount_range: amountBands.find((b) => b.id === data.loanAmount)?.label,
        monthly_sales_range: salesBands.find((b) => b.id === data.monthlyRevenue)?.label,
        open_positions: data.openPositions,
        industry: data.industry,
        homeowner_status: data.homeownerStatus,
        consent_accepted_at: new Date().toISOString(),
        consent_text: CONSENT_TEXT
      };

      const { data: savedResponseId, error } = await (supabase as any).rpc('submit_quiz_response', { p: payload });

      if (error) throw error;

      // Email verification is now owned by WiseFunnel downstream (lead arrives
      // with email_verified_status = 'pending' and is confirmed by the funnel's
      // own automation). We intentionally do NOT send a TrueNorth verification
      // email here to avoid the lead receiving two verification emails.
      // (Re-enable the send-email-verification call below if ownership moves back.)

      // Send admin notification
      try {
        await supabase.functions.invoke('send-admin-notification', {
          body: {
            type: 'quiz',
            data: {
              name: data.name,
              email: sanitizedEmail,
              phone: sanitizedPhone,
              loan_amount: Number(data.loanAmount),
              monthly_revenue: Number(data.monthlyRevenue),
              credit_score: data.creditScore,
              use_of_funds: data.useOfFunds,
              time_in_business: timeInBusiness,
              score: score
            },
            submissionId: savedResponseId
          }
        });
      } catch (adminNotificationError) {
        console.error('Failed to send admin notification:', adminNotificationError);
        // Don't fail the whole submission if admin notification fails
      }

      // Forward the lead to WiseFunnel (fire-and-forget; the server-side edge
      // function holds the webhook secret and splits the full name into
      // first_name / last_name). Must never block or fail the funnel flow.
      let wisefunnelLeadId: string | null = null;
      try {
        const { data: wfData } = await supabase.functions.invoke('send-to-wisefunnel', {
          body: { ...payload, responseId: savedResponseId }
        });
        wisefunnelLeadId = wfData?.wisefunnel?.lead_id ?? null;
        console.log('Lead forwarded to WiseFunnel');
      } catch (wisefunnelError) {
        console.error('Failed to forward lead to WiseFunnel:', wisefunnelError);
        // Don't fail the whole submission if WiseFunnel forwarding fails
      }

      // Email sequence is disabled by default for all quiz submissions
      // This can be enabled later manually by admins if needed
      console.log('Email sequence disabled by default for quiz submissions');

      // Answers the results page needs to decide whether to present the partner.
      const matchProfile = {
        responseId: String(savedResponseId),
        country: data.country,
        monthlyRevenue: Number(data.monthlyRevenue),
        timeInBusiness,
        bankAccountType: data.bankAccountType,
        creditScore: data.creditScore,
        useOfFunds: data.useOfFunds,
        openPositions: data.openPositions,
        province: data.stateProvince,
      };
      saveMatchProfile(matchProfile);

      // Fire the lead conversion the moment the form is submitted. The lead is
      // already saved + forwarded above, so this counts the conversion even if
      // the visitor drops at the phone-verification (OTP) step. "qualified_lead"
      // is exactly the partner profile, so ad platforms optimise for the right
      // lead. Deduped per responseId (Results.tsx no longer fires this).
      // Google Ads records nothing until the labels are set in src/lib/tracking.ts.
      fireConversion(meetsPartnerProfile(matchProfile) ? "qualified_lead" : "lead", {
        dedupeKey: String(savedResponseId),
        // Identify the contact in Visiflow and tie this lead to the recording.
        contact: {
          id: String(savedResponseId),
          email: sanitizedEmail,
          props: {
            source: "quiz",
            country: data.country,
            score,
            qualified: meetsPartnerProfile(matchProfile),
          },
        },
      });

      // Every lead goes to the results page (and was already sent to the CRM above).
      const queryParams = new URLSearchParams({
        amount: data.loanAmount,
        name: data.name,
        email: sanitizedEmail,
        phone: sanitizedPhone,
        score: score.toString(),
        responseId: String(savedResponseId),
        revenue: data.monthlyRevenue,
        company: data.companyName || '',
        country: data.country || '',
        submitted: 'true'
      });

      // Persist response id for downstream prefill if needed
      try { localStorage.setItem('quiz_response_id', String(savedResponseId)); } catch {}

      await continueOrVerify(`/results/${savedResponseId}?${queryParams.toString()}`, wisefunnelLeadId, sanitizedPhone, { ...payload, responseId: savedResponseId });

    } catch (error) {
      console.error('Error saving quiz response:', error);
      const errMsg = (error as any)?.message?.toString()?.toLowerCase() || '';
      if (errMsg.includes('invalid phone')) {
        toast({
          title: "Invalid phone number",
          description: "Please enter a valid phone (10-15 digits).",
          variant: "destructive",
        });
      } else if (errMsg.includes('invalid email')) {
        toast({
          title: "Invalid email address",
          description: "Please enter a valid email (e.g., name@domain.com).",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Submission Error",
          description: "There was an issue submitting your information. Please try again.",
          variant: "destructive",
        });
      }
      // The visitor stays on the last step with the error above and can retry.
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = async () => {
    if (currentStep === totalSteps) {
      await saveQuizResponse(quizData);
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1: return quizData.loanAmount !== "";
      case 2: return quizData.useOfFunds !== "";
      case 3: return quizData.foundingMonth !== "" && quizData.foundingYear !== "";
      case 4: return quizData.monthlyRevenue !== "";
      case 5: return quizData.creditScore !== "";
      case 6: return quizData.openPositions !== "";
      case 7: return quizData.bankAccountType !== "";
      case 8: return quizData.homeownerStatus !== "";
      case 9: return quizData.industry !== "";
      case 10: {
        const emailOk = isValidEmail(sanitizeEmail(quizData.email || ""));
        const phoneDigits = (quizData.phone || "").replace(/[^\d]/g, "");
        return Boolean(
          quizData.name &&
          emailOk &&
          phoneDigits.length >= 10 &&
          quizData.companyName &&
          quizData.stateProvince &&
          quizData.consent
        );
      }
      default: return true;
    }
  };

  const shell = (children: React.ReactNode) => (
    <div className="flex min-h-screen flex-col bg-background">
      <Header variant="funnel" />
      <main className="mx-auto w-full max-w-md flex-1 px-5 py-8 text-center">{children}</main>
      <FunnelFooter />
    </div>
  );

  if (otp) {
    if (otp.stage === 'phone') {
      return shell(
        <>
          <h1 className={TITLE}>Check your phone number</h1>
          <p className={HELPER}>We'll text your code to this number.</p>
          <div className="mt-6 text-left">
            <Label htmlFor="otp-phone">Mobile phone</Label>
            <Input
              id="otp-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={otpPhoneInput}
              onChange={(e) => setOtpPhoneInput(formatPhoneNumber(e.target.value))}
              placeholder="(416) 555-1234"
              className={INPUT}
            />
          </div>
          {otpError && <p className="mt-2 text-sm text-destructive">{otpError}</p>}
          <Button className={`mt-5 ${PRIMARY}`} onClick={handleChangePhone} disabled={otpBusy}>
            {otpBusy ? "Sending…" : "Send my code"}
          </Button>
        </>
      );
    }
    const last4 = otp.phone.slice(-4);
    return shell(
      <>
        <h1 className={TITLE}>Enter your code</h1>
        <p className={HELPER}>We texted a 4-digit code to the number ending in <strong>{last4}</strong>.</p>
        <div className="mt-6 flex justify-center">
          <InputOTP maxLength={4} pattern={REGEXP_ONLY_DIGITS} inputMode="numeric" autoComplete="one-time-code" value={otpCode} onChange={setOtpCode} disabled={otpBusy} autoFocus>
            <InputOTPGroup>
              {[0, 1, 2, 3].map((i) => (
                <InputOTPSlot key={i} index={i} className="h-14 w-14 text-2xl" />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
        {otpError && <p className="mt-3 text-sm text-destructive">{otpError}</p>}
        <Button className={`mt-6 ${PRIMARY}`} onClick={handleVerifyOtp} disabled={otpBusy || otpCode.length < 4}>
          {otpBusy ? "Verifying…" : "Verify my phone"}
        </Button>
        <div className="mt-2 flex justify-center gap-4">
          <button type="button" className={TEXT_LINK} onClick={handleResendOtp} disabled={otpBusy}>
            Resend code
          </button>
          <button type="button" className={TEXT_LINK} onClick={() => { setOtpPhoneInput(formatPhoneNumber(otp.phone)); setOtpError(""); setOtp({ ...otp, stage: 'phone' }); }} disabled={otpBusy}>
            Wrong number?
          </button>
        </div>
      </>
    );
  }

  const question = (title: string, helper?: string) => (
    <>
      <h2 className={TITLE}>{title}</h2>
      {helper && <p className={HELPER}>{helper}</p>}
    </>
  );

  const options = (field: keyof QuizData, list: { id: string; label: string; detail?: string }[]) => (
    <div className="mt-4 grid grid-cols-2 gap-2">
      {list.map((option) => {
        const selected = quizData[field] === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => handleOptionSelect(field, option.id)}
            className={cn(
              "relative flex flex-col items-center justify-center rounded-lg border-2 bg-card px-2 py-1 text-center text-sm font-medium leading-snug",
              selected ? "border-secondary bg-secondary/10" : "border-border hover:border-secondary/50",
              list.length > 6 ? "min-h-[48px]" : "min-h-[56px]",
              // An odd last option takes the full row.
              "last:odd:col-span-2"
            )}
          >
            {selected && <Check className="absolute right-1 top-1 h-4 w-4 text-secondary" aria-hidden="true" />}
            <span>{option.label}</span>
            {option.detail && <span className="text-[13px] font-normal text-muted-foreground">{option.detail}</span>}
          </button>
        );
      })}
    </div>
  );

  const dateSelect = (id: "foundingMonth" | "foundingYear", label: string, items: [string, string][]) => (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Select value={quizData[id]} onValueChange={(value) => setQuizData({ ...quizData, [id]: value })}>
        <SelectTrigger id={id} className="mt-1.5 h-12 text-base">
          <SelectValue placeholder="Select" />
        </SelectTrigger>
        <SelectContent>
          {items.map(([value, text]) => (
            <SelectItem key={value} value={value}>{text}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  const field = (id: "name" | "companyName" | "email", label: string, type: string, autoComplete: string) => (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} autoComplete={autoComplete} value={quizData[id]} onChange={(e) => setQuizData({ ...quizData, [id]: e.target.value })} className={INPUT} />
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* The only indexable view of this URL. */}
      <SEOHead
        title="Business Loan Estimator | See Options in 60 Seconds"
        description="Answer a few questions and see the Canadian business loan options that may fit your business. $5,000 to $800,000, lenders often decide in 24-48 hours, no hard credit check to start."
        canonicalUrl="https://truenorthbusinessloan.ca/loan-estimator"
        keywords={["business loan estimator", "business loan calculator canada", "see loan options", "small business loan quiz"]}
        structuredData={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "name": "Business Loan Estimator",
          "url": "https://truenorthbusinessloan.ca/loan-estimator",
          "applicationCategory": "FinanceApplication",
          "operatingSystem": "Web",
          "description": "A 60-second estimator that matches Canadian small businesses to business loan options from $5,000 to $800,000.",
          "offers": { "@type": "Offer", "price": "0", "priceCurrency": "CAD" },
          "provider": { "@type": "Organization", "name": "True North Business Loan", "url": "https://truenorthbusinessloan.ca" }
        }}
      />
      <Header variant="funnel" />

      <main className="mx-auto w-full max-w-md flex-1 px-5 py-3 md:py-10">
        <div className={`flex items-center justify-between ${FINE}`}>
          <h1>Cash advance estimator</h1>
          <span>Step {currentStep} of {totalSteps}</span>
        </div>
        <Progress value={progress} className="mt-2 h-1.5 bg-muted [&>div]:bg-secondary" />

        <div className="mt-4">
          {currentStep === 1 && (
            <>
              {question("How much funding do you need?", "Merchant cash advance for Canadian businesses open 6+ months with a business bank account.")}
              {options("loanAmount", amountBands)}
            </>
          )}
          {currentStep === 2 && (<>{question("What will you use the funds for?")}{options("useOfFunds", useOfFundsOptions)}</>)}
          {currentStep === 3 && (
            <>
              {question("When did your business start?")}
              <div className="mt-6 grid grid-cols-2 gap-3">
                {dateSelect("foundingMonth", "Month", ["January","February","March","April","May","June","July","August","September","October","November","December"].map((m, i) => [String(i + 1), m]))}
                {dateSelect("foundingYear", "Year", Array.from({ length: 30 }, (_, i) => String(new Date().getFullYear() - i)).map((y) => [y, y]))}
              </div>
            </>
          )}
          {currentStep === 4 && (<>{question("Average monthly sales over the last 6 months", "An estimate is fine.")}{options("monthlyRevenue", salesBands)}</>)}
          {currentStep === 5 && (<>{question("What's your personal credit score?", "Your best estimate is fine.")}{options("creditScore", creditScoreOptions)}</>)}
          {currentStep === 6 && (<>{question("How many business advances or loans are you repaying now?")}{options("openPositions", openPositionOptions)}</>)}
          {currentStep === 7 && (<>{question("Which bank account does your business use?")}{options("bankAccountType", [{ id: "business", label: "Business account" }, { id: "personal", label: "Personal account" }])}</>)}
          {currentStep === 8 && (<>{question("Do you own or rent your home?")}{options("homeownerStatus", [{ id: "homeowner", label: "I own" }, { id: "renter", label: "I rent" }])}</>)}
          {currentStep === 9 && (<>{question("What industry is your business in?")}{options("industry", industryOptions)}</>)}
          {currentStep === 10 && (
            <>
              {question("Last step: your contact details", "We'll text a code to confirm your phone.")}
              <div className="mt-6 space-y-4">
                {field("name", "Full name", "text", "name")}
                {field("companyName", "Business name", "text", "organization")}
                {field("email", "Email", "email", "email")}
                <div>
                  <Label htmlFor="phone">Mobile phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    value={quizData.phone}
                    onChange={(e) => setQuizData({ ...quizData, phone: formatPhoneNumber(e.target.value) })}
                    placeholder="(416) 555-1234"
                    className={INPUT}
                  />
                </div>
                <div>
                  <Label htmlFor="stateProvince">Province or territory</Label>
                        <Popover open={stateOpen} onOpenChange={setStateOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={stateOpen}
                              id="stateProvince"
                              className="mt-1.5 h-12 w-full justify-between rounded-lg text-base font-normal"
                            >
                              {quizData.stateProvince || "Select"}
                              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0 z-50" align="start">
                            <Command>
                              <CommandInput 
                                placeholder={"Search provinces..."} 
                                className="h-9" 
                              />
                              <CommandList>
                                <CommandEmpty>
                                  No province found.
                                </CommandEmpty>
                                <CommandGroup>
                                  {canadianProvinces.map((province) => (
                                    <CommandItem
                                      key={province}
                                      value={province}
                                      onSelect={(currentValue) => {
                                        setQuizData({...quizData, stateProvince: currentValue === quizData.stateProvince ? "" : province});
                                        setStateOpen(false);
                                      }}
                                    >
                                      {province}
                                      <Check
                                        className={cn(
                                          "ml-auto h-4 w-4",
                                          quizData.stateProvince === province ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                    </CommandItem>
                                  ))}
                                                                  </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                </div>
                <Consent checked={quizData.consent} onChange={(consent) => setQuizData({ ...quizData, consent })} />
              </div>
            </>
          )}
        </div>

        {/* Mobile: Back and Next stay pinned to the bottom of the screen. Every step advances only on Next. */}
        <div className="fixed inset-x-0 bottom-[var(--consent-h,0px)] z-40 flex gap-3 border-t bg-background px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:static md:mt-8 md:border-0 md:px-0 md:pb-0 md:pt-0">
          {currentStep > 1 && (
            <Button variant="ghost" onClick={handleBack} className="h-12 px-4 text-sm text-muted-foreground">
              Back
            </Button>
          )}
          <Button onClick={handleNext} disabled={!isStepValid() || isSubmitting} className={cn("flex-1", PRIMARY, "h-12 text-sm")}>
            {currentStep === totalSteps && isSubmitting ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending…</>
            ) : currentStep === totalSteps ? "See my results" : "Next"}
          </Button>
        </div>
      </main>
      <FunnelFooter className="pb-[calc(6rem+var(--consent-h,0px))] md:pb-5" />
    </div>
  );
};

export default Quiz;
