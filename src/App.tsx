import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppLayout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import {
  CartPage,
  CheckoutPage,
  CollectionsPage,
  GiftStudioPage,
  OrderSuccessPage,
  ProductDetailPage,
  SearchPage,
  ShopPage,
  TrackOrderPage,
} from './pages/ShopPages';
import { JourneyPage, MamaToolsPage } from './pages/JourneyAndToolsPages';
import {
  AcademyPage,
  ArticleDetailPage,
  AssistantPage,
  CommunityPage,
} from './pages/AcademyAndCommunityPages';
import {
  AccountPage,
  AffiliatePage,
  AuthPage,
  B2BPage,
  InfoAndLegalPage,
  RewardsPage,
} from './pages/AccountAndPartnerPages';
import { AdminPortal } from './pages/AdminPortal';

const RouteView: React.FC = () => {
  const { path, navigate } = useApp();
  const clean = path === '/' ? '/' : path.replace(/\/+$/, '');

  // Admin portal routes
  if (clean === '/admin' || clean.startsWith('/admin/')) {
    return <AdminPortal subRoute={clean} />;
  }

  // Homepage
  if (clean === '/') return <HomePage />;

  // Public & Commerce routes
  if (clean === '/about') return <InfoAndLegalPage pageKey="about" />;
  if (clean === '/shop') return <ShopPage />;
  if (clean.startsWith('/shop/category/')) {
    return <ShopPage categorySlug={clean.slice('/shop/category/'.length)} />;
  }
  if (clean.startsWith('/product/')) {
    return <ProductDetailPage slug={clean.slice('/product/'.length)} />;
  }
  if (clean === '/collections') return <CollectionsPage />;
  if (clean === '/combos') return <ShopPage filterMode="combos" />;
  if (clean === '/promotions') return <ShopPage filterMode="promotions" />;
  if (clean === '/gift') return <GiftStudioPage />;
  if (clean === '/cart') return <CartPage />;
  if (clean === '/checkout') return <CheckoutPage />;
  if (clean === '/order-success') return <OrderSuccessPage />;
  if (clean === '/track-order') return <TrackOrderPage />;
  if (clean === '/stores') return <InfoAndLegalPage pageKey="stores" />;
  if (clean === '/contact') return <InfoAndLegalPage pageKey="contact" />;
  if (clean === '/faq') return <InfoAndLegalPage pageKey="faq" />;
  if (clean === '/search') return <SearchPage />;

  // Mama Journey routes
  if (clean === '/journey') return <JourneyPage />;
  if (clean === '/journey/pre-pregnancy') return <JourneyPage stage="pre-pregnancy" />;
  if (clean === '/journey/pregnancy') return <JourneyPage stage="pregnancy" />;
  if (clean === '/journey/postpartum') return <JourneyPage stage="postpartum" />;
  if (clean === '/journey/my-plan') return <JourneyPage stage="my-plan" />;
  if (clean.startsWith('/journey/week/')) {
    const num = Number(clean.slice('/journey/week/'.length));
    return <JourneyPage stage="pregnancy" week={Number.isFinite(num) ? Math.max(1, Math.min(42, num)) : 12} />;
  }

  // Mama Tools routes
  if (clean === '/tools') return <MamaToolsPage />;
  if (clean === '/tools/pregnancy-calculator') return <MamaToolsPage initialTool="pregnancy-calculator" />;
  if (clean === '/tools/due-date') return <MamaToolsPage initialTool="due-date" />;
  if (clean === '/tools/nutrition-diary') return <MamaToolsPage initialTool="nutrition-diary" />;
  if (clean === '/tools/water-tracker') return <MamaToolsPage initialTool="water-tracker" />;
  if (clean === '/tools/hospital-bag') return <MamaToolsPage initialTool="hospital-bag" />;
  if (clean === '/tools/appointment-reminder') return <MamaToolsPage initialTool="appointment-reminder" />;
  if (clean === '/tools/mom-journal') return <MamaToolsPage initialTool="mom-journal" />;

  // Mama Academy routes
  if (clean === '/academy') return <AcademyPage />;
  if (clean.startsWith('/academy/category/')) {
    return <AcademyPage categorySlug={clean.slice('/academy/category/'.length)} />;
  }
  if (clean.startsWith('/academy/article/')) {
    return <ArticleDetailPage slug={clean.slice('/academy/article/'.length)} />;
  }
  if (clean === '/academy/videos') return <AcademyPage section="videos" />;
  if (clean === '/academy/experts') return <AcademyPage section="experts" />;
  if (clean === '/academy/workshops') return <AcademyPage section="workshops" />;

  // Community routes
  if (clean === '/community' || clean === '/community/groups' || clean === '/community/events') {
    return <CommunityPage />;
  }
  if (clean.startsWith('/community/group/')) {
    return <CommunityPage groupSlug={clean.slice('/community/group/'.length)} />;
  }
  if (clean.startsWith('/community/post/')) {
    return <CommunityPage />;
  }

  // AI Assistant
  if (clean === '/assistant') return <AssistantPage />;

  // Rewards
  if (clean === '/rewards') return <RewardsPage tab="overview" />;
  if (clean === '/rewards/benefits') return <RewardsPage tab="benefits" />;
  if (clean === '/rewards/redeem') return <RewardsPage tab="redeem" />;

  // Partner & Affiliate
  if (clean === '/partner' || clean === '/partner/register' || clean === '/affiliate') {
    return <AffiliatePage tab="overview" />;
  }
  if (clean.startsWith('/affiliate/')) {
    return <AffiliatePage tab={clean.slice('/affiliate/'.length)} />;
  }

  // B2B
  if (clean === '/b2b' || clean === '/b2b/register') return <B2BPage tab="overview" />;
  if (clean.startsWith('/b2b/')) {
    return <B2BPage tab={clean.slice('/b2b/'.length)} />;
  }

  // Auth & Account
  if (clean === '/login') return <AuthPage mode="login" />;
  if (clean === '/register') return <AuthPage mode="register" />;
  if (clean === '/account') return <AccountPage />;
  if (clean.startsWith('/account/')) {
    return <AccountPage section={clean.slice('/account/'.length)} />;
  }

  // Legal pages
  const legalKeys = [
    'privacy',
    'terms',
    'shipping-policy',
    'return-policy',
    'payment-policy',
    'community-guidelines',
    'medical-disclaimer',
  ];
  const bare = clean.slice(1);
  if (legalKeys.includes(bare)) {
    return <InfoAndLegalPage pageKey={bare} />;
  }

  // Clean 404 fallback
  return (
    <div className="max-w-[700px] mx-auto px-4 py-20 text-center space-y-4">
      <p className="text-xs font-mono text-[#786F65]">404</p>
      <h1 className="text-2xl font-bold">Không tìm thấy trang này</h1>
      <p className="text-sm text-[#786F65]">Đường dẫn {clean} hiện không tồn tại hoặc đã thay đổi.</p>
      <button
        type="button"
        onClick={() => navigate('/')}
        className="px-5 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium"
      >
        Quay về trang chủ
      </button>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppLayout>
        <RouteView />
      </AppLayout>
    </AppProvider>
  );
}
