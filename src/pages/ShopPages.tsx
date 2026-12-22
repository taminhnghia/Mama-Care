import React, { useEffect, useMemo, useState } from 'react';
import { parseJsonSafe, readApiResponse } from '../lib/api';
import {
  AlertCircle,
  CheckCircle2,
  Gift,
  Heart,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, COLLECTIONS, DEMO_VOUCHERS, IMG_GIFT_BOX } from '../data/seedData';
import { formatDateVi, formatVnd } from '../lib/format';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import type { OrderRecord } from '../types/domain';

export const ShopPage: React.FC<{ categorySlug?: string; filterMode?: 'all' | 'combos' | 'promotions' }> = ({
  categorySlug,
  filterMode = 'all',
}) => {
  const { products, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState(categorySlug || 'all');

  useEffect(() => {
    setActiveCat(categorySlug || 'all');
  }, [categorySlug]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (filterMode === 'combos' && !p.isCombo && !p.isGiftSet) return false;
      if (filterMode === 'promotions' && !p.variants.some((v) => v.promoPriceVnd)) return false;
      if (activeCat !== 'all' && p.categorySlug !== activeCat) return false;
      if (query.trim()) {
        const hay = `${p.name} ${p.nameEn} ${p.shortDesc} ${p.categoryName}`.toLowerCase();
        return hay.includes(query.trim().toLowerCase());
      }
      return true;
    });
  }, [products, activeCat, query, filterMode]);

  const heading =
    filterMode === 'combos'
      ? 'Combo & Hộp quà tiết kiệm'
      : filterMode === 'promotions'
        ? 'Chương trình ưu đãi (Demo)'
        : activeCat !== 'all'
          ? CATEGORIES.find((c) => c.slug === activeCat)?.name || 'Sản phẩm'
          : 'Cửa hàng Mama Care 360';

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E3DBD0] dark:border-[#2C3932]">
        <div>
          <p className="text-xs text-[#786F65] dark:text-[#A9A39A] mb-1">
            Trang chủ / Cửa hàng · Dữ liệu minh họa Demo
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{heading}</h1>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#786F65] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm sản phẩm, danh mục..."
            className="w-full pl-9 pr-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#1C2420] text-sm focus:outline-none focus:border-[#426D58]"
          />
        </div>
      </div>

      {/* Interactive Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-2 py-5">
        <button
          type="button"
          onClick={() => { setActiveCat('all'); navigate('/shop'); }}
          className={`px-3.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
            activeCat === 'all'
              ? 'bg-[#426D58] text-[#FFFCF7] border-[#426D58]'
              : 'border-[#E3DBD0] dark:border-[#2C3932] hover:bg-[#F1E8DF] dark:hover:bg-[#232D27]'
          }`}
        >
          Tất cả
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => { setActiveCat(c.slug); navigate(`/shop/category/${c.slug}`); }}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              activeCat === c.slug
                ? 'bg-[#426D58] text-[#FFFCF7] border-[#426D58]'
                : 'border-[#E3DBD0] dark:border-[#2C3932] hover:bg-[#F1E8DF] dark:hover:bg-[#232D27]'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center border border-[#E3DBD0] dark:border-[#2C3932] rounded-lg">
          <p className="text-sm text-[#786F65] dark:text-[#B9B2A8]">Không tìm thấy sản phẩm phù hợp.</p>
          <button
            type="button"
            onClick={() => { setQuery(''); setActiveCat('all'); navigate('/shop'); }}
            className="mt-4 px-4 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium"
          >
            Xóa bộ lọc
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

export const ProductDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { products, addToCart, wishlist, toggleWishlist, navigate, setCartDrawerOpen } = useApp();
  const product = products.find((p) => p.slug === slug);
  const [selectedVariantId, setSelectedVariantId] = useState(product?.variants[0]?.id || '');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSelectedVariantId(product?.variants[0]?.id || '');
    setQty(1);
  }, [slug, product]);

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-20 text-center">
        <h1 className="text-xl font-semibold">Không tìm thấy sản phẩm</h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-4 px-5 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium"
        >
          Quay lại cửa hàng
        </button>
      </div>
    );
  }

  const variant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const price = variant.promoPriceVnd ?? variant.priceVnd;
  const saved = wishlist.includes(product.id);
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10">
      <p className="text-xs text-[#786F65] dark:text-[#A9A39A] mb-6">
        <button type="button" onClick={() => navigate('/shop')} className="hover:underline">Cửa hàng</button>
        {' / '}
        <span>{product.categoryName}</span>
        {' / '}
        <span className="text-[#26382E] dark:text-[#F1ECE4]">{product.name}</span>
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-lg overflow-hidden border border-[#E3DBD0] dark:border-[#2C3932]">
            <SafeImage src={product.images[0]} alt={product.name} aspectClass="aspect-[4/3]" />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-3 gap-3">
              {product.images.map((img, i) => (
                <div key={i} className="rounded-md overflow-hidden border border-[#E3DBD0] dark:border-[#2C3932]">
                  <SafeImage src={img} alt={`${product.name} ${i + 1}`} aspectClass="aspect-[4/3]" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <p className="text-xs text-[#426D58] dark:text-[#98BBA9] font-medium mb-1">
              {product.categoryName} · {product.badgeText || 'Demo Catalog'}
            </p>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{product.name}</h1>
            <p className="mt-1 text-xs font-mono text-[#786F65] dark:text-[#A9A39A]">
              SKU: {variant.sku} · Barcode: {variant.barcode} · Lô: {variant.lotCode}
            </p>
          </div>

          <div className="flex items-baseline gap-3 py-3 border-y border-[#E3DBD0] dark:border-[#2C3932] tabular-nums">
            <span className="text-2xl font-bold text-[#26382E] dark:text-[#F1ECE4]">{formatVnd(price)}</span>
            {variant.promoPriceVnd && (
              <span className="text-sm text-[#786F65] line-through">{formatVnd(variant.priceVnd)}</span>
            )}
            <span className="ml-auto text-xs text-[#786F65] dark:text-[#A9A39A]">
              Tồn kho demo: {variant.stockAvailable} · HSD: {variant.expiryDate}
            </span>
          </div>

          <p className="text-sm text-[#786F65] dark:text-[#B9B2A8] leading-relaxed">{product.description}</p>

          <div>
            <label className="block text-xs font-semibold mb-2">Chọn quy cách</label>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`px-3.5 py-2 rounded-md border text-xs font-medium transition-colors ${
                    v.id === variant.id
                      ? 'border-[#426D58] bg-[#E9EFEA] dark:bg-[#1E2E26] text-[#26382E] dark:text-[#E5F0EA]'
                      : 'border-[#E3DBD0] dark:border-[#2C3932] hover:bg-[#F1E8DF]/60'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-[#E3DBD0] dark:border-[#2C3932] rounded-md">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-2.5" aria-label="Giảm">
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 text-sm tabular-nums">{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)} className="p-2.5" aria-label="Tăng">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => { addToCart(product.id, variant.id, qty); setCartDrawerOpen(true); }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947]"
            >
              <ShoppingBag className="w-4 h-4" />
              Thêm vào giỏ hàng
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Yêu thích"
              className={`p-3 rounded-md border ${
                saved ? 'border-[#C59C83] text-[#C59C83]' : 'border-[#E3DBD0] dark:border-[#2C3932]'
              }`}
            >
              <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="p-4 rounded-md bg-[#F1E8DF]/65 dark:bg-[#1E2622] border border-[#E3DBD0] dark:border-[#2C3932] flex gap-2.5 text-xs text-[#26382E] dark:text-[#E5E0D8]">
            <AlertCircle className="w-4 h-4 text-[#C59C83] shrink-0 mt-0.5" />
            <p>{product.warnings}</p>
          </div>
        </div>
      </div>

      {/* Product Specification Table */}
      <section className="mt-14 pt-10 border-t border-[#E3DBD0] dark:border-[#2C3932] grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div>
          <h2 className="text-lg font-semibold mb-4">Thông tin chi tiết (Chờ xác minh chính thức)</h2>
          <dl className="divide-y divide-[#E3DBD0] dark:divide-[#2C3932] text-sm">
            {[
              ['Quy cách', product.spec],
              ['Đối tượng sử dụng', product.audience],
              ['Thành phần', product.ingredientsNote],
              ['Dinh dưỡng', product.nutritionNote],
              ['Hướng dẫn sử dụng', product.usageInstructions],
              ['Bảo quản', product.storageInstructions],
              ['Nhà sản xuất / nhập khẩu', product.manufacturer],
              ['Trạng thái hồ sơ', product.complianceStatus === 'demo_placeholder' ? 'Dữ liệu minh họa Demo' : 'Đang xác minh'],
            ].map(([k, v]) => (
              <div key={k} className="py-3 grid grid-cols-3 gap-4">
                <dt className="font-medium text-[#786F65] dark:text-[#A9A39A]">{k}</dt>
                <dd className="col-span-2">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="text-lg font-semibold mb-4">Câu hỏi thường gặp</h2>
          <div className="space-y-3">
            {product.faq.length === 0 ? (
              <p className="text-sm text-[#786F65] dark:text-[#A9A39A]">Chưa có FAQ được duyệt cho sản phẩm này.</p>
            ) : (
              product.faq.map((f, i) => (
                <div key={i} className="p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932]">
                  <p className="text-sm font-semibold">{f.q}</p>
                  <p className="mt-1.5 text-sm text-[#786F65] dark:text-[#B9B2A8]">{f.a}</p>
                </div>
              ))
            )}
            <div className="p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932]">
              <p className="text-sm font-semibold">Chính sách giao hàng & đổi trả</p>
              <p className="mt-1 text-xs text-[#786F65] dark:text-[#B9B2A8]">
                Miễn phí giao tiêu chuẩn cho đơn từ 500.000đ (kịch bản Demo). Hỗ trợ yêu cầu đổi/trả trong 7 ngày với sản phẩm nguyên tem niêm phong.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-14 pt-10 border-t border-[#E3DBD0] dark:border-[#2C3932]">
        <h2 className="text-lg font-semibold mb-6">Sản phẩm liên quan</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
};

export const CollectionsPage: React.FC = () => {
  const { products, navigate } = useApp();
  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 space-y-12">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Bộ sưu tập Mama Care 360</h1>
        <p className="mt-2 text-sm text-[#786F65] dark:text-[#B9B2A8]">
          Các nhóm sản phẩm được sắp xếp theo nhu cầu sinh hoạt và quà tặng gia đình (dữ liệu Demo).
        </p>
      </div>
      {COLLECTIONS.map((col) => {
        const items = products.filter((p) => col.productSlugs.includes(p.slug));
        return (
          <section key={col.slug} className="pt-8 border-t border-[#E3DBD0] dark:border-[#2C3932]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-6">
              <div>
                <h2 className="text-xl font-semibold">{col.name}</h2>
                <p className="text-sm text-[#786F65] dark:text-[#B9B2A8]">{col.description}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="text-sm text-[#426D58] dark:text-[#98BBA9] hover:underline self-start"
              >
                Xem cửa hàng →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};

export const GiftStudioPage: React.FC = () => {
  const { products, addToCart, navigate, setCartDrawerOpen, notify } = useApp();
  const [occasion, setOccasion] = useState('Mẹ bầu');
  const [budget, setBudget] = useState(1000000);
  const [selectedGiftId, setSelectedGiftId] = useState(products.find((p) => p.isGiftSet)?.id || products[0]?.id);
  const [message, setMessage] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');

  const giftOptions = products.filter((p) => p.isGiftSet || p.variants[0].priceVnd <= budget);
  const selectedProduct = products.find((p) => p.id === selectedGiftId) || giftOptions[0] || products[0];

  const handleAddGift = () => {
    if (!selectedProduct) return;
    addToCart(selectedProduct.id, selectedProduct.variants[0].id, 1, message || `Quà tặng dịp: ${occasion}`);
    notify(`Đã thêm hộp quà (${occasion}${deliveryDate ? `, giao ${deliveryDate}` : ''}) vào giỏ`, 'success');
    setCartDrawerOpen(true);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5">
          <div className="rounded-lg overflow-hidden border border-[#E3DBD0] dark:border-[#2C3932]">
            <SafeImage src={IMG_GIFT_BOX} alt="Mama Gift Studio" aspectClass="aspect-[4/3]" />
          </div>
          <p className="mt-4 text-xs text-[#786F65] dark:text-[#A9A39A] leading-relaxed">
            Lưu ý tuân thủ: Mama Gift Studio không tự gợi ý sản phẩm dựa trên bệnh lý hoặc tình trạng sức khỏe cá nhân chưa qua chuyên gia đánh giá.
          </p>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#426D58] dark:text-[#98BBA9] mb-1">Mama Gift Studio</p>
            <h1 className="text-2xl md:text-3xl font-bold">Thiết kế hộp quà theo ngân sách</h1>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2">Dịp tặng quà</label>
            <div className="flex flex-wrap gap-2">
              {['Mẹ bầu', 'Mẹ sau sinh', 'Gia đình', 'Quà doanh nghiệp'].map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setOccasion(occ)}
                  className={`px-3.5 py-2 rounded-md border text-xs font-medium ${
                    occasion === occ
                      ? 'bg-[#426D58] text-[#FFFCF7] border-[#426D58]'
                      : 'border-[#E3DBD0] dark:border-[#2C3932]'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <label className="font-semibold">Ngân sách tham khảo</label>
              <span className="font-mono tabular-nums">{formatVnd(budget)}</span>
            </div>
            <input
              type="range"
              min={300000}
              max={2000000}
              step={100000}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full accent-[#426D58]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2">Chọn hộp quà / sản phẩm nền</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {giftOptions.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedGiftId(p.id)}
                  className={`p-3 rounded-md border text-left transition-colors ${
                    p.id === selectedProduct?.id
                      ? 'border-[#426D58] bg-[#E9EFEA] dark:bg-[#1E2E26]'
                      : 'border-[#E3DBD0] dark:border-[#2C3932]'
                  }`}
                >
                  <p className="text-sm font-semibold">{p.name}</p>
                  <p className="text-xs text-[#786F65] tabular-nums">{formatVnd(p.variants[0].promoPriceVnd ?? p.variants[0].priceVnd)}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Ngày giao mong muốn</label>
              <input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#1C2420] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Lời nhắn in thiệp</label>
              <input
                type="text"
                maxLength={200}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Chúc mẹ và gia đình luôn bình an..."
                className="w-full px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#1C2420] text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleAddGift}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947]"
            >
              <Gift className="w-4 h-4" /> Thêm hộp quà vào giỏ
            </button>
            <button
              type="button"
              onClick={() => navigate('/b2b')}
              className="px-5 py-3 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] text-sm font-medium"
            >
              Liên hệ quà doanh nghiệp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CartPage: React.FC = () => {
  const { cart, products, updateCartQty, removeFromCart, navigate } = useApp();
  const lines = cart
    .map((line) => {
      const product = products.find((p) => p.id === line.productId);
      const variant = product?.variants.find((v) => v.id === line.variantId);
      if (!product || !variant) return null;
      const unitPrice = variant.promoPriceVnd ?? variant.priceVnd;
      return { ...line, product, variant, unitPrice, total: unitPrice * line.quantity };
    })
    .filter(Boolean) as Array<{
    productId: string;
    variantId: string;
    quantity: number;
    giftMessage?: string;
    product: (typeof products)[number];
    variant: (typeof products)[number]['variants'][number];
    unitPrice: number;
    total: number;
  }>;

  const subtotal = lines.reduce((sum, x) => sum + x.total, 0);

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Giỏ hàng của bạn</h1>
      {lines.length === 0 ? (
        <div className="p-12 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] text-center">
          <p className="text-sm text-[#786F65] dark:text-[#B9B2A8]">Giỏ hàng hiện trống.</p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-4 px-5 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium"
          >
            Tiếp tục mua sắm
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            {lines.map((line) => (
              <div
                key={`${line.productId}-${line.variantId}`}
                className="p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] flex gap-4 items-center"
              >
                <img src={line.product.images[0]} alt={line.product.name} className="w-20 h-20 rounded-md object-cover bg-[#F1E8DF]" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{line.product.name}</p>
                  <p className="text-xs text-[#786F65] dark:text-[#A9A39A]">{line.variant.label} · {line.variant.sku}</p>
                  {line.giftMessage && (
                    <p className="text-xs text-[#426D58] dark:text-[#98BBA9] mt-1">Thiệp: {line.giftMessage}</p>
                  )}
                  <div className="mt-2 flex items-center gap-3">
                    <div className="inline-flex items-center border border-[#E3DBD0] dark:border-[#34423A] rounded-md">
                      <button type="button" onClick={() => updateCartQty(line.productId, line.variantId, line.quantity - 1)} className="p-1.5"><Minus className="w-3 h-3" /></button>
                      <span className="px-2.5 text-xs tabular-nums">{line.quantity}</span>
                      <button type="button" onClick={() => updateCartQty(line.productId, line.variantId, line.quantity + 1)} className="p-1.5"><Plus className="w-3 h-3" /></button>
                    </div>
                    <button type="button" onClick={() => removeFromCart(line.productId, line.variantId)} className="text-xs text-[#786F65] hover:text-red-600 inline-flex items-center gap-1">
                      <Trash2 className="w-3.5 h-3.5" /> Xóa
                    </button>
                  </div>
                </div>
                <div className="text-right tabular-nums text-sm font-semibold">{formatVnd(line.total)}</div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-4">
            <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#F1E8DF]/50 dark:bg-[#1E2622] space-y-4">
              <h2 className="text-base font-semibold">Tóm tắt đơn hàng</h2>
              <div className="flex justify-between text-sm">
                <span className="text-[#786F65] dark:text-[#B9B2A8]">Tạm tính</span>
                <span className="font-semibold tabular-nums">{formatVnd(subtotal)}</span>
              </div>
              <p className="text-xs text-[#786F65] dark:text-[#A9A39A]">
                Mã giảm giá mẫu: <span className="font-mono">DEMO10</span> (đơn từ 500k) · <span className="font-mono">WELCOME50K</span> (đơn từ 400k).
              </p>
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-3 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947]"
              >
                Tiến hành thanh toán
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const { cart, clearCart, setLastOrder, navigate, notify } = useApp();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [deliveryOption, setDeliveryOption] = useState<'standard' | 'express' | 'pickup'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank_transfer' | 'vietqr'>('cod');
  const [voucherCode, setVoucherCode] = useState('');
  const [invoiceRequested, setInvoiceRequested] = useState(false);
  const [quote, setQuote] = useState<{ subtotalVnd: number; discountVnd: number; shippingFeeVnd: number; totalVnd: number; appliedVoucher?: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey] = useState(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);

  useEffect(() => {
    if (!cart.length) {
      setQuote(null);
      return;
    }
    fetch('/api/orders/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cart.map((c) => ({ productId: c.productId, variantId: c.variantId, quantity: c.quantity })),
        voucherCode: voucherCode.trim() || undefined,
        deliveryOption,
        channel: 'D2C',
      }),
    })
      .then((r) => (r.ok ? parseJsonSafe<any>(r) : null))
      .then((d) => d && setQuote(d))
      .catch(() => null);
  }, [cart, voucherCode, deliveryOption]);

  if (cart.length === 0) {
    return (
      <div className="max-w-[700px] mx-auto px-4 py-16 text-center">
        <p className="text-sm text-[#786F65]">Giỏ hàng đang trống. Vui lòng thêm sản phẩm trước khi thanh toán.</p>
        <button type="button" onClick={() => navigate('/shop')} className="mt-4 px-5 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium">
          Mở cửa hàng
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((c) => ({ productId: c.productId, variantId: c.variantId, quantity: c.quantity })),
          customerName,
          customerPhone,
          customerEmail,
          shippingAddress,
          deliveryOption,
          paymentMethod,
          voucherCode: voucherCode.trim() || undefined,
          invoiceRequested,
          idempotencyKey,
          channel: 'D2C',
        }),
      });
      const data = await readApiResponse<{ order: OrderRecord }>(res, 'Chưa thể tạo đơn hàng');
      setLastOrder(data.order);
      clearCart();
      notify('Đã tạo đơn hàng Demo (không thu tiền thật)', 'success');
      navigate('/order-success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Lỗi đặt hàng', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10">
      <h1 className="text-2xl md:text-3xl font-bold mb-2">Thanh toán (Demo Mode)</h1>
      <p className="text-xs text-[#786F65] dark:text-[#A9A39A] mb-8">
        Không yêu cầu khai báo thai kỳ · Không thu tiền thật · Giá và tồn kho được kiểm tra tại backend với khóa chống trùng đơn (Idempotency).
      </p>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Họ tên người nhận *</label>
              <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#1C2420] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Số điện thoại *</label>
              <input required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#1C2420] text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Email (tùy chọn)</label>
            <input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#1C2420] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Địa chỉ giao hàng *</label>
            <input required value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành" className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#1C2420] text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Phương thức giao hàng</label>
              <select value={deliveryOption} onChange={(e) => setDeliveryOption(e.target.value as 'standard' | 'express' | 'pickup')} className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#1C2420] text-sm">
                <option value="standard">Tiêu chuẩn (Miễn phí từ 500k)</option>
                <option value="express">Giao nhanh (45.000đ)</option>
                <option value="pickup">Nhận tại điểm (0đ)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Phương thức thanh toán</label>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as 'cod' | 'bank_transfer' | 'vietqr')} className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#1C2420] text-sm">
                <option value="cod">Thanh toán khi nhận hàng (COD)</option>
                <option value="bank_transfer">Chuyển khoản (Chờ xác nhận)</option>
                <option value="vietqr">VietQR Adapter (Demo — chưa nối ngân hàng)</option>
              </select>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#786F65] dark:text-[#B9B2A8]">
            <input type="checkbox" checked={invoiceRequested} onChange={(e) => setInvoiceRequested(e.target.checked)} className="accent-[#426D58]" />
            Yêu cầu xuất hóa đơn điện tử (bổ sung MST khi triển khai thật)
          </label>
        </div>

        <div className="lg:col-span-5">
          <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#F1E8DF]/50 dark:bg-[#1E2622] space-y-4">
            <h2 className="text-base font-semibold">Xác thực giá tại Backend</h2>
            <div>
              <label className="block text-xs font-medium mb-1">Mã giảm giá (DEMO10 / WELCOME50K)</label>
              <input value={voucherCode} onChange={(e) => setVoucherCode(e.target.value)} placeholder="Nhập mã ưu đãi" className="w-full px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm font-mono uppercase" />
              <div className="mt-1.5 flex gap-2 text-[11px] text-[#426D58] dark:text-[#98BBA9]">
                {DEMO_VOUCHERS.map((v) => (
                  <button key={v.code} type="button" onClick={() => setVoucherCode(v.code)} className="underline">
                    Dùng {v.code}
                  </button>
                ))}
              </div>
            </div>
            {quote && (
              <dl className="space-y-2 text-sm pt-2 border-t border-[#E3DBD0] dark:border-[#2C3932] tabular-nums">
                <div className="flex justify-between"><dt className="text-[#786F65]">Tạm tính</dt><dd>{formatVnd(quote.subtotalVnd)}</dd></div>
                <div className="flex justify-between"><dt className="text-[#786F65]">Giảm giá {quote.appliedVoucher ? `(${quote.appliedVoucher})` : ''}</dt><dd>-{formatVnd(quote.discountVnd)}</dd></div>
                <div className="flex justify-between"><dt className="text-[#786F65]">Phí vận chuyển</dt><dd>{formatVnd(quote.shippingFeeVnd)}</dd></div>
                <div className="flex justify-between font-bold pt-2 border-t border-[#E3DBD0] dark:border-[#2C3932]"><dt>Tổng thanh toán</dt><dd>{formatVnd(quote.totalVnd)}</dd></div>
              </dl>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947] disabled:opacity-60"
            >
              {submitting ? 'Đang tạo đơn Demo...' : 'Xác nhận đặt hàng (Demo)'}
            </button>
            <p className="text-[11px] text-[#786F65] dark:text-[#A9A39A]">
              Chuyển khoản / VietQR sẽ ở trạng thái Chờ xác nhận cho đến khi nhận phản hồi từ cổng thanh toán thật.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};

export const OrderSuccessPage: React.FC = () => {
  const { lastOrder, navigate } = useApp();
  if (!lastOrder) {
    return (
      <div className="max-w-[700px] mx-auto px-4 py-16 text-center">
        <p className="text-sm text-[#786F65]">Chưa có đơn hàng vừa đặt trong phiên này.</p>
        <button type="button" onClick={() => navigate('/shop')} className="mt-4 px-5 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium">
          Về cửa hàng
        </button>
      </div>
    );
  }
  return (
    <div className="max-w-[760px] mx-auto px-4 md:px-6 py-12">
      <div className="p-8 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420] space-y-5">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-7 h-7 text-[#426D58]" />
          <div>
            <p className="text-xs text-[#786F65]">Đơn hàng Demo đã tạo</p>
            <h1 className="text-xl font-bold font-mono">{lastOrder.orderNumber}</h1>
          </div>
        </div>
        <p className="text-sm text-[#786F65] dark:text-[#B9B2A8]">
          Trạng thái thanh toán: <strong>{lastOrder.paymentStatus === 'unpaid' ? 'Chưa thanh toán (COD)' : 'Chờ xác nhận từ ngân hàng/cổng thanh toán'}</strong>. Không thu tiền thật trong môi trường Demo.
        </p>
        <div className="border-t border-[#E3DBD0] dark:border-[#2C3932] pt-4 space-y-2 text-sm tabular-nums">
          {lastOrder.items.map((item) => (
            <div key={item.sku} className="flex justify-between">
              <span>{item.name} × {item.quantity}</span>
              <span>{formatVnd(item.lineTotalVnd)}</span>
            </div>
          ))}
          <div className="flex justify-between font-bold pt-2 border-t border-[#F1E8DF] dark:border-[#2C3932]">
            <span>Tổng cộng</span>
            <span>{formatVnd(lastOrder.totalVnd)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" onClick={() => navigate('/track-order')} className="px-4 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium">
            Tra cứu đơn hàng
          </button>
          <button type="button" onClick={() => navigate('/shop')} className="px-4 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] text-sm font-medium">
            Tiếp tục mua sắm
          </button>
        </div>
      </div>
    </div>
  );
};

export const TrackOrderPage: React.FC = () => {
  const { lastOrder } = useApp();
  const [code, setCode] = useState(lastOrder?.orderNumber || '');
  const [result, setResult] = useState<Partial<OrderRecord> | null>(lastOrder);
  const [error, setError] = useState('');

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(code.trim())}`);
      const data = await readApiResponse<{ order: Partial<OrderRecord> }>(res, 'Không tìm thấy đơn');
      setResult(data.order);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Lỗi tra cứu');
    }
  };

  return (
    <div className="max-w-[760px] mx-auto px-4 md:px-6 py-12 space-y-6">
      <h1 className="text-2xl font-bold">Tra cứu đơn hàng (Demo)</h1>
      <form onSubmit={handleLookup} className="flex gap-2">
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Nhập mã đơn ví dụ MC-DEMO-1001" className="flex-1 px-3.5 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#1C2420] text-sm font-mono uppercase" />
        <button type="submit" className="px-5 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium">Tra cứu</button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {result && (
        <div className="p-6 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono font-semibold">{result.orderNumber}</span>
            <span className="text-xs text-[#426D58] dark:text-[#98BBA9] font-medium">
              {result.orderStatus} · {result.paymentStatus}
            </span>
          </div>
          <p className="text-sm tabular-nums">Tổng tiền: <strong>{formatVnd(result.totalVnd || 0)}</strong></p>
          {result.statusHistory && (
            <ul className="space-y-2 pt-3 border-t border-[#E3DBD0] dark:border-[#2C3932] text-xs">
              {result.statusHistory.map((h, i) => (
                <li key={i} className="flex justify-between gap-4">
                  <span>{h.note}</span>
                  <span className="text-[#786F65] shrink-0">{formatDateVi(h.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export const SearchPage: React.FC = () => {
  const { products, articles, navigate } = useApp();
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const matchedProducts = term
    ? products.filter((p) => `${p.name} ${p.shortDesc} ${p.categoryName}`.toLowerCase().includes(term))
    : products.slice(0, 3);
  const matchedArticles = term
    ? articles.filter((a) => `${a.title} ${a.excerpt} ${a.categoryName}`.toLowerCase().includes(term))
    : articles.slice(0, 3);

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold mb-4">Tìm kiếm toàn nền tảng</h1>
        <div className="relative">
          <Search className="w-4 h-4 text-[#786F65] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm sản phẩm, kiến thức, tiện ích..."
            autoFocus
            className="w-full pl-10 pr-4 py-3 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#1C2420] text-sm focus:outline-none focus:border-[#426D58]"
          />
        </div>
      </div>

      <section>
        <h2 className="text-base font-semibold mb-4">Sản phẩm ({matchedProducts.length})</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {matchedProducts.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold mb-4">Mama Academy ({matchedArticles.length})</h2>
        <div className="space-y-3">
          {matchedArticles.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => navigate(`/academy/article/${a.slug}`)}
              className="w-full text-left p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] hover:border-[#426D58]"
            >
              <p className="text-sm font-semibold">{a.title}</p>
              <p className="text-xs text-[#786F65] mt-1">{a.categoryName} · {a.excerpt}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
