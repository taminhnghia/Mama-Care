import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../types/domain';
import { useApp } from '../context/AppContext';
import { formatVnd } from '../lib/format';
import { SafeImage } from './SafeImage';

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { navigate, addToCart, wishlist, toggleWishlist, lang } = useApp();
  const primary = product.variants[0];
  const displayPrice = primary?.promoPriceVnd ?? primary?.priceVnd ?? 0;
  const saved = wishlist.includes(product.id);

  return (
    <article className="group flex flex-col border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420] rounded-lg overflow-hidden transition-transform duration-200 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => navigate(`/product/${product.slug}`)}
        className="block w-full text-left focus-visible:outline-2 focus-visible:outline-[#426D58]"
      >
        <SafeImage
          src={product.images[0]}
          alt={lang === 'vi' ? product.name : product.nameEn}
          aspectClass="aspect-[4/3]"
        />
      </button>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#786F65] dark:text-[#A9A39A] mb-1.5">
          <span className="truncate">{product.categoryName}</span>
          {product.badgeText && (
            <span className="shrink-0 text-[#426D58] dark:text-[#98BBA9] font-medium">
              {product.badgeText}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="text-left text-base font-semibold text-[#26382E] dark:text-[#F1ECE4] leading-snug hover:text-[#426D58] dark:hover:text-[#98BBA9] transition-colors line-clamp-2"
        >
          {lang === 'vi' ? product.name : product.nameEn}
        </button>
        <p className="mt-1 text-xs text-[#786F65] dark:text-[#A9A39A] line-clamp-1">{product.spec}</p>

        <div className="mt-auto pt-4 flex items-end justify-between gap-2 border-t border-[#F1E8DF] dark:border-[#28332D] mt-4">
          <div className="tabular-nums">
            <span className="text-[15px] font-semibold text-[#26382E] dark:text-[#F1ECE4]">
              {formatVnd(displayPrice)}
            </span>
            {primary?.promoPriceVnd && (
              <span className="ml-2 text-xs text-[#786F65] line-through">
                {formatVnd(primary.priceVnd)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={saved ? 'Bỏ lưu sản phẩm' : 'Lưu sản phẩm'}
              className={`p-2 rounded-md border transition-colors ${
                saved
                  ? 'border-[#C59C83] text-[#C59C83] bg-[#F1E8DF]/60 dark:bg-[#2E2722]'
                  : 'border-[#E3DBD0] dark:border-[#2F3D36] text-[#786F65] hover:text-[#26382E] dark:hover:text-[#F1ECE4]'
              }`}
            >
              <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => primary && addToCart(product.id, primary.id, 1)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-xs font-medium hover:bg-[#355947] transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Thêm' : 'Add'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
