import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle, 
  TrendingUp, 
  Shield,
  Building,
  DollarSign,
  Clock,
  Star,
  ArrowLeft,
  Calendar,
  MessageCircle
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookingCalendar from "@/components/BookingCalendar";
import { EnhancedApplicationAuth } from "@/components/EnhancedApplicationAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { fireConversion } from "@/lib/tracking";

const Results = () => {
  const [searchParams] = useSearchParams();
  const { responseId } = useParams();
  const navigate = useNavigate();
  const [showBooking, setShowBooking] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingDetails, setBookingDetails] = useState<any>(null);
  const [quizData, setQuizData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAuth, setShowAuth] = useState(false);
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const authRef = React.useRef<any>(null);

  // Get quiz data from URL params or fetch from database
  const loanAmount = parseInt(searchParams.get('amount') || '50000');
  const name = searchParams.get('name') || '';
  const email = searchParams.get('email') || '';
  const phone = searchParams.get('phone') || '';
  const score = parseInt(searchParams.get('score') || '75');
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

  // Fire the lead conversion once per lead, after data has loaded.
  // NOTE (Fase 1): tier is a PROVISIONAL score-based approximation. True A/B vs
  // review tiering needs the Fase 2 form fields (Under-450 band, open advances,
  // bankruptcy). Google Ads records nothing until the labels are set in
  // src/lib/tracking.ts — this only wires GA4/Meta + the once-per-lead guard.
  useEffect(() => {
    if (loading) return;
    const workingScore = quizData?.score ?? score;
    const dedupeKey = quizResponseId || quizData?.email || email || undefined;
    // score >= 70 ~ strong match (provisional A/B); below ~ review lead.
    const event = workingScore >= 70 ? "qualified_lead" : "lead";
    fireConversion(event, { dedupeKey });
  }, [loading, quizResponseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const calculateLoanTerms = () => {
    const workingAmount = quizData?.loan_amount || loanAmount;
    // Honest Fase 1 output: we show only the amount the applicant asked about.
    // No invented rate, payment, or funding-speed — lenders set those on the
    // real offer, and we must not imply a quote here.
    return {
      estimatedFunding: workingAmount,
    };
  };

  // Use quiz data from database if available, otherwise use URL params
  const finalName = quizData?.name || name;
  const finalEmail = quizData?.email || email;
  const finalPhone = quizData?.phone || phone;
  const finalScore = quizData?.score || score;
  const finalLoanAmount = quizData?.loan_amount || loanAmount;

  const loanTerms = calculateLoanTerms();

  const topLenders = [
    {
      id: 1,
      name: "Driven Capital",
      logo: "/lovable-uploads/c648a402-4252-4e8a-8ec1-ec98595a2b96.png",
      matchRating: "5/5",
      tagline: "Best for fast, digital applications for businesses over 6 months old."
    },
    {
      id: 2,
      name: "Merchant Growth",
      logo: "/lovable-uploads/77b173e0-4da2-4b65-a106-fddb77e38ed9.png",
      matchRating: "4/5", 
      tagline: "Ideal for businesses with consistent monthly revenue streams."
    },
    {
      id: 3,
      name: "Greenbox Capital",
      logo: "/lovable-uploads/591559e5-847d-436d-8c1c-3046d5bece44.png",
      matchRating: "4/5",
      tagline: "Perfect for established businesses seeking flexible terms."
    }
  ];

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
    
    // Route based on country selection
    const country = quizData?.country;
    const countryFromParams = searchParams.get('country');
    const finalCountry = country || countryFromParams;
    
    // Determine monthly revenue for redirect logic
    const revenueFromQuiz = typeof quizData?.monthly_revenue === 'number' ? quizData?.monthly_revenue : undefined;
    const revenueFromParams = parseInt(searchParams.get('revenue') || searchParams.get('monthlyRevenue') || '0', 10);
    const finalMonthlyRevenue = (revenueFromQuiz ?? revenueFromParams ?? 0) as number;

    console.log('Country routing debug:', { 
      countryFromQuizData: country, 
      countryFromParams, 
      finalCountry,
      finalMonthlyRevenue
    });

    // NEW: Redirect Canadian leads with $10k-$19,999 monthly revenue and minimum 6 months in business to Merchant Growth
    const timeInBusiness = quizData?.time_in_business || searchParams.get('timeInBusiness') || '';
    const hasMinimumBusinessAge = timeInBusiness !== 'startup';
    if (finalCountry === 'CA' && 
        finalMonthlyRevenue >= 10000 && 
        finalMonthlyRevenue <= 19999 && 
        hasMinimumBusinessAge) {
      console.log('Redirecting to Merchant Growth from Results');
      fireConversion('partner_lead', { dedupeKey: quizResponseId || finalEmail || undefined });
      navigate(`/merchant-growth-redirect?${applicationParams.toString()}`);
      return;
    }
    
    const applicationRoute = finalCountry === 'CA' ? '/application-canadian' : '/application-usa';
    
    console.log(`Navigating to ${applicationRoute} with params:`, applicationParams.toString());
    navigate(`${applicationRoute}?${applicationParams.toString()}`);
  };
  const handleAuthSuccess = () => {
    console.log('Authentication successful, proceeding to application');
    proceedToApplication();
  };

  const handleBookingConfirmed = (bookingData: any) => {
    setBookingDetails(bookingData);
    setBookingConfirmed(true);
    setShowBooking(false);
  };

  const handleChatWithUs = () => {
    // You can implement chat functionality here
    window.open('mailto:support@email.truenorthbusinessloan.ca', '_blank');
  };

  if (bookingConfirmed && bookingDetails) {
    return (
      <div className="min-h-screen bg-background overflow-x-hidden">
        <Header />
        <div className="container mx-auto px-4 py-12 max-w-full overflow-x-hidden">
          <div className="max-w-3xl mx-auto text-center space-y-8 overflow-x-hidden">
            <div className="space-y-4">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
              <h1 className="text-4xl font-bold text-primary">
                Booking Confirmed!
              </h1>
              <p className="text-xl text-muted-foreground">
                Your Pre-Offer Call is scheduled and confirmed.
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Your Appointment Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  <div>
                    <p className="font-medium">Date:</p>
                    <p className="text-muted-foreground">{bookingDetails.appointmentDate}</p>
                  </div>
                  <div>
                    <p className="font-medium">Time:</p>
                    <p className="text-muted-foreground">{bookingDetails.appointmentTime}</p>
                  </div>
                  <div>
                    <p className="font-medium">Duration:</p>
                    <p className="text-muted-foreground">15 minutes</p>
                  </div>
                  <div>
                    <p className="font-medium">Type:</p>
                    <p className="text-muted-foreground">Pre-Offer Call</p>
                  </div>
                </div>
                
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm">
                    <strong>Next Steps:</strong> You'll receive a confirmation email with your meeting link and preparation details within the next few minutes.
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Button onClick={() => navigate('/')} size="lg" variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Return to Homepage
              </Button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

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

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Header />
      <div className="container mx-auto px-4 py-6 md:py-12 max-w-full overflow-x-hidden">
        <div className="max-w-4xl mx-auto space-y-6 md:space-y-8 overflow-x-hidden">
          
          {!showBooking ? (
            <>
              {/* Hook Section */}
              <div className="text-center space-y-4 md:space-y-6 overflow-x-hidden">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary px-2 break-words">
                  {finalName ? `${finalName.split(' ')[0]}, your answers meet our first requirements.` : 'Your answers meet our first requirements.'}
                </h1>
                <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto px-2">
                  The next step is a full application. A lender reviews your business and makes any offer — we don't set rates or terms.
                </p>

                {/* Honest summary: the amount asked about + what happens next. */}
                <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-4 md:p-6 border border-green-200">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 items-center">
                    {/* Amount requested */}
                    <div className="lg:col-span-1 text-center">
                      <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-green-600 mb-1">
                        ${loanTerms.estimatedFunding.toLocaleString()}
                      </div>
                      <p className="text-sm md:text-base text-muted-foreground">Amount you asked about</p>
                    </div>

                    {/* What happens next */}
                    <div className="lg:col-span-2">
                      <Card className="bg-white/70 border-blue-200">
                        <CardContent className="space-y-2 p-4 text-left">
                          <div className="flex items-center gap-2">
                            <Shield className="h-5 w-5 text-blue-500 flex-shrink-0" />
                            <h3 className="text-sm md:text-base font-semibold text-foreground">What happens next</h3>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Lenders decide based on your real business activity, not a quiz. Complete your
                            application and we'll match you with lenders in our network who work with
                            businesses like yours. There's no cost to apply and it won't affect your credit score.
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </div>
              </div>

              {/* Call-to-Action Section */}
              <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                <CardHeader className="text-center p-4 pb-2 sm:p-6 md:pb-6">
                  <CardTitle className="text-lg leading-snug sm:text-2xl md:text-3xl px-0 sm:px-2">
                    Improve your chances of better offers by completing a full application.
                  </CardTitle>
                  <p className="text-sm sm:text-base text-muted-foreground mt-1 sm:mt-2 px-0 sm:px-2">
                    A funding specialist will review your application and follow up by phone or email.
                  </p>
                </CardHeader>
                <CardContent className="space-y-3 md:space-y-6 text-center p-3 pt-0 sm:p-6 sm:pt-0">
                   <div className="space-y-2 md:space-y-4 max-w-2xl mx-auto px-0 sm:px-2">
                     {!user && !authLoading && (
                       <EnhancedApplicationAuth 
                         ref={authRef}
                         email={finalEmail} 
                         name={finalName} 
                         onAuthSuccess={handleAuthSuccess} 
                       />
                     )}
                     
                      <Button 
                        size="lg" 
                        onClick={handleStartApplication}
                        className="bg-green-500 hover:bg-green-600 text-white text-sm sm:text-base md:text-xl py-3 md:py-6 px-3 md:px-12 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all w-full min-h-[52px] md:min-h-[72px] flex items-center justify-center cursor-pointer"
                        type="button"
                        disabled={authRef.current?.isLoading}
                      >
                        <CheckCircle className="w-4 h-4 md:w-5 md:h-5 mr-1 md:mr-2 flex-shrink-0" />
                        <span className="text-center leading-tight break-words">
                          {authRef.current?.isLoading ? 'Creating Account...' : 'Complete My Application'}
                        </span>
                      </Button>
                     
                     <p className="text-[11px] leading-snug md:text-sm text-muted-foreground">
                       A secured account is required to keep your information safe. The analysis will not affect your credit score - this will only be used to get customized offers for you.
                     </p>
                   </div>

                </CardContent>
              </Card>

            </>
          ) : (
            <>
              {/* Booking Calendar Section */}
              <div className="space-y-4 md:space-y-6">
                <div className="text-center">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowBooking(false)}
                    className="mb-3 md:mb-4 text-xs md:text-sm"
                  >
                    <ArrowLeft className="w-3 h-3 md:w-4 md:h-4 mr-2" />
                    Back to Results
                  </Button>
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-primary px-2">
                    Schedule Your Pre-Offer Call
                  </h1>
                  <p className="text-sm sm:text-base md:text-lg text-muted-foreground px-2">
                    Choose a convenient time for your 15-minute funding strategy call
                  </p>
                </div>

                <BookingCalendar 
                  onBookingConfirmed={handleBookingConfirmed}
                  userInfo={{
                    name: finalName,
                    email: finalEmail,
                    phone: finalPhone,
                    quizResponseId
                  }}
                />
              </div>
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Results;