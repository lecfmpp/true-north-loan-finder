import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import FunnelFooter from "@/components/funnel/FunnelFooter";
import { FINE, HELPER, PRIMARY, TITLE } from "@/components/funnel/ui";
import { EnhancedApplicationAuth } from "@/components/EnhancedApplicationAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { fireConversion } from "@/lib/tracking";
import { meetsPartnerProfile, readMatchProfile } from "@/lib/partnerMatch";
import PartnerMatching from "@/components/results/PartnerMatching";
import PartnerReveal, { PartnerLogo, PARTNER_DETAILS } from "@/components/results/PartnerReveal";

const Results = () => {
  const [searchParams] = useSearchParams();
  const { responseId } = useParams();
  const navigate = useNavigate();
  const [quizData, setQuizData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAuth, setShowAuth] = useState(false);
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const authRef = React.useRef<any>(null);
  const [signingUp, setSigningUp] = useState(false);
  // The check animation plays once per lead, and never with reduced motion.
  const [matched, setMatched] = useState(() => {
    try {
      return (
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        sessionStorage.getItem(`tn_matched:${responseId}`) === '1'
      );
    } catch {
      return false;
    }
  });
  const finishMatching = React.useCallback(() => {
    try { sessionStorage.setItem(`tn_matched:${responseId}`, '1'); } catch { /* ignore */ }
    setMatched(true);
    window.scrollTo(0, 0);
  }, [responseId]);

  // Get quiz data from URL params or fetch from database
  const loanAmount = parseInt(searchParams.get('amount') || '50000');
  const name = searchParams.get('name') || '';
  const email = searchParams.get('email') || '';
  const phone = searchParams.get('phone') || '';
  const quizResponseId = responseId || searchParams.get('responseId') || '';

  // Fetch quiz data if we have responseId but missing other data
  useEffect(() => {
    const fetchQuizData = async () => {
      if (quizResponseId) {
        try {
          const { data, error } = await supabase
            .from('quiz_responses')
            .select('*')
            .eq('id', quizResponseId)
            .single();

          if (error) throw error;
          
          if (data) {
            setQuizData(data);
            console.log('Quiz data fetched:', data);
          }
        } catch (error) {
          console.error('Error fetching quiz data:', error);
          // Do not redirect on fetch error; fall back to URL params so the user can still see results
        }
      }
      setLoading(false);
    };

    fetchQuizData();
  }, [quizResponseId, navigate]);

  // Redirect if missing essential data and can't fetch it
  useEffect(() => {
    const hasMinimalParams = Boolean(name && email && searchParams.get('amount'));
    if (!loading && !quizResponseId && !hasMinimalParams) {
      navigate('/loan-estimator');
    }
  }, [loading, quizResponseId, name, email, navigate]);

  // Saved row when readable (signed-in visitor), otherwise what the quiz left in this tab.
  // Open positions are not a database column yet, so they always come from the tab.
  const tabProfile = readMatchProfile(quizResponseId);
  const matchProfile = quizData
    ? {
        responseId: quizResponseId,
        country: quizData.country,
        monthlyRevenue: Number(quizData.monthly_revenue),
        timeInBusiness: quizData.time_in_business,
        bankAccountType: quizData.bank_account_type,
        creditScore: quizData.credit_score,
        useOfFunds: quizData.use_of_funds,
        openPositions: tabProfile?.openPositions ?? '',
        province: quizData.city_province,
      }
    : tabProfile;
  const showPartner = meetsPartnerProfile(matchProfile);

  // Fire the lead conversion once per lead, after data has loaded. "qualified_lead"
  // is exactly the partner profile, so ad platforms optimise for the right lead.
  // Google Ads records nothing until the labels are set in src/lib/tracking.ts.
  useEffect(() => {
    if (loading) return;
    const dedupeKey = quizResponseId || quizData?.email || email || undefined;
    const event = showPartner ? "qualified_lead" : "lead";
    fireConversion(event, { dedupeKey });
  }, [loading, quizResponseId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Use quiz data from database if available, otherwise use URL params
  const finalName = quizData?.name || name;
  const finalEmail = quizData?.email || email;
  const finalPhone = quizData?.phone || phone;
  const finalLoanAmount = quizData?.loan_amount || loanAmount;

  const [submitting, setSubmitting] = useState(false);

  const handlePartnerStart = async () => {
    if (authLoading) return;
    // Signed out: first tap reveals the account form, the next one submits it.
    if (!user && !authLoading && !signingUp) {
      setSigningUp(true);
      window.scrollTo(0, 0);
      return;
    }
    setSubmitting(true);
    await handleStartApplication();
    setSubmitting(false);
  };

  const handleStartApplication = async () => {
    console.log('=== START APPLICATION BUTTON CLICKED ===');
    console.log('User status:', { user, authLoading });
    
    try {
      if (!finalName || !finalEmail) {
        console.log('Missing data - showing toast and redirecting');
        toast({
          title: "Missing Information",
          description: "Please complete the loan estimator first to start your application.",
          variant: "destructive",
        });
        navigate('/loan-estimator');
        return;
      }
      
      // Check if user is authenticated
      if (!user && !authLoading) {
        console.log('User not authenticated - validating auth form');
        if (authRef.current) {
          const success = await authRef.current.validateAndSubmit();
          if (!success) return; // Stay on page if validation fails
        }
        return;
      }
      
      // User is authenticated, proceed with application
      proceedToApplication();
      
    } catch (error) {
      console.error('Error in handleStartApplication:', error);
    }
  };

  const proceedToApplication = () => {
    console.log('Proceeding to application with authenticated user');
    
    // Create URL params to pre-fill the application form
    const applicationParams = new URLSearchParams({
      name: finalName,
      phone: finalPhone || '',
      quizResponseId: quizResponseId || '',
      loanAmount: finalLoanAmount.toString(),
      monthlyRevenue: (quizData?.monthly_revenue || 0).toString(),
      creditScore: quizData?.credit_score || '',
      timeInBusiness: quizData?.time_in_business || '',
      useOfFunds: quizData?.use_of_funds || ''
    });
    
    const applicationRoute = '/application-canadian';
    
    console.log(`Navigating to ${applicationRoute} with params:`, applicationParams.toString());
    navigate(`${applicationRoute}?${applicationParams.toString()}`);
  };
  const handleAuthSuccess = () => {
    console.log('Authentication successful, proceeding to application');
    proceedToApplication();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p>Loading your results...</p>
        </div>
      </div>
    );
  }

  const firstName = finalName.split(' ')[0];
  // Signed out: the first tap opens the account view, its button submits.
  const accountView = signingUp && !user;
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header variant="funnel" />
      <main className="mx-auto w-full max-w-md flex-1 px-5 py-6 md:py-10">
        {showPartner && !matched ? (
          <PartnerMatching onDone={finishMatching} />
        ) : accountView ? (
          <section className="text-center">
            {showPartner && (
              <div className="mb-5">
                <PartnerLogo className="h-6" />
                <p className={`mt-1 ${FINE}`}>Suggested funding partner</p>
              </div>
            )}
            <h1 className={TITLE}>Create your account</h1>
            <p className={HELPER}>It keeps your documents and application secure.</p>
            <div className="mt-6 text-left">
              <EnhancedApplicationAuth ref={authRef} email={finalEmail} name={finalName} onAuthSuccess={handleAuthSuccess} />
            </div>
            <Button type="button" onClick={handlePartnerStart} disabled={authLoading || submitting} className={`mt-5 ${PRIMARY}`}>
              {submitting ? 'Creating account…' : 'Create my account'}
            </Button>
          </section>
        ) : showPartner ? (
          <PartnerReveal firstName={firstName} onStart={handlePartnerStart} />
        ) : (
          <section className="text-center">
            <h1 className={TITLE}>{firstName ? `${firstName}, your` : 'Your'} next step is the application</h1>
            <p className={HELPER}>
              A funding specialist will review your
              application and follow up by phone or email.
            </p>
            <Button type="button" onClick={handlePartnerStart} disabled={submitting} className={`mt-6 ${PRIMARY}`}>
              Start my application
            </Button>
            <p className={`mt-3 ${FINE}`}>No cost to apply. No credit score impact.</p>
          </section>
        )}
      </main>
      <FunnelFooter details={showPartner ? PARTNER_DETAILS : undefined} />
    </div>
  );
};

export default Results;
