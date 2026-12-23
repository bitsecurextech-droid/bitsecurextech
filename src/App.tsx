import { Component, ReactNode, Suspense, lazy, useState, useEffect } from 'react';
import { useRoute } from './lib/router';
import { useAuth } from './lib/auth';
import { Background } from './components/Background';
import { ParticleBackground } from './components/ParticleBackground';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
const AIChat = lazy(() => import('./components/AIChat').then((m) => ({ default: m.AIChat })));
import { ScrollProgress } from './components/ScrollProgress';
import { CustomCursor } from './components/CustomCursor';
import { supabase } from './lib/supabase';

import { HomePage } from './pages/HomePage';
const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })));
const OffersPage = lazy(() => import('./pages/OffersPage').then((m) => ({ default: m.OffersPage })));
const CybersecurityPage = lazy(() => import('./pages/CybersecurityPage').then((m) => ({ default: m.CybersecurityPage })));
const PortfolioPage = lazy(() => import('./pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage })));
const CaseStudyPage = lazy(() => import('./pages/CaseStudyPage').then((m) => ({ default: m.CaseStudyPage })));
const BlogPage = lazy(() => import('./pages/BlogPage').then((m) => ({ default: m.BlogPage })));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage').then((m) => ({ default: m.BlogPostPage })));
import { NotFoundPage } from './pages/NotFoundPage';
const ToolsPage = lazy(() => import('./pages/ToolsPage').then((m) => ({ default: m.ToolsPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const PricingPage = lazy(() => import('./pages/PricingPage').then((m) => ({ default: m.PricingPage })));
const DigitalEcosystemPage = lazy(() => import('./pages/DigitalEcosystemPage').then((m) => ({ default: m.DigitalEcosystemPage })));
const WebDevelopmentPage = lazy(() => import('./pages/WebDevelopmentPage').then((m) => ({ default: m.WebDevelopmentPage })));
const SoftwareSolutionsPage = lazy(() => import('./pages/SoftwareSolutionsPage').then((m) => ({ default: m.SoftwareSolutionsPage })));
const AIAutomationPage = lazy(() => import('./pages/AIAutomationPage').then((m) => ({ default: m.AIAutomationPage })));
const CloudSolutionsPage = lazy(() => import('./pages/CloudSolutionsPage').then((m) => ({ default: m.CloudSolutionsPage })));
const MobileAppDevelopmentPage = lazy(() => import('./pages/MobileAppDevelopmentPage').then((m) => ({ default: m.MobileAppDevelopmentPage })));
const DigitalMarketingPage = lazy(() => import('./pages/DigitalMarketingPage').then((m) => ({ default: m.DigitalMarketingPage })));
const SEOPage = lazy(() => import('./pages/SEOPage').then((m) => ({ default: m.SEOPage })));
const SocialMediaMarketingPage = lazy(() => import('./pages/SocialMediaMarketingPage').then((m) => ({ default: m.SocialMediaMarketingPage })));
const ContentMarketingPage = lazy(() => import('./pages/ContentMarketingPage').then((m) => ({ default: m.ContentMarketingPage })));
const PenetrationTestingPage = lazy(() => import('./pages/PenetrationTestingPage').then((m) => ({ default: m.PenetrationTestingPage })));
const EcommerceDevelopmentPage = lazy(() => import('./pages/EcommerceDevelopmentPage').then((m) => ({ default: m.EcommerceDevelopmentPage })));
const ShopifyStoresPage = lazy(() => import('./pages/ShopifyStoresPage').then((m) => ({ default: m.ShopifyStoresPage })));
const MarketplacePage = lazy(() => import('./pages/MarketplacePage').then((m) => ({ default: m.MarketplacePage })));
const CareersPage = lazy(() => import('./pages/CareersPage').then((m) => ({ default: m.CareersPage })));
const PartnersPage = lazy(() => import('./pages/PartnersPage').then((m) => ({ default: m.PartnersPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const ReviewsPage = lazy(() => import('./pages/ReviewsPage').then((m) => ({ default: m.ReviewsPage })));
const DisclosurePage = lazy(() => import('./pages/DisclosurePage').then((m) => ({ default: m.DisclosurePage })));
const BugBountyPage = lazy(() => import('./pages/BugBountyPage').then((m) => ({ default: m.BugBountyPage })));
const CalculatorPage = lazy(() => import('./pages/CalculatorPage').then((m) => ({ default: m.CalculatorPage })));
import { MaintenancePage } from './pages/MaintenancePage';
const PrivacyPolicyPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPolicyPage })));
const PromoPopup = lazy(() => import('./components/PromoPopup').then((m) => ({ default: m.PromoPopup })));
const CookieConsent = lazy(() => import('./components/CookieConsent').then((m) => ({ default: m.CookieConsent })));
const GrowthPage = lazy(() => import('./pages/GrowthPage').then((m) => ({ default: m.GrowthPage })));
const ChristmasPromoPage = lazy(() => import('./pages/ChristmasPromoPage').then((m) => ({ default: m.ChristmasPromoPage })));
const TermsPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.TermsPage })));
const GHLPage = lazy(() => import('./pages/GHLPage').then((m) => ({ default: m.GHLPage })));
const KajabiPage = lazy(() => import('./pages/KajabiPage').then((m) => ({ default: m.KajabiPage })));

const PortalPage = lazy(() => import('./pages/PortalPage').then((m) => ({ default: m.PortalPage })));
const AdminPage = lazy(() => import('./pages/admin'));

class ErrorBoundary extends Component<{ children: ReactNode }> {
  state = { hasError: false, error: null as any };

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, info: any) {
    console.error('🚨 GLOBAL CRASH DETECTED:', error);
    console.error('📂 Component Stack:', info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-navy-950 p-6 text-center">
          <div className="max-w-2xl rounded-2xl border border-red-500/30 bg-red-500/10 p-8">
            <h1 className="text-2xl font-bold text-red-400">App Crash Detected</h1>
            <p className="mt-2 text-sm text-slate-400">
              An error occurred while rendering the page. Check your browser console.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-700"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function useMaintenance() {
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkMaintenance = async () => {
      try {
        const { data, error } = await supabase
          .from('settings')
          .select('key, value')
          .in('key', ['maintenance_mode', 'maintenance_message']);

        if (error) {
          console.error('Error checking maintenance:', error);
          setLoading(false);
          return;
        }

        const mode = data?.find((d: any) => d.key === 'maintenance_mode');
        const message = data?.find((d: any) => d.key === 'maintenance_message');

        setIsMaintenance(mode?.value === 'true' || mode?.value === true);
        setMaintenanceMessage(
          message?.value || 'We are currently performing maintenance. We will be back soon!'
        );
      } catch (err) {
        console.error('Maintenance check error:', err);
      } finally {
        setLoading(false);
      }
    };

    checkMaintenance();
    const interval = setInterval(checkMaintenance, 30000);
    return () => clearInterval(interval);
  }, []);

  return { isMaintenance, maintenanceMessage, loading };
}

const PageLoader = () => (
  <div className="flex h-[60vh] items-center justify-center">
    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-cyber-500 border-t-transparent" />
  </div>
);

function App() {
  useAuth();
  const route = useRoute();
  const path = route.path;
  const { isMaintenance, maintenanceMessage } = useMaintenance();

  const showMaintenance = isMaintenance && path !== '/admin' && path !== '/portal';

  if (showMaintenance) {
    return (
      <ErrorBoundary>
        <MaintenancePage message={maintenanceMessage} />
      </ErrorBoundary>
    );
  }

  // Growth network page: standalone on growth.bitsecurextech.com (and /growth on the main site)
  const isGrowthHost = typeof window !== 'undefined' && window.location.hostname.startsWith('growth.');
  if (path === '/growth' && typeof window !== 'undefined' && window.location.hostname.endsWith('bitsecurextech.com') && !isGrowthHost) {
    window.location.replace('https://growth.bitsecurextech.com/');
    return null;
  }
  if (path === '/growth' || path.startsWith('/growth/') || (isGrowthHost && path !== '/privacy-policy' && path !== '/terms')) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div className="min-h-screen bg-[#f6f9ff]" />}>
          <GrowthPage />
          <CookieConsent />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Christmas promo: standalone landing page on deals.bitsecurextech.com (and /christmas on the main site)
  const isDealsHost = typeof window !== 'undefined' && window.location.hostname.startsWith('deals.');
  if (path === '/christmas' || (isDealsHost && path !== '/privacy-policy' && path !== '/terms')) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div className="min-h-screen bg-navy-950" />}>
          <ChristmasPromoPage />
          <CookieConsent />
        </Suspense>
      </ErrorBoundary>
    );
  }

  let PageComponent = NotFoundPage;

  if (path === '/') PageComponent = HomePage;
  else if (path === '/services') PageComponent = ServicesPage;
  else if (path.startsWith('/services/')) PageComponent = ServiceDetailPage;
  else if (path === '/web-development') PageComponent = WebDevelopmentPage;
  else if (path === '/software-solutions') PageComponent = SoftwareSolutionsPage;
  else if (path === '/ai-automation') PageComponent = AIAutomationPage;
  else if (path === '/cloud-solutions') PageComponent = CloudSolutionsPage;
  else if (path === '/mobile-app-development') PageComponent = MobileAppDevelopmentPage;
  else if (path === '/digital-marketing') PageComponent = DigitalMarketingPage;
  else if (path === '/seo') PageComponent = SEOPage;
  else if (path === '/social-media-marketing') PageComponent = SocialMediaMarketingPage;
  else if (path === '/content-marketing') PageComponent = ContentMarketingPage;
  else if (path === '/cybersecurity') PageComponent = CybersecurityPage;
  else if (path === '/penetration-testing') PageComponent = PenetrationTestingPage;
  else if (path === '/ecommerce-development') PageComponent = EcommerceDevelopmentPage;
  else if (path === '/shopify-stores') PageComponent = ShopifyStoresPage;
  else if (path === '/marketplace') PageComponent = MarketplacePage;
  else if (path === '/ecosystem') PageComponent = DigitalEcosystemPage;
  else if (path === '/about') PageComponent = AboutPage;
  else if (path === '/careers') PageComponent = CareersPage;
  else if (path === '/partners') PageComponent = PartnersPage;
  else if (path === '/blog') PageComponent = BlogPage;
  else if (path.startsWith('/blog/')) PageComponent = BlogPostPage;
  else if (path === '/case-studies') PageComponent = CaseStudyPage;
  else if (path === '/reports') PageComponent = ReportsPage;
  else if (path === '/tools') PageComponent = ToolsPage;
  else if (path === '/calculator') PageComponent = CalculatorPage;
  else if (path === '/offers') PageComponent = OffersPage;
  else if (path === '/portfolio') PageComponent = PortfolioPage;
  else if (path === '/contact') PageComponent = ContactPage;
  else if (path === '/portal') PageComponent = PortalPage;
  else if (path === '/admin') PageComponent = AdminPage;
  else if (path === '/pricing') PageComponent = PricingPage;
  else if (path === '/reviews') PageComponent = ReviewsPage;
  else if (path === '/disclosure') PageComponent = DisclosurePage;
  else if (path === '/bug-bounty') PageComponent = BugBountyPage;
  else if (path === '/gohighlevel') PageComponent = GHLPage;
  else if (path === '/kajabi') PageComponent = KajabiPage;
  else if (path === '/privacy-policy' || path === '/privacy') PageComponent = PrivacyPolicyPage;
  else if (path === '/terms' || path === '/terms-of-service') PageComponent = TermsPage;

  return (
    <ErrorBoundary>
      <div className="site relative min-h-screen">
        <Background />
        <ParticleBackground />
        <CustomCursor />
        <ScrollProgress />

        {path !== '/admin' && <Navbar />}

        <main>
          <Suspense fallback={<PageLoader />}>
            <PageComponent />
          </Suspense>
        </main>

        {path !== '/admin' && <Footer />}

        <Suspense fallback={null}>
          <AIChat />
          <CookieConsent />
          <PromoPopup />
        </Suspense>
      </div>
    </ErrorBoundary>
  );
}

export default App;
