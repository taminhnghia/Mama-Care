import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  Gift,
  Handshake,
  MessageSquare,
  ShieldCheck,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CATEGORIES,
  COLLECTIONS,
  IMG_ACADEMY,
  IMG_GIFT_BOX,
  IMG_HERO,
} from '../data/seedData';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { readApiResponse } from '../lib/api';
import {
  AnimatedCounter,
  EASE_OUT_EXPO,
  LazySection,
  MarqueeStrip,
  ParallaxFrame,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from '../components/Motion';

export const HomePage: React.FC = () => {
  const { navigate, products, articles, brandSettings, lang, notify } = useApp();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const orderedSections = [...brandSettings.homepageSections]
    .filter((s) => s.enabled && s.id !== 'announcement')
    .sort((a, b) => a.order - b.order);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await readApiResponse<{ message: string }>(res, 'Chưa thể đăng ký');
      notify(data.message, 'success');
      setEmail('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Có lỗi xảy ra', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const renderSection = (id: string) => {
    switch (id) {
      case 'hero':
        return (
          <React.Fragment key={id}>
            <section className="border-b border-[#E3DBD0] dark:border-[#2C3932] overflow-hidden">
              <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <motion.p
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
                    className="text-xs font-medium text-[#426D58] dark:text-[#98BBA9] tracking-wide mb-3"
                  >
                    {brandSettings.companyName} · Powered by NEXO ONE
                  </motion.p>
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.06, ease: EASE_OUT_EXPO }}
                    className="text-[clamp(2.1rem,4vw,3.4rem)] font-bold leading-[1.15] tracking-tight text-[#26382E] dark:text-[#F1ECE4]"
                    style={{ textWrap: 'balance' }}
                  >
                    {lang === 'vi' ? brandSettings.taglineVi : brandSettings.taglineEn}
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.62, delay: 0.14, ease: EASE_OUT_EXPO }}
                    className="mt-4 text-base text-[#786F65] dark:text-[#B9B2A8] leading-relaxed max-w-xl"
                  >
                    {lang === 'vi'
                      ? 'Không gian thương mại điện tử kết hợp hành trình làm mẹ, tiện ích ghi chép riêng tư, kiến thức tham khảo và trợ lý AI có kiểm duyệt dành cho mẹ và gia đình Việt.'
                      : 'A calm maternal wellness commerce platform bringing together shopping, voluntary journey tracking, vetted editorial guides, and partner growth.'}
                  </motion.p>
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.56, delay: 0.22, ease: EASE_OUT_EXPO }}
                    className="mt-7 flex flex-wrap items-center gap-3"
                  >
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate('/shop')}
                      className="group inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947] transition-colors"
                    >
                      {lang === 'vi' ? 'Khám phá cửa hàng' : 'Explore shop'}
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate('/journey')}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#F1E8DF]/60 dark:bg-[#212B25] text-[#26382E] dark:text-[#F1ECE4] text-sm font-medium hover:bg-[#F1E8DF] dark:hover:bg-[#29362E] transition-colors"
                    >
                      {lang === 'vi' ? 'Mở hành trình của mẹ' : 'Start journey'}
                    </motion.button>
                  </motion.div>

                  {/* Calm quantitative overview with animated counters */}
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3, ease: EASE_OUT_EXPO }}
                    className="mt-8 pt-6 border-t border-[#E3DBD0] dark:border-[#2C3932] grid grid-cols-3 gap-4 max-w-md"
                  >
                    <div>
                      <p className="text-xl font-bold text-[#26382E] dark:text-[#F1ECE4]">
                        <AnimatedCounter value={products.length} />
                      </p>
                      <p className="text-xs text-[#786F65] dark:text-[#A9A39A]">Sản phẩm mẫu</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-[#26382E] dark:text-[#F1ECE4]">
                        <AnimatedCounter value={15} />
                      </p>
                      <p className="text-xs text-[#786F65] dark:text-[#A9A39A]">Tiện ích thông minh</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-[#26382E] dark:text-[#F1ECE4]">
                        <AnimatedCounter value={articles.length} />
                      </p>
                      <p className="text-xs text-[#786F65] dark:text-[#A9A39A]">Bài viết duyệt</p>
                    </div>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.38 }}
                    className="mt-4 text-xs text-[#786F65] dark:text-[#A9A39A]"
                  >
                    Không bắt buộc khai báo tình trạng thai kỳ khi mua hàng · Dữ liệu sức khỏe tách biệt khỏi CRM Marketing.
                  </motion.p>
                </div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.97, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.1, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-6 relative"
                >
                  <div className="h-full rounded-lg overflow-hidden border border-[#E3DBD0] dark:border-[#2C3932]">
                    <ParallaxFrame offset={20} className="h-full">
                      <SafeImage
                        src={IMG_HERO}
                        alt="Mẹ thư giãn bên cửa sổ tràn ánh sáng buổi sáng"
                        aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full"
                        className="w-full h-full object-cover"
                        priority
                      />
                    </ParallaxFrame>
                  </div>
                </motion.div>
              </div>
            </section>
            <MarqueeStrip
              items={
                lang === 'vi'
                  ? [
                      'Powered by NEXO ONE',
                      'Đồng hành cùng mẹ qua từng giai đoạn',
                      'Tách biệt dữ liệu sức khỏe khỏi quảng cáo',
                      'Kiến thức Mama Academy có kiểm duyệt',
                      'Đăng ký thành viên 1 chạm qua Google ID',
                      'Thiết kế hộp quà vải lanh tinh tế',
                      'Xác thực giá và tồn kho trực tiếp từ máy chủ',
                    ]
                  : [
                      'Powered by NEXO ONE',
                      'Supporting mothers across every stage',
                      'Health records strictly separated from marketing',
                      'Editorial articles reviewed before publishing',
                      'One-tap Google member sign-in',
                      'Curated linen Mama Gift Studio',
                      'Server-verified pricing and checkout',
                    ]
              }
            />
          </React.Fragment>
        );

      case 'quick_utilities':
        return (
          <section key={id} className="border-b border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#161E1A]">
            <StaggerGroup
              stagger={0.055}
              className="max-w-[1280px] mx-auto px-4 md:px-6 py-7 grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              {[
                { href: '/tools/due-date', label: 'Tính ngày dự sinh', sub: 'Quy tắc Naegele', icon: Calendar },
                { href: '/tools/hospital-bag', label: 'Giỏ đồ đi sinh', sub: 'Checklist cá nhân', icon: ShoppingBag },
                { href: '/gift', label: 'Mama Gift Studio', sub: 'Thiết kế hộp quà', icon: Gift },
                { href: '/assistant', label: 'Hỏi Mama AI', sub: 'Dựa trên nguồn duyệt', icon: MessageSquare },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.href}>
                    <motion.button
                      type="button"
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate(item.href)}
                      className="w-full h-full flex items-start gap-3 p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#F1E8DF]/35 dark:bg-[#1C2420] text-left hover:border-[#426D58] dark:hover:border-[#8FB5A2] transition-colors"
                    >
                      <Icon className="w-4 h-4 text-[#426D58] dark:text-[#98BBA9] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-[#26382E] dark:text-[#F1ECE4]">{item.label}</p>
                        <p className="text-xs text-[#786F65] dark:text-[#A9A39A]">{item.sub}</p>
                      </div>
                    </motion.button>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </section>
        );

      case 'journey_selector':
        return (
          <LazySection key={id} skeletonCards={3}>
            <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-14">
              <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Chọn giai đoạn đồng hành</h2>
                  <p className="mt-1.5 text-sm text-[#786F65] dark:text-[#B9B2A8]">
                    Tự nguyện chọn bất cứ lúc nào để xem bài viết và tiện ích phù hợp.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/journey')}
                  className="mc-underline-link text-sm font-medium text-[#426D58] dark:text-[#98BBA9] self-start md:self-auto"
                >
                  Xem tổng quan hành trình →
                </button>
              </Reveal>
              <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    href: '/journey/pre-pregnancy',
                    title: 'Chuẩn bị mang thai',
                    desc: 'Sắp xếp nếp sinh hoạt, nhật ký câu hỏi khám tiền sản và ngân sách dự kiến.',
                  },
                  {
                    href: '/journey/pregnancy',
                    title: 'Trong thai kỳ',
                    desc: 'Công cụ ước tính tuần thai tham khảo, nhắc lịch khám và giỏ đồ đi sinh.',
                  },
                  {
                    href: '/journey/postpartum',
                    title: 'Sau sinh & gia đình',
                    desc: 'Ghi chép nghỉ ngơi, uống nước, chia sẻ công việc cùng người thân khi có sự đồng ý.',
                  },
                ].map((stage, idx) => (
                  <StaggerItem key={stage.href} className="h-full">
                    <motion.button
                      type="button"
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => navigate(stage.href)}
                      className="group w-full h-full p-6 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420] text-left hover:border-[#426D58] dark:hover:border-[#8FB5A2] transition-colors flex flex-col"
                    >
                      <span className="text-xs font-mono text-[#786F65] dark:text-[#A9A39A] mb-2">
                        0{idx + 1}. Giai đoạn
                      </span>
                      <h3 className="text-lg font-semibold text-[#26382E] dark:text-[#F1ECE4]">{stage.title}</h3>
                      <p className="mt-2 text-sm text-[#786F65] dark:text-[#B9B2A8] leading-relaxed flex-1">
                        {stage.desc}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#426D58] dark:text-[#98BBA9]">
                        Bắt đầu xem
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </motion.button>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </section>
          </LazySection>
        );

      case 'categories':
        return (
          <LazySection key={id} skeletonCards={4}>
            <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-12 border-t border-[#E3DBD0] dark:border-[#2C3932]">
              <Reveal className="flex items-end justify-between gap-4 mb-8">
                <h2 className="text-2xl font-semibold tracking-tight">Danh mục sản phẩm</h2>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="mc-underline-link text-sm font-medium text-[#426D58] dark:text-[#98BBA9]"
                >
                  Tất cả sản phẩm →
                </button>
              </Reveal>
              <StaggerGroup stagger={0.07} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {CATEGORIES.map((cat) => (
                  <StaggerItem key={cat.slug}>
                    <motion.button
                      type="button"
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => navigate(`/shop/category/${cat.slug}`)}
                      className="group w-full h-full text-left border border-[#E3DBD0] dark:border-[#2C3932] rounded-lg overflow-hidden bg-[#FFFCF7] dark:bg-[#1C2420] hover:border-[#426D58] transition-colors flex flex-col"
                    >
                      <div className="overflow-hidden">
                        <div className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                          <SafeImage src={cat.image} alt={cat.name} aspectClass="aspect-[4/3]" />
                        </div>
                      </div>
                      <div className="p-4 flex-1">
                        <h3 className="text-base font-semibold text-[#26382E] dark:text-[#F1ECE4]">{cat.name}</h3>
                        <p className="mt-1 text-xs text-[#786F65] dark:text-[#A9A39A] line-clamp-2">{cat.description}</p>
                      </div>
                    </motion.button>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </section>
          </LazySection>
        );

      case 'featured_products':
        return (
          <LazySection key={id} skeletonCards={3}>
            <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-14 border-t border-[#E3DBD0] dark:border-[#2C3932]">
              <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">Sản phẩm nổi bật (Dữ liệu Demo)</h2>
                  <p className="mt-1 text-sm text-[#786F65] dark:text-[#B9B2A8]">
                    Catalog minh họa cấu trúc SKU, lô hạn sử dụng FEFO và giỏ hàng. Chờ đồng bộ NEXO ERP.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="mc-underline-link text-sm font-medium text-[#426D58] dark:text-[#98BBA9] self-start md:self-auto"
                >
                  Vào cửa hàng →
                </button>
              </Reveal>
              <StaggerGroup stagger={0.07} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.slice(0, 6).map((p) => (
                  <StaggerItem key={p.id}>
                    <ProductCard product={p} />
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </section>
          </LazySection>
        );

      case 'collections':
        return (
          <LazySection key={id} skeletonCards={3}>
            <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-14 border-t border-[#E3DBD0] dark:border-[#2C3932]">
              <Reveal className="flex items-end justify-between gap-4 mb-8">
                <h2 className="text-2xl font-semibold tracking-tight">Bộ sưu tập gợi ý</h2>
                <button
                  type="button"
                  onClick={() => navigate('/collections')}
                  className="mc-underline-link text-sm font-medium text-[#426D58] dark:text-[#98BBA9]"
                >
                  Xem bộ sưu tập →
                </button>
              </Reveal>
              <StaggerGroup stagger={0.08} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {COLLECTIONS.map((col) => (
                  <StaggerItem key={col.slug}>
                    <motion.button
                      type="button"
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => navigate('/collections')}
                      className="group w-full h-full text-left border border-[#E3DBD0] dark:border-[#2C3932] rounded-lg overflow-hidden bg-[#F1E8DF]/40 dark:bg-[#1C2420] hover:border-[#426D58] transition-colors flex flex-col"
                    >
                      <div className="overflow-hidden">
                        <div className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                          <SafeImage src={col.image} alt={col.name} aspectClass="aspect-[4/3]" />
                        </div>
                      </div>
                      <div className="p-5 flex-1">
                        <h3 className="text-base font-semibold">{col.name}</h3>
                        <p className="mt-1.5 text-sm text-[#786F65] dark:text-[#B9B2A8]">{col.description}</p>
                      </div>
                    </motion.button>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </section>
          </LazySection>
        );

      case 'combos_gifts':
        return (
          <LazySection key={id} skeletonCards={2}>
            <section className="bg-[#F1E8DF] dark:bg-[#1B241F] border-y border-[#E3DBD0] dark:border-[#2C3932]">
              <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <Reveal direction="right" className="lg:col-span-6">
                  <div className="h-full rounded-lg overflow-hidden border border-[#E3DBD0] dark:border-[#2C3932]">
                    <ParallaxFrame offset={18} className="h-full">
                      <SafeImage src={IMG_GIFT_BOX} alt="Hộp quà vải lanh Mama Care" aspectClass="aspect-[4/3] lg:h-full" />
                    </ParallaxFrame>
                  </div>
                </Reveal>
                <Reveal direction="left" delay={0.1} className="lg:col-span-6 flex flex-col justify-center">
                  <p className="text-xs font-medium text-[#426D58] dark:text-[#98BBA9] mb-2">Mama Gift Studio</p>
                  <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Hộp quà tinh tế cho mẹ và gia đình</h2>
                  <p className="mt-3 text-sm md:text-base text-[#786F65] dark:text-[#B9B2A8] leading-relaxed">
                    Tự chọn ngân sách, hộp vải lanh, sản phẩm thành phần minh họa, lời chúc cá nhân và ngày giao mong muốn. Hỗ trợ đặt quà doanh nghiệp từ 20 hộp.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate('/gift')}
                      className="px-5 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947] transition-colors"
                    >
                      Thiết kế hộp quà
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate('/combos')}
                      className="px-5 py-2.5 rounded-md border border-[#26382E]/25 dark:border-[#F1ECE4]/25 text-sm font-medium transition-colors"
                    >
                      Xem Combo
                    </motion.button>
                  </div>
                </Reveal>
              </div>
            </section>
          </LazySection>
        );

      case 'journey_intro':
        return (
          <LazySection key={id} skeletonCards={2}>
            <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <Reveal direction="right" className="lg:col-span-7">
                <div className="flex items-center gap-2 text-xs font-medium text-[#426D58] dark:text-[#98BBA9] mb-2">
                  <Compass className="w-4 h-4" />
                  <span>Mama Journey & Privacy by Design</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
                  Trải nghiệm cá nhân hóa nhẹ nhàng, tôn trọng quyền riêng tư
                </h2>
                <p className="mt-3 text-sm text-[#786F65] dark:text-[#B9B2A8] leading-relaxed max-w-2xl">
                  Nhật ký cá nhân, nước uống, giấc ngủ và nhắc lịch khám chỉ được lưu tạm trong phiên hiện tại ở môi trường Demo — không ghi vào localStorage và không đưa vào CRM quảng cáo.
                </p>
              </Reveal>
              <Reveal direction="left" delay={0.1} className="lg:col-span-5 flex flex-col gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/journey/my-plan')}
                  className="w-full px-5 py-3 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947] transition-colors"
                >
                  Mở kế hoạch cá nhân của tôi
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/privacy')}
                  className="w-full px-5 py-3 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] text-sm font-medium transition-colors"
                >
                  Xem chính sách bảo vệ dữ liệu
                </motion.button>
              </Reveal>
            </section>
          </LazySection>
        );

      case 'tools':
        return (
          <LazySection key={id} skeletonCards={4}>
            <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-14 border-t border-[#E3DBD0] dark:border-[#2C3932]">
              <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">15 tiện ích thông minh cho mẹ</h2>
                  <p className="mt-1 text-sm text-[#786F65] dark:text-[#B9B2A8]">
                    Tất cả công cụ sức khỏe đều có ghi chú giới hạn tham khảo, không đưa ra chẩn đoán y khoa.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/tools')}
                  className="mc-underline-link inline-flex items-center gap-1.5 text-sm font-medium text-[#426D58] dark:text-[#98BBA9] self-start"
                >
                  <Wrench className="w-4 h-4" /> Mở tất cả 15 tiện ích
                </button>
              </Reveal>
              <StaggerGroup stagger={0.04} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  ['/tools/pregnancy-calculator', '01. Tính tuần thai'],
                  ['/tools/due-date', '02. Ước tính ngày dự sinh'],
                  ['/tools/nutrition-diary', '03. Nhật ký ăn uống'],
                  ['/tools/water-tracker', '04. Theo dõi lượng nước'],
                  ['/tools/hospital-bag', '05. Checklist đi sinh'],
                  ['/tools/appointment-reminder', '06. Nhắc lịch khám'],
                  ['/tools/mom-journal', '07. Nhật ký của mẹ'],
                  ['/tools?tab=sleep', '08. Nhật ký giấc ngủ'],
                  ['/tools?tab=budget', '09. Ngân sách sinh con'],
                  ['/tools?tab=cost', '10. Chi phí dùng sản phẩm'],
                ].map(([href, label]) => (
                  <StaggerItem key={href}>
                    <motion.button
                      type="button"
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate(href)}
                      className="w-full p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420] text-left text-sm font-medium hover:border-[#426D58] dark:hover:border-[#8FB5A2] transition-colors"
                    >
                      {label}
                    </motion.button>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </section>
          </LazySection>
        );

      case 'ai_assistant':
        return (
          <LazySection key={id} skeletonCards={2}>
            <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-14 border-t border-[#E3DBD0] dark:border-[#2C3932]">
              <Reveal direction="scale">
                <div className="rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#E9EFEA] dark:bg-[#1E2A24] p-8 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8">
                    <p className="text-xs font-medium text-[#426D58] dark:text-[#98BBA9] mb-2">
                      Mama AI Assistant · Grounded RAG
                    </p>
                    <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
                      Trợ lý hỏi đáp dựa trên nguồn dữ liệu được duyệt
                    </h2>
                    <p className="mt-3 text-sm text-[#786F65] dark:text-[#C5CFC9] leading-relaxed max-w-2xl">
                      Hỗ trợ tra cứu thông tin sản phẩm, chính sách giao hàng – đổi trả, bài viết Mama Academy và quy định đối tác. Không tự bịa thành phần, không chẩn đoán bệnh và luôn nhắc liên hệ cơ sở y tế khi gặp tình huống khẩn cấp.
                    </p>
                  </div>
                  <div className="lg:col-span-4 flex lg:justify-end">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate('/assistant')}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947] transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Trò chuyện với Mama AI
                    </motion.button>
                  </div>
                </div>
              </Reveal>
            </section>
          </LazySection>
        );

      case 'academy':
        return (
          <LazySection key={id} skeletonCards={4}>
            <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-14 border-t border-[#E3DBD0] dark:border-[#2C3932]">
              <Reveal className="flex items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">Mama Academy</h2>
                  <p className="mt-1 text-sm text-[#786F65] dark:text-[#B9B2A8]">
                    Bài viết biên tập có quy trình kiểm duyệt và ghi rõ nguồn tham khảo.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/academy')}
                  className="mc-underline-link inline-flex items-center gap-1.5 text-sm font-medium text-[#426D58] dark:text-[#98BBA9]"
                >
                  <BookOpen className="w-4 h-4" /> Xem thư viện
                </button>
              </Reveal>
              <StaggerGroup stagger={0.07} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {articles.slice(0, 4).map((art) => (
                  <StaggerItem key={art.id} className="h-full">
                    <motion.button
                      type="button"
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => navigate(`/academy/article/${art.slug}`)}
                      className="group w-full h-full text-left border border-[#E3DBD0] dark:border-[#2C3932] rounded-lg overflow-hidden bg-[#FFFCF7] dark:bg-[#1C2420] hover:border-[#426D58] transition-colors flex flex-col"
                    >
                      <div className="overflow-hidden">
                        <div className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                          <SafeImage src={art.image || IMG_ACADEMY} alt={art.title} aspectClass="aspect-[4/3]" />
                        </div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col">
                        <p className="text-xs text-[#786F65] dark:text-[#A9A39A]">
                          {art.categoryName} · {art.readTimeMin} phút đọc
                        </p>
                        <h3 className="mt-1.5 text-sm font-semibold leading-snug line-clamp-2">{art.title}</h3>
                        <p className="mt-2 text-xs text-[#786F65] dark:text-[#A9A39A] line-clamp-2">{art.excerpt}</p>
                        <p className="mt-auto pt-3 text-[11px] text-[#426D58] dark:text-[#98BBA9]">{art.reviewStatus}</p>
                      </div>
                    </motion.button>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </section>
          </LazySection>
        );

      case 'community':
        return (
          <LazySection key={id} skeletonCards={2}>
            <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-12 border-t border-[#E3DBD0] dark:border-[#2C3932] grid grid-cols-1 md:grid-cols-2 gap-6">
              <Reveal direction="right" className="p-6 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420]">
                <div className="flex items-center gap-2 text-xs font-medium text-[#426D58] dark:text-[#98BBA9] mb-2">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Cộng đồng có kiểm duyệt</span>
                </div>
                <h3 className="text-xl font-semibold">Không gian trao đổi an toàn & ẩn danh</h3>
                <p className="mt-2 text-sm text-[#786F65] dark:text-[#B9B2A8] leading-relaxed">
                  Cho phép dùng tên hiển thị riêng, không tạo tương tác giả và hỗ trợ báo cáo bài viết quảng cáo trái phép.
                </p>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/community')}
                  className="mt-5 px-4 py-2 rounded-md border border-[#426D58] text-[#426D58] dark:text-[#98BBA9] dark:border-[#98BBA9] text-sm font-medium transition-colors"
                >
                  Vào cộng đồng
                </motion.button>
              </Reveal>
              <Reveal direction="left" delay={0.08} className="p-6 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#F1E8DF]/55 dark:bg-[#1E2622]">
                <p className="text-xs font-medium text-[#786F65] dark:text-[#B9B2A8] mb-2">Mama Rewards</p>
                <h3 className="text-xl font-semibold">Tích điểm minh bạch theo đơn hàng hợp lệ</h3>
                <p className="mt-2 text-sm text-[#786F65] dark:text-[#B9B2A8] leading-relaxed">
                  4 hạng thành viên có thể cấu hình: Mama Bronze, Silver, Gold và Platinum. Điểm thưởng tự động hoàn/đối ứng khi hủy hoặc trả hàng.
                </p>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/rewards')}
                  className="mt-5 px-4 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium transition-colors"
                >
                  Xem quyền lợi thành viên
                </motion.button>
              </Reveal>
            </section>
          </LazySection>
        );

      case 'rewards':
        return null;

      case 'partner_b2b':
        return (
          <LazySection key={id} skeletonCards={2}>
            <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-14 border-t border-[#E3DBD0] dark:border-[#2C3932]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Reveal direction="right" className="p-7 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420]">
                  <Handshake className="w-5 h-5 text-[#426D58] dark:text-[#98BBA9] mb-3" />
                  <h3 className="text-xl font-semibold">Chương trình Cộng tác viên (Affiliate)</h3>
                  <p className="mt-2 text-sm text-[#786F65] dark:text-[#B9B2A8] leading-relaxed">
                    Tạo đường dẫn giới thiệu, mã QR, theo dõi hoa hồng từng đơn hợp lệ và thư viện tài liệu truyền thông đã duyệt. Không trả thưởng đa cấp.
                  </p>
                  <div className="mt-5 flex gap-3">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate('/affiliate')}
                      className="px-4 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium"
                    >
                      Cổng CTV
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate('/partner/register')}
                      className="px-4 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] text-sm font-medium"
                    >
                      Đăng ký đối tác
                    </motion.button>
                  </div>
                </Reveal>
                <Reveal direction="left" delay={0.08} className="p-7 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420]">
                  <p className="text-xs font-medium text-[#C59C83] mb-3">Dành cho Nhà thuốc · Đại lý · NPP</p>
                  <h3 className="text-xl font-semibold">Cổng Phân phối B2B</h3>
                  <p className="mt-2 text-sm text-[#786F65] dark:text-[#B9B2A8] leading-relaxed">
                    Bảng giá sỉ theo hợp đồng, đặt số lượng lớn, đặt lại nhanh và đồng bộ hạn mức công nợ từ NEXO ERP khi kết nối API chính thức.
                  </p>
                  <div className="mt-5 flex gap-3">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate('/b2b')}
                      className="px-4 py-2 rounded-md bg-[#26382E] dark:bg-[#F1ECE4] text-[#FFFCF7] dark:text-[#161E1A] text-sm font-medium"
                    >
                      Mở B2B Portal
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate('/b2b/register')}
                      className="px-4 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] text-sm font-medium"
                    >
                      Đăng ký B2B
                    </motion.button>
                  </div>
                </Reveal>
              </div>
            </section>
          </LazySection>
        );

      case 'newsletter':
        return (
          <LazySection key={id} skeletonCards={1} minHeightClass="min-h-[120px]">
            <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-12">
              <Reveal direction="up">
                <div className="rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#F1E8DF]/65 dark:bg-[#1E2622] p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div>
                    <h3 className="text-lg font-semibold">Đăng ký nhận bản tin kiến thức</h3>
                    <p className="mt-1 text-sm text-[#786F65] dark:text-[#B9B2A8]">
                      Không gửi quảng cáo khi chưa có sự đồng ý. Hủy đăng ký bất cứ lúc nào.
                    </p>
                  </div>
                  <form onSubmit={handleNewsletter} className="flex w-full md:w-auto gap-2">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email của bạn"
                      className="flex-1 md:w-64 px-3.5 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm focus:outline-none focus:border-[#426D58]"
                    />
                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.96 }}
                      disabled={submitting}
                      className="px-5 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947] whitespace-nowrap disabled:opacity-60 transition-colors"
                    >
                      {submitting ? 'Đang gửi...' : 'Đăng ký'}
                    </motion.button>
                  </form>
                </div>
              </Reveal>
            </section>
          </LazySection>
        );

      default:
        return null;
    }
  };

  return <div>{orderedSections.map((s) => renderSection(s.id))}</div>;
};
