import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Compass,
  Globe,
  Home,
  Menu,
  Minus,
  Moon,
  Plus,
  Search,
  ShoppingBag,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatVnd } from '../lib/format';
import { OfflineIndicator, PWAInstallButton, UpdatePrompt } from './PWA';
import { EASE_OUT_EXPO, ScrollProgressBar } from './Motion';

export const BrandLogo: React.FC<{ onClick?: () => void }> = ({ onClick }) => {
  const { brandSettings } = useApp();
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-[#426D58]"
    >
      <motion.svg
        width="28"
        height="28"
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="shrink-0"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      >
        <rect width="64" height="64" rx="14" fill="#426D58" />
        <circle cx="32" cy="32" r="18" fill="none" stroke="#F1E8DF" strokeWidth="2.5" />
        <path
          d="M22 39V27c0-1 1.2-1.6 2-.9l8 6.6 8-6.6c.8-.7 2-.1 2 .9v12"
          fill="none"
          stroke="#FFFCF7"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="22" r="2.6" fill="#C59C83" />
      </motion.svg>
      <span className="text-base font-bold tracking-tight text-[#26382E] dark:text-[#F1ECE4]">
        {brandSettings.brandName}
      </span>
    </button>
  );
};

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    path,
    navigate,
    lang,
    setLang,
    dark,
    toggleDark,
    brandSettings,
    cart,
    cartCount,
    products,
    updateCartQty,
    removeFromCart,
    cartDrawerOpen,
    setCartDrawerOpen,
    toasts,
    user,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isAdminRoute = path.startsWith('/admin');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '/', label: lang === 'vi' ? 'Trang chủ' : 'Home' },
    { href: '/shop', label: lang === 'vi' ? 'Sản phẩm' : 'Shop' },
    { href: '/journey', label: lang === 'vi' ? 'Hành trình' : 'Journey' },
    { href: '/academy', label: lang === 'vi' ? 'Kiến thức' : 'Academy' },
    { href: '/tools', label: lang === 'vi' ? 'Tiện ích' : 'Tools' },
    { href: '/partner', label: lang === 'vi' ? 'Đối tác' : 'Partners' },
  ];

  const cartLines = cart
    .map((line) => {
      const product = products.find((p) => p.id === line.productId);
      const variant = product?.variants.find((v) => v.id === line.variantId);
      if (!product || !variant) return null;
      const price = variant.promoPriceVnd ?? variant.priceVnd;
      return { ...line, product, variant, price, lineTotal: price * line.quantity };
    })
    .filter(Boolean) as Array<{
    productId: string;
    variantId: string;
    quantity: number;
    product: (typeof products)[number];
    variant: (typeof products)[number]['variants'][number];
    price: number;
    lineTotal: number;
  }>;

  const subtotal = cartLines.reduce((sum, x) => sum + x.lineTotal, 0);

  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#FFFCF7] dark:bg-[#161E1A] text-[#26382E] dark:text-[#F1ECE4]">
        {children}
        <ToastStack toasts={toasts} />
        <OfflineIndicator />
        <UpdatePrompt />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFCF7] dark:bg-[#161E1A] text-[#26382E] dark:text-[#F1ECE4] pb-16 md:pb-0">
      {/* Dismissible Slim Announcement Bar */}
      <AnimatePresence initial={false}>
        {!bannerDismissed &&
          brandSettings.homepageSections.find((s) => s.id === 'announcement')?.enabled && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              className="overflow-hidden bg-[#426D58] text-[#FFFCF7]"
            >
              <div className="text-xs px-4 py-2 flex items-center justify-center gap-3 relative">
                <span className="text-center truncate pr-6">{brandSettings.announcementText}</span>
                <button
                  type="button"
                  onClick={() => setBannerDismissed(true)}
                  aria-label="Ẩn thông báo"
                  className="absolute right-3 p-1 text-[#F1E8DF] hover:text-white transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
      </AnimatePresence>

      {/* Sticky Header (single clean row with animated underline & scroll progress bar) */}
      <header
        className={`sticky top-0 z-30 border-b transition-colors duration-300 backdrop-blur-md ${
          scrolled
            ? 'border-[#D9CFC2] dark:border-[#34423A] bg-[#FFFCF7]/98 dark:bg-[#161E1A]/98'
            : 'border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7]/90 dark:bg-[#161E1A]/90'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu"
              className="md:hidden p-2 -ml-2 text-[#26382E] dark:text-[#F1ECE4]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <BrandLogo onClick={() => navigate('/')} />
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#786F65] dark:text-[#B9B2A8]">
            {navLinks.map((item) => {
              const active = item.href === '/' ? path === '/' : path.startsWith(item.href);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.href);
                  }}
                  className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors ${
                    active
                      ? 'text-[#26382E] dark:text-[#F1ECE4]'
                      : 'hover:text-[#26382E] dark:hover:text-[#F1ECE4]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="header-nav-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#426D58] dark:bg-[#98BBA9]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/search')}
              aria-label={lang === 'vi' ? 'Tìm kiếm' : 'Search'}
              className="p-2 rounded-md text-[#26382E] dark:text-[#F1ECE4] hover:bg-[#F1E8DF] dark:hover:bg-[#232D27] transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
              aria-label="Switch language"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium text-[#786F65] dark:text-[#B9B2A8] hover:bg-[#F1E8DF] dark:hover:bg-[#232D27] whitespace-nowrap transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'VI' : 'EN'}
            </button>
            <button
              type="button"
              onClick={toggleDark}
              aria-label="Đổi giao diện sáng/tối"
              className="p-2 rounded-md text-[#26382E] dark:text-[#F1ECE4] hover:bg-[#F1E8DF] dark:hover:bg-[#232D27] transition-colors"
            >
              <motion.span
                key={dark ? 'sun' : 'moon'}
                initial={{ rotate: -25, opacity: 0.4, scale: 0.85 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className="block"
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </motion.span>
            </button>
            <button
              type="button"
              onClick={() => navigate(user ? '/account' : '/login')}
              aria-label="Tài khoản"
              className="p-1.5 rounded-md text-[#26382E] dark:text-[#F1ECE4] hover:bg-[#F1E8DF] dark:hover:bg-[#232D27] transition-colors"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover border border-[#E3DBD0] dark:border-[#34423A]"
                />
              ) : (
                <User className="w-4 h-4 m-0.5" />
              )}
            </button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Giỏ hàng"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-xs font-medium hover:bg-[#355947] transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <ShoppingBag className="w-4 h-4" />
              <motion.span
                key={cartCount}
                initial={{ scale: 1.35 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              >
                {cartCount}
              </motion.span>
            </motion.button>
          </div>
        </div>
        <ScrollProgressBar />
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-[#E3DBD0] dark:border-[#2C3932] bg-[#F1E8DF] dark:bg-[#1B241F] text-[#26382E] dark:text-[#F1ECE4] mt-16">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <BrandLogo onClick={() => navigate('/')} />
            <p className="mt-3 text-sm text-[#786F65] dark:text-[#B9B2A8] max-w-sm leading-relaxed">
              {brandSettings.taglineVi} — {brandSettings.taglineEn}
            </p>
            <p className="mt-3 text-xs text-[#786F65] dark:text-[#A9A39A]">
              {brandSettings.companyName} · {brandSettings.environment.toUpperCase()} MODE · VND · Asia/Ho_Chi_Minh
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <PWAInstallButton />
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="text-xs font-medium underline underline-offset-4 text-[#426D58] dark:text-[#98BBA9] hover:text-[#26382E] dark:hover:text-[#F1ECE4]"
              >
                Admin Portal
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Mua sắm & Quà tặng</h3>
            <ul className="space-y-2 text-sm text-[#786F65] dark:text-[#B9B2A8]">
              {[
                ['/shop', 'Cửa hàng'],
                ['/collections', 'Bộ sưu tập'],
                ['/combos', 'Combo tiết kiệm'],
                ['/gift', 'Mama Gift Studio'],
                ['/track-order', 'Tra cứu đơn hàng'],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} onClick={(e) => { e.preventDefault(); navigate(href); }} className="mc-underline-link hover:text-[#426D58] dark:hover:text-[#F1ECE4]">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Đồng hành cùng mẹ</h3>
            <ul className="space-y-2 text-sm text-[#786F65] dark:text-[#B9B2A8]">
              {[
                ['/journey', 'Mama Journey'],
                ['/tools', '15 Tiện ích thông minh'],
                ['/academy', 'Mama Academy'],
                ['/community', 'Cộng đồng kiểm duyệt'],
                ['/assistant', 'Trợ lý Mama AI'],
                ['/rewards', 'Mama Rewards'],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} onClick={(e) => { e.preventDefault(); navigate(href); }} className="mc-underline-link hover:text-[#426D58] dark:hover:text-[#F1ECE4]">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Đối tác & Pháp lý</h3>
            <ul className="space-y-2 text-sm text-[#786F65] dark:text-[#B9B2A8]">
              {[
                ['/partner', 'Cổng Đối tác'],
                ['/affiliate', 'Cộng tác viên'],
                ['/b2b', 'B2B / Nhà thuốc'],
                ['/privacy', 'Bảo mật dữ liệu'],
                ['/terms', 'Điều khoản sử dụng'],
                ['/medical-disclaimer', 'Miễn trừ y khoa'],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} onClick={(e) => { e.preventDefault(); navigate(href); }} className="mc-underline-link hover:text-[#426D58] dark:hover:text-[#F1ECE4]">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-[#E3DBD0] dark:border-[#2C3932]">
          <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#786F65] dark:text-[#A9A39A]">
            <span>© 2026 {brandSettings.companyName}. Phiên bản V1.0.0.</span>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="mc-underline-link font-medium text-[#26382E] dark:text-[#F1ECE4]"
              >
                Powered by <span className="font-semibold text-[#426D58] dark:text-[#98BBA9]">NEXO ONE</span>
              </button>
              <span aria-hidden="true">·</span>
              <span>NEXO ERP · VinaOffice AI · Socivi Ready</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (5 items per spec) */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7]/95 dark:bg-[#161E1A]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 h-14">
          {[
            { href: '/', label: 'Trang chủ', icon: Home },
            { href: '/shop', label: 'Cửa hàng', icon: ShoppingBag },
            { href: '/journey', label: 'Hành trình', icon: Compass },
            { href: '/academy', label: 'Kiến thức', icon: BookOpen },
            { href: user ? '/account' : '/login', label: 'Cá nhân', icon: User },
          ].map((item) => {
            const Icon = item.icon;
            const active = item.href === '/' ? path === '/' : path.startsWith(item.href);
            return (
              <button
                key={item.href}
                type="button"
                onClick={() => navigate(item.href)}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'text-[#426D58] dark:text-[#98BBA9]'
                    : 'text-[#786F65] dark:text-[#A9A39A]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-indicator"
                    className="absolute top-0 left-3 right-3 h-[2px] bg-[#426D58] dark:bg-[#98BBA9]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
              className="relative z-10 w-72 max-w-[85vw] h-full bg-[#FFFCF7] dark:bg-[#1C2420] border-r border-[#E3DBD0] dark:border-[#2C3932] p-5 flex flex-col overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#E3DBD0] dark:border-[#2C3932]">
                <BrandLogo onClick={() => { navigate('/'); setMobileMenuOpen(false); }} />
                <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Đóng menu" className="p-1.5">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-4 space-y-1 flex-1">
                {[
                  ['/', 'Trang chủ'],
                  ['/shop', 'Sản phẩm'],
                  ['/collections', 'Bộ sưu tập'],
                  ['/combos', 'Combo'],
                  ['/gift', 'Mama Gift Studio'],
                  ['/journey', 'Mama Journey'],
                  ['/tools', '15 Tiện ích'],
                  ['/academy', 'Mama Academy'],
                  ['/community', 'Cộng đồng'],
                  ['/assistant', 'Trợ lý Mama AI'],
                  ['/rewards', 'Mama Rewards'],
                  ['/partner', 'Đối tác'],
                  ['/affiliate', 'Cộng tác viên'],
                  ['/b2b', 'B2B Portal'],
                  ['/stores', 'Hệ thống cửa hàng'],
                  ['/contact', 'Liên hệ'],
                  ['/admin', 'Admin Portal'],
                ].map(([href, label]) => (
                  <button
                    key={href}
                    type="button"
                    onClick={() => {
                      navigate(href);
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium text-[#26382E] dark:text-[#F1ECE4] hover:bg-[#F1E8DF] dark:hover:bg-[#232D27] transition-colors"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="pt-4 border-t border-[#E3DBD0] dark:border-[#2C3932] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
                  className="text-xs font-medium text-[#426D58] dark:text-[#98BBA9]"
                >
                  Ngôn ngữ: {lang === 'vi' ? 'Tiếng Việt' : 'English'}
                </button>
                <PWAInstallButton />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Slide-out Shopping Cart Drawer */}
      <AnimatePresence>
        {cartDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
              onClick={() => setCartDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
              className="relative z-10 w-full max-w-md h-full bg-[#FFFCF7] dark:bg-[#1C2420] border-l border-[#E3DBD0] dark:border-[#2C3932] flex flex-col"
            >
              <div className="px-5 py-4 border-b border-[#E3DBD0] dark:border-[#2C3932] flex items-center justify-between">
                <h2 className="text-base font-semibold">Giỏ hàng ({cartCount})</h2>
                <button type="button" onClick={() => setCartDrawerOpen(false)} aria-label="Đóng giỏ hàng" className="p-1.5">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {cartLines.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBag className="w-8 h-8 text-[#C59C83] mx-auto mb-3" />
                    <p className="text-sm text-[#786F65] dark:text-[#B9B2A8]">Giỏ hàng hiện đang trống.</p>
                    <button
                      type="button"
                      onClick={() => { setCartDrawerOpen(false); navigate('/shop'); }}
                      className="mt-4 px-4 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947] transition-colors"
                    >
                      Khám phá sản phẩm
                    </button>
                  </div>
                ) : (
                  <AnimatePresence initial={false}>
                    {cartLines.map((line) => (
                      <motion.div
                        key={`${line.productId}-${line.variantId}`}
                        layout
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                        className="flex gap-3 pb-4 border-b border-[#F1E8DF] dark:border-[#28332D]"
                      >
                        <img
                          src={line.product.images[0]}
                          alt={line.product.name}
                          loading="lazy"
                          className="w-16 h-16 rounded-md object-cover bg-[#F1E8DF] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{line.product.name}</p>
                          <p className="text-xs text-[#786F65] dark:text-[#A9A39A]">{line.variant.label}</p>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#E3DBD0] dark:border-[#2F3D36] rounded-md">
                              <button
                                type="button"
                                onClick={() => updateCartQty(line.productId, line.variantId, line.quantity - 1)}
                                className="p-1.5"
                                aria-label="Giảm số lượng"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2.5 text-xs tabular-nums">{line.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(line.productId, line.variantId, line.quantity + 1)}
                                className="p-1.5"
                                aria-label="Tăng số lượng"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold tabular-nums">{formatVnd(line.lineTotal)}</span>
                              <button
                                type="button"
                                onClick={() => removeFromCart(line.productId, line.variantId)}
                                aria-label="Xóa sản phẩm"
                                className="p-1 text-[#786F65] hover:text-red-600 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
              {cartLines.length > 0 && (
                <div className="p-5 border-t border-[#E3DBD0] dark:border-[#2C3932] space-y-3 bg-[#F1E8DF]/50 dark:bg-[#161E1A]">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#786F65] dark:text-[#B9B2A8]">Tạm tính (tạm tính Demo)</span>
                    <span className="font-semibold tabular-nums">{formatVnd(subtotal)}</span>
                  </div>
                  <p className="text-xs text-[#786F65] dark:text-[#A9A39A]">
                    Giá, voucher và tồn kho sẽ được xác thực lại tại máy chủ khi đặt hàng.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => { setCartDrawerOpen(false); navigate('/cart'); }}
                      className="py-2.5 rounded-md border border-[#426D58] text-[#426D58] dark:text-[#98BBA9] dark:border-[#98BBA9] text-sm font-medium hover:bg-[#E9EFEA] dark:hover:bg-[#1E2E26] transition-colors"
                    >
                      Xem giỏ hàng
                    </button>
                    <button
                      type="button"
                      onClick={() => { setCartDrawerOpen(false); navigate('/checkout'); }}
                      className="py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947] transition-colors"
                    >
                      Thanh toán
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ToastStack toasts={toasts} />
      <OfflineIndicator />
      <UpdatePrompt />
    </div>
  );
};

const ToastStack: React.FC<{ toasts: Array<{ id: string; message: string; tone: string }> }> = ({ toasts }) => {
  return (
    <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            role="status"
            initial={{ opacity: 0, x: 32, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 32, scale: 0.96 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            className={`pointer-events-auto px-4 py-2.5 rounded-md border text-xs font-medium ${
              t.tone === 'error'
                ? 'bg-[#FDF2F2] border-red-300 text-red-800 dark:bg-[#2E1E1E] dark:border-red-800 dark:text-red-200'
                : t.tone === 'success'
                  ? 'bg-[#E9EFEA] border-[#426D58] text-[#26382E] dark:bg-[#1E2E26] dark:border-[#6B9B83] dark:text-[#E5F0EA]'
                  : 'bg-[#F1E8DF] border-[#E3DBD0] text-[#26382E] dark:bg-[#232D27] dark:border-[#34423A] dark:text-[#F1ECE4]'
            }`}
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
