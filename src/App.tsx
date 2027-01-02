import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import { Routes, Route, BrowserRouter, Navigate, useLocation } from "react-router-dom";
// Defer heavy widgets to improve LCP/CLS
import { lazy, Suspense } from "react";
const LazySocialProofWidget = lazy(() => import("@/components/SocialProofWidget"));
import ConsentBanner from "@/components/ConsentBanner";
import WebMCPTools from "@/components/WebMCPTools";

import ScrollToTop from "@/components/ScrollToTop";
import { AuthProvider } from "@/hooks/use-auth";

// Home is the only page loaded eagerly (LCP). Quiz/Results load on navigation.
import Home from "./pages/Home";
const Quiz = lazy(() => import("./pages/Quiz"));
const Results = lazy(() => import("./pages/Results"));
import AdLanding from "./pages/AdLanding";

// Lazy load non-critical pages for better performance
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const About = lazy(() => import("./pages/About"));
const Partners = lazy(() => import("./pages/Partners"));
const IndustriesWeServe = lazy(() => import("./pages/IndustriesWeServe"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const EquipmentFinancing = lazy(() => import("./pages/EquipmentFinancing"));
const SmallBusinessLoans = lazy(() => import("./pages/SmallBusinessLoans"));
const MerchantCashAdvance = lazy(() => import("./pages/MerchantCashAdvance"));
const InvoiceFactoring = lazy(() => import("./pages/InvoiceFactoring"));
const EstablishedFranchises = lazy(() => import("./pages/EstablishedFranchises"));
const Transportation = lazy(() => import("./pages/Transportation"));
const Manufacturing = lazy(() => import("./pages/Manufacturing"));
const PropertyManagement = lazy(() => import("./pages/PropertyManagement"));
const SelfStorage = lazy(() => import("./pages/SelfStorage"));
const CannabisDispensary = lazy(() => import("./pages/CannabisDispensary"));
const Auth = lazy(() => import("./pages/Auth"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const Compare = lazy(() => import("./pages/Compare"));
const Application = lazy(() => import("./pages/Application"));
const ApplicationSuccess = lazy(() => import("./pages/ApplicationSuccess"));
const ApplicationStatus = lazy(() => import("./pages/ApplicationStatus"));
const EmailVerified = lazy(() => import("./pages/EmailVerified"));
const CanadianApplication = lazy(() => import("./pages/CanadianApplication"));
const BrokerSignup = lazy(() => import("./pages/BrokerSignup"));
const BrokerLeads = lazy(() => import("./pages/BrokerLeads"));
const BrokerLpVideo = lazy(() => import("./pages/BrokerLpVideo"));
const BrokerPaymentSuccess = lazy(() => import("./pages/BrokerPaymentSuccess"));
// Removed ConfirmPartner component
const NotFound = lazy(() => import("./pages/NotFound"));

// Loading component for lazy routes
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  </div>
);


// Everything inside the router. Kept separate from the router itself so the
// SSR/prerender entry can wrap it in a StaticRouter instead of a BrowserRouter
// (BrowserRouter needs window.history and cannot render on the server).
export const AppRoutes = () => {
  const [widgetsReady, setWidgetsReady] = React.useState(false);
  // Ad landing pages stay free of the social-proof popup.
  const { pathname } = useLocation();
  const isAdLanding = pathname.startsWith("/funding/") || pathname.startsWith("/broker-leads");
  React.useEffect(() => {
    const onLoad = () => setWidgetsReady(true);
    if (document.readyState === 'complete') setWidgetsReady(true);
    else window.addEventListener('load', onLoad);
    return () => window.removeEventListener('load', onLoad);
  }, []);

  return (
    <>
      <ScrollToTop />
      {/* Defer non-critical widgets until after load */}
      <Suspense fallback={null}>
        {widgetsReady && !isAdLanding && <LazySocialProofWidget />}
      </Suspense>
      <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/loan-estimator" element={<Suspense fallback={<PageLoader />}><Quiz /></Suspense>} />
              <Route path="/results/:responseId" element={<Suspense fallback={<PageLoader />}><Results /></Suspense>} />
              <Route path="/funding/:slug" element={<AdLanding />} />
              <Route path="/how-it-works" element={
                <Suspense fallback={<PageLoader />}>
                  <HowItWorks />
                </Suspense>
              } />
              <Route path="/about" element={
                <Suspense fallback={<PageLoader />}>
                  <About />
                </Suspense>
              } />
              <Route path="/partners" element={
                <Suspense fallback={<PageLoader />}>
                  <Partners />
                </Suspense>
              } />
              <Route path="/industries-we-serve" element={
                <Suspense fallback={<PageLoader />}>
                  <IndustriesWeServe />
                </Suspense>
              } />
              <Route path="/blog" element={
                <Suspense fallback={<PageLoader />}>
                  <Blog />
                </Suspense>
              } />
              <Route path="/blog/:slug" element={
                <Suspense fallback={<PageLoader />}>
                  <BlogPost />
                </Suspense>
              } />
              <Route path="/equipment-financing" element={
                <Suspense fallback={<PageLoader />}>
                  <EquipmentFinancing />
                </Suspense>
              } />
              <Route path="/small-business-loans" element={
                <Suspense fallback={<PageLoader />}>
                  <SmallBusinessLoans />
                </Suspense>
              } />
              <Route path="/merchant-cash-advance" element={
                <Suspense fallback={<PageLoader />}>
                  <MerchantCashAdvance />
                </Suspense>
              } />
              <Route path="/invoice-factoring" element={
                <Suspense fallback={<PageLoader />}>
                  <InvoiceFactoring />
                </Suspense>
              } />
              <Route path="/established-franchises" element={
                <Suspense fallback={<PageLoader />}>
                  <EstablishedFranchises />
                </Suspense>
              } />
              <Route path="/transportation" element={
                <Suspense fallback={<PageLoader />}>
                  <Transportation />
                </Suspense>
              } />
              <Route path="/manufacturing" element={
                <Suspense fallback={<PageLoader />}>
                  <Manufacturing />
                </Suspense>
              } />
              <Route path="/property-management" element={
                <Suspense fallback={<PageLoader />}>
                  <PropertyManagement />
                </Suspense>
              } />
              <Route path="/self-storage" element={
                <Suspense fallback={<PageLoader />}>
                  <SelfStorage />
                </Suspense>
              } />
              <Route path="/cannabis-dispensary" element={
                <Suspense fallback={<PageLoader />}>
                  <CannabisDispensary />
                </Suspense>
              } />
              <Route path="/compare" element={
                <Suspense fallback={<PageLoader />}>
                  <Compare />
                </Suspense>
              } />
              <Route path="/application-usa" element={<Navigate to="/application-canadian" replace />} />
              <Route path="/application-canadian" element={
                <Suspense fallback={<PageLoader />}>
                  <CanadianApplication />
                </Suspense>
              } />
              <Route path="/application-success" element={
                <Suspense fallback={<PageLoader />}>
                  <ApplicationSuccess />
                </Suspense>
              } />
              <Route path="/application-status" element={
                <Suspense fallback={<PageLoader />}>
                  <ApplicationStatus />
                </Suspense>
              } />
              <Route path="/email-verified" element={
                <Suspense fallback={<PageLoader />}>
                  <EmailVerified />
                </Suspense>
              } />
              <Route path="/auth" element={
                <Suspense fallback={<PageLoader />}>
                  <Auth />
                </Suspense>
              } />
              <Route path="/broker-signup" element={
                <Suspense fallback={<PageLoader />}>
                  <BrokerSignup />
                </Suspense>
              } />
              <Route path="/broker-leads" element={
                <Suspense fallback={<PageLoader />}>
                  <BrokerLeads />
                </Suspense>
              } />
              <Route path="/broker-lp-video" element={
                <Suspense fallback={<PageLoader />}>
                  <BrokerLpVideo />
                </Suspense>
              } />
              <Route path="/broker-payment-success" element={
                <Suspense fallback={<PageLoader />}>
                  <BrokerPaymentSuccess />
                </Suspense>
              } />
              {/* Removed confirm-partner route */}
              
              <Route path="/privacy" element={
                <Suspense fallback={<PageLoader />}>
                  <PrivacyPolicy />
                </Suspense>
              } />
              <Route path="/terms" element={
                <Suspense fallback={<PageLoader />}>
                  <TermsOfService />
                </Suspense>
              } />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={
                <Suspense fallback={<PageLoader />}>
                  <NotFound />
                </Suspense>
              } />
      </Routes>
    </>
  );
};

// Provider stack, router-agnostic. Shared by the browser entry and the
// prerender entry so the two can never drift apart.
export const AppProviders = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ConsentBanner />
      <WebMCPTools />
      {children}
    </TooltipProvider>
  </AuthProvider>
);

const App = () => (
  <AppProviders>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </AppProviders>
);

export default App;
