import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import OpenLinksInNewTab from "@/components/OpenLinksInNewTab";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import HumanVerificationGate from "@/components/security/HumanVerificationGate";
import MobileFormAssist from "@/components/mobile/MobileFormAssist";
import DashboardRedirect from '@/components/DashboardRedirect';
import LegacyRedirect from '@/components/LegacyRedirect';
import { jobPath, servicePath } from '@/lib/publicPaths';

// The homepage stays in the main bundle so the first paint is instant.
import Index from "./pages/Index";

// Everything else is code-split: a visitor only downloads the page they open.
const Explore = lazy(() => import("./pages/Explore"));
const Academy = lazy(() => import('./pages/academy/Academy'));
const CourseDetail = lazy(() => import('./pages/academy/CourseDetail'));
const BecomeInstructor = lazy(() => import('./pages/academy/BecomeInstructor'));
const InstructorGuide = lazy(() => import('./pages/academy/InstructorGuide'));
const AcademyPricing = lazy(() => import('./pages/academy/AcademyPricing'));
const InstructorStudio = lazy(() => import('./pages/academy/InstructorStudio'));
const LiveClassroom = lazy(() => import('./pages/academy/LiveClassroom'));
const Courses = lazy(() => import('./pages/academy/Courses'));
const MyLearning = lazy(() => import('./pages/academy/MyLearning'));
const ExamGame = lazy(() => import('./pages/academy/ExamGame'));
const PublicJobs = lazy(() => import('./pages/jobs/PublicJobs'));
const ApplyJob = lazy(() => import('./pages/jobs/ApplyJob'));
const PostJob = lazy(() => import('./pages/jobs/PostJob'));
const MyJobs = lazy(() => import('./pages/jobs/MyJobs'));
const MyApplications = lazy(() => import('./pages/jobs/MyApplications'));
const Services = lazy(() => import("./pages/Services"));
const ServiceCategory = lazy(() => import("./pages/ServiceCategory"));
const GigDetails = lazy(() => import("./pages/GigDetails"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const DocsRoute = lazy(() => import("./pages/docs/DocsRoute"));
const FreelancerMarket = lazy(() => import("./pages/markets/FreelancerMarket"));
const Support = lazy(() => import("./pages/support/Support"));
const HelpCenter = lazy(() => import("./pages/support/HelpCenter"));
const SupportContact = lazy(() => import("./pages/support/Contact"));
const About = lazy(() => import("./pages/About"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Vip = lazy(() => import("./pages/Vip"));
const VipCheckout = lazy(() => import("./pages/VipCheckout"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const BuyerRegister = lazy(() => import("./pages/BuyerRegister"));
const FreelancerRegister = lazy(() => import("./pages/FreelancerRegister"));
const AuthCallback = lazy(() => import("./pages/AuthCallback"));
const RoleSelection = lazy(() => import("./pages/RoleSelection"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));
const UpgradeRole = lazy(() => import("./pages/UpgradeRole"));
const CompleteProfile = lazy(() => import("./pages/CompleteProfile"));
const CreateGig = lazy(() => import("./pages/CreateGig"));
const FreelancerDashboard = lazy(() => import("./pages/FreelancerDashboard"));
const BuyerDashboard = lazy(() => import("./pages/BuyerDashboard"));
const FreelancerGigs = lazy(() => import("./pages/freelancer/FreelancerGigs"));
const FreelancerOrders = lazy(() => import("./pages/freelancer/FreelancerOrders"));
const FreelancerMessages = lazy(() => import("./pages/freelancer/FreelancerMessages"));
const FreelancerDeliverWork = lazy(() => import("./pages/freelancer/FreelancerDeliverWork"));
const DeliverySuccess = lazy(() => import("./pages/freelancer/DeliverySuccess"));
const FreelancerOrderDetails = lazy(() => import("./pages/freelancer/FreelancerOrderDetails"));
const FreelancerWallet = lazy(() => import("./pages/freelancer/FreelancerWallet"));
const FreelancerWithdraw = lazy(() => import("./pages/freelancer/FreelancerWithdraw"));
const FreelancerSettings = lazy(() => import("./pages/freelancer/FreelancerSettings"));
const FreelancerProfile = lazy(() => import("./pages/freelancer/FreelancerProfile"));
const FreelancerVerify = lazy(() => import("./pages/freelancer/FreelancerVerify"));
const FreelancerProfilePage = lazy(() => import("./pages/FreelancerProfilePage"));
const BuyerBrowse = lazy(() => import("./pages/buyer/BuyerBrowse"));
const BuyerOrders = lazy(() => import("./pages/buyer/BuyerOrders"));
const BuyerMessages = lazy(() => import("./pages/buyer/BuyerMessages"));
const BuyerPayments = lazy(() => import("./pages/buyer/BuyerPayments"));
const BuyerSettings = lazy(() => import("./pages/buyer/BuyerSettings"));
const BuyerOrderDetails = lazy(() => import("./pages/buyer/BuyerOrderDetails"));
const SubmitRequirements = lazy(() => import("./pages/buyer/SubmitRequirements"));
const PaymentSuccess = lazy(() => import("./pages/buyer/PaymentSuccess"));
const PaymentPage = lazy(() => import("./pages/PaymentPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const MessagesRedirect = lazy(() => import("./pages/MessagesRedirect"));
const Inbox = lazy(() => import("./pages/Inbox"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const FounderDashboard = lazy(() => import("./pages/founder/FounderDashboard"));
const TermsOfService = lazy(() => import("./pages/legal/TermsOfService"));
const PrivacyPolicy = lazy(() => import("./pages/legal/PrivacyPolicy"));
const CookiePolicy = lazy(() => import("./pages/legal/CookiePolicy"));
const DeleteAccount = lazy(() => import("./pages/DeleteAccount"));

import CookieConsentManager from "@/components/cookies/CookieConsentManager";
import { ThemeProvider } from "./components/ThemeProvider";
import PresenceProvider from "./components/presence/PresenceProvider";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const RouteFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="h-8 w-8 rounded-full border-2 border-muted border-t-primary animate-spin" />
  </div>
);

const App = () => (
  <ThemeProvider>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LanguageProvider>
        <PresenceProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <HumanVerificationGate />

          <MobileFormAssist />

          <BrowserRouter>
            <OpenLinksInNewTab />
            <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/index" element={<Navigate to="/" replace />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/academy" element={<Academy />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/pricing" element={<AcademyPricing />} />
              <Route path="/academy/course/:courseId" element={<CourseDetail />} />
              <Route path="/academy/become-instructor" element={<BecomeInstructor />} />
              <Route path="/academy/instructor-guide" element={<InstructorGuide />} />
              <Route path="/academy/learning" element={<ProtectedRoute require="authenticated"><MyLearning /></ProtectedRoute>} />
              <Route path="/academy/studio" element={<InstructorStudio />} />
              <Route path="/academy/classroom/:sessionId" element={<LiveClassroom />} />
              <Route path="/academy/exam/:gameId" element={<ProtectedRoute require="authenticated"><ExamGame /></ProtectedRoute>} />
              <Route path="/jobs" element={<PublicJobs />} />
              <Route path="/jobs/:jobId" element={<LegacyRedirect to={p => jobPath(p.jobId || '')} />} />
              <Route path="/jobs/:jobId/apply" element={<ProtectedRoute require="freelancer"><ApplyJob /></ProtectedRoute>} />
              <Route path="/buyer/jobs" element={<ProtectedRoute require="buyer"><div className="min-h-screen bg-background p-4 sm:p-8"><MyJobs /></div></ProtectedRoute>} />
              <Route path="/buyer/jobs/new" element={<ProtectedRoute require="buyer"><PostJob /></ProtectedRoute>} />
              <Route path="/buyer/jobs/:jobId/edit" element={<ProtectedRoute require="buyer"><PostJob /></ProtectedRoute>} />
              <Route path="/freelancer/applications" element={<ProtectedRoute require="freelancer"><div className="min-h-screen bg-background p-4 sm:p-8"><MyApplications /></div></ProtectedRoute>} />
              <Route path="/services" element={<Services />} />
              <Route path="/services/:categorySlug" element={<ServiceCategory />} />
              <Route path="/services/:categorySlug/:subcategorySlug" element={<LegacyRedirect to={p => servicePath(p.categorySlug || '', p.subcategorySlug)} />} />
              <Route path="/gig/:slug" element={<GigDetails />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              {/* Documentation: /docs, /docs/:slug, /docs/:lang and /docs/:lang/:slug */}
              <Route path="/docs" element={<DocsRoute />} />
              <Route path="/docs/:a" element={<DocsRoute />} />
              <Route path="/docs/:a/:b" element={<DocsRoute />} />

              {/* Market / region landing pages */}
              <Route path="/freelancers/:market" element={<FreelancerMarket />} />

              {/* Support */}
              <Route path="/support" element={<Support />} />
              <Route path="/support/help-center" element={<HelpCenter />} />
              <Route path="/support/contact" element={<SupportContact />} />
              <Route path="/support/trust-safety" element={<LegacyRedirect to="/support/help-center" />} />
              <Route path="/about" element={<About />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/vip" element={<Vip />} />
              <Route path="/vip-checkout" element={<VipCheckout />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/register/buyer" element={<BuyerRegister />} />
              <Route path="/register/freelancer" element={<FreelancerRegister />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/auth/callback" element={<AuthCallback />} />

              {/* Email links land here and get routed to the right inbox */}
              <Route path="/messages" element={<MessagesRedirect />} />
              <Route path="/support/messages" element={<MessagesRedirect />} />
              {/* Universal inbox — works for every signed-in role */}
              <Route path="/inbox" element={<ProtectedRoute require="authenticated"><Inbox /></ProtectedRoute>} />

              <Route path="/verify-email" element={<ProtectedRoute require="authenticated"><VerifyEmail /></ProtectedRoute>} />
              <Route path="/select-role" element={<LegacyRedirect to="/choose-role" />} />
              <Route path="/choose-role" element={<ProtectedRoute require="authenticated"><RoleSelection /></ProtectedRoute>} />
              <Route path="/become-buyer" element={<ProtectedRoute><UpgradeRole role="buyer" /></ProtectedRoute>} />
              <Route path="/become-freelancer" element={<ProtectedRoute><UpgradeRole role="freelancer" /></ProtectedRoute>} />
              <Route path="/complete-profile/:role" element={<ProtectedRoute require="authenticated"><CompleteProfile /></ProtectedRoute>} />
              <Route path="/payment" element={<ProtectedRoute require="authenticated"><PaymentPage /></ProtectedRoute>} />
              <Route path="/buyer/payment-success" element={<ProtectedRoute require="authenticated"><PaymentSuccess /></ProtectedRoute>} />
              <Route path="/create-gig" element={<ProtectedRoute require="authenticated"><CreateGig /></ProtectedRoute>} />
              <Route path="/edit-gig/:gigId" element={<ProtectedRoute require="authenticated"><CreateGig /></ProtectedRoute>} />

              {/* Public Freelancer Profile Routes (slug based) */}
              <Route path="/profile/:freelancerId" element={<FreelancerProfilePage />} />

              {/* Freelancer Routes */}
              <Route path="/freelancer/dashboard" element={<ProtectedRoute require="freelancer"><FreelancerDashboard /></ProtectedRoute>} />
              <Route path="/freelancer/gigs" element={<DashboardRedirect role="freelancer" section="gigs" />} />
              <Route path="/freelancer/orders" element={<Navigate to="/freelancer/dashboard?section=orders" replace />} />
              <Route path="/freelancer/order/:orderId" element={<ProtectedRoute require="freelancer"><FreelancerOrderDetails /></ProtectedRoute>} />
              <Route path="/freelancer/messages" element={<DashboardRedirect role="freelancer" section="messages" />} />
              <Route path="/freelancer/deliver" element={<ProtectedRoute require="freelancer"><FreelancerDeliverWork /></ProtectedRoute>} />
              <Route path="/freelancer/delivery-success/:orderId" element={<ProtectedRoute require="freelancer"><DeliverySuccess /></ProtectedRoute>} />
              <Route path="/freelancer/wallet" element={<ProtectedRoute require="freelancer"><FreelancerWallet /></ProtectedRoute>} />
              <Route path="/freelancer/wallet/withdraw" element={<ProtectedRoute require="freelancer"><FreelancerWithdraw /></ProtectedRoute>} />
              <Route path="/freelancer/payouts" element={<LegacyRedirect to="/freelancer/dashboard?section=wallet" />} />
              <Route path="/freelancer/help" element={<DashboardRedirect role="freelancer" section="help" />} />
              <Route path="/freelancer/settings" element={<ProtectedRoute require="freelancer"><FreelancerSettings /></ProtectedRoute>} />
              <Route path="/freelancer/profile" element={<Navigate to="/freelancer/dashboard?section=profile" replace />} />
              <Route path="/freelancer/verify" element={<ProtectedRoute require="freelancer"><FreelancerVerify /></ProtectedRoute>} />

              {/* Public freelancer profile — MUST stay after the static /freelancer/* routes */}
              <Route path="/freelancer/:username" element={<FreelancerProfilePage />} />

              {/* Buyer Routes */}
              <Route path="/buyer/dashboard" element={<ProtectedRoute require="buyer"><BuyerDashboard /></ProtectedRoute>} />
              <Route path="/buyer/browse" element={<ProtectedRoute require="buyer"><BuyerBrowse /></ProtectedRoute>} />
              <Route path="/buyer/orders" element={<Navigate to="/buyer/dashboard?section=orders" replace />} />
              <Route path="/buyer/messages" element={<DashboardRedirect role="buyer" section="messages" />} />
              <Route path="/buyer/payments" element={<ProtectedRoute require="buyer"><BuyerPayments /></ProtectedRoute>} />
              <Route path="/buyer/help" element={<DashboardRedirect role="buyer" section="help" />} />
              <Route path="/buyer/settings" element={<Navigate to="/buyer/dashboard?section=settings" replace />} />
              <Route path="/buyer/order/:orderId" element={<ProtectedRoute require="buyer"><BuyerOrderDetails /></ProtectedRoute>} />
              <Route path="/buyer/orders/:orderId" element={<ProtectedRoute require="buyer"><BuyerOrderDetails /></ProtectedRoute>} />
              <Route path="/buyer/order/:orderId/requirements" element={<ProtectedRoute require="buyer"><SubmitRequirements /></ProtectedRoute>} />
              <Route path="/buyer/orders/:orderId/requirements" element={<ProtectedRoute require="buyer"><SubmitRequirements /></ProtectedRoute>} />

              {/* Legal Routes */}
              <Route path="/legal/terms" element={<TermsOfService />} />
              <Route path="/legal/privacy" element={<PrivacyPolicy />} />
              <Route path="/legal/cookies" element={<CookiePolicy />} />

              {/* Public account/data deletion request page (Google Play requirement) */}
              <Route path="/delete-account" element={<DeleteAccount />} />

              {/* Admin Routes */}
              <Route path="/admin/*" element={<AdminDashboard />} />

              {/* Private Founder Dashboard — access decided by the `founder` role in user_roles */}
              <Route path="/founders" element={<FounderDashboard />} />
              <Route path="/founders/*" element={<FounderDashboard />} />

              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
            <CookieConsentManager />
          </BrowserRouter>
        </TooltipProvider>
        </PresenceProvider>
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
