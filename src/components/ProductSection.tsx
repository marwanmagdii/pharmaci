import { ChevronLeft, ChevronRight, Plus, Check, Star, Search } from 'lucide-react';
import { motion } from 'motion/react';
import type { CategoryId, Language, Product } from '../types/pharmacy';
import { ProductVisual } from './ProductVisual';
import { CategoryFilterBar } from './BentoMotionWidgets';
import { CATEGORIES } from '../data/pharmacyData';

interface ProductCardProps {
  product: Product;
  lang: Language;
  quantityInCart: number;
  onSelect: (product: Product) => void;
  onAdd: (product: Product) => void;
  compact?: boolean;
}

export function ProductCard({
  product,
  lang,
  quantityInCart,
  onSelect,
  onAdd,
  compact = false,
}: ProductCardProps) {
  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className={`group rounded-2xl bg-white border border-slate-200/80 overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-[0_10px_28px_rgba(15,23,42,0.06)] ${
        compact ? 'w-[168px] shrink-0' : 'w-full'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="text-start flex-1 flex flex-col cursor-pointer"
      >
        <div className="relative aspect-[4/3] w-full bg-[#F5F7FB] overflow-hidden">
          <ProductVisual product={product} lang={lang} />
          {discountPct && (
            <span className="absolute top-2.5 start-2.5 px-2 py-0.5 rounded-lg bg-[#DC2626] text-white text-[11px] font-bold tabular-nums shadow-xs">
              -{discountPct}%
            </span>
          )}
        </div>

        <div className="p-3 sm:p-3.5 flex-1 flex flex-col">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <span className="font-medium truncate">{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-0.5 text-slate-700 font-semibold tabular-nums shrink-0">
              <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <h3 className="mt-1 text-sm font-bold text-slate-900 leading-snug line-clamp-2">
            {product.name[lang]}
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-1">
            {product.subtitle[lang]}
          </p>
        </div>
      </button>

      <div className="px-3 pb-3 sm:px-3.5 sm:pb-3.5 pt-1 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-sm sm:text-base font-bold text-slate-900 tabular-nums">
              {product.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
            </span>
            {product.originalPrice && (
              <span className="text-[11px] text-slate-400 line-through tabular-nums">
                {product.originalPrice}
              </span>
            )}
          </div>
          <p className="text-[10px] text-[#0B53A8] font-medium tabular-nums">
            +{product.pointsEarned} {lang === 'ar' ? 'نقطة' : 'pts'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onAdd(product)}
          aria-label={
            lang === 'ar' ? `إضافة ${product.name.ar} للسلة` : `Add ${product.name.en} to cart`
          }
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-95 shrink-0 cursor-pointer ${
            quantityInCart > 0
              ? 'bg-[#0B53A8] text-white shadow-xs'
              : 'bg-[#F1F5FB] text-[#0B53A8] hover:bg-[#0B53A8] hover:text-white'
          }`}
        >
          {quantityInCart > 0 ? (
            <span className="text-xs font-bold tabular-nums">{quantityInCart}</span>
          ) : (
            <Plus className="w-4 h-4" />
          )}
        </button>
      </div>
    </motion.article>
  );
}

interface BestSellerSliderProps {
  products: Product[];
  lang: Language;
  getQty: (id: string) => number;
  onSelect: (product: Product) => void;
  onAdd: (product: Product) => void;
  onViewAll: () => void;
}

export function BestSellerSlider({
  products,
  lang,
  getQty,
  onSelect,
  onAdd,
  onViewAll,
}: BestSellerSliderProps) {
  const isRtl = lang === 'ar';

  return (
    <section aria-label={lang === 'ar' ? 'المنتجات الأكثر طلباً' : 'Best Selling Products'}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {lang === 'ar' ? 'المنتجات الأكثر طلباً' : 'Best Sellers'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'ar'
              ? 'الأدوية ومنتجات العناية الأعلى تقييماً'
              : 'Top-rated medicines, vitamins & skincare'}
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 min-h-[40px] px-2 text-xs sm:text-sm font-semibold text-[#0B53A8] hover:text-[#073D80] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{lang === 'ar' ? 'عرض الكل' : 'View All'}</span>
          {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile horizontal slider */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            lang={lang}
            quantityInCart={getQty(product.id)}
            onSelect={onSelect}
            onAdd={onAdd}
            compact
          />
        ))}
      </div>
    </section>
  );
}

interface CatalogViewProps {
  products: Product[];
  lang: Language;
  activeCategory: CategoryId;
  searchQuery: string;
  offersOnly: boolean;
  onCategoryChange: (cat: CategoryId) => void;
  onSearchChange: (q: string) => void;
  onToggleOffersOnly: () => void;
  getQty: (id: string) => number;
  onSelect: (product: Product) => void;
  onAdd: (product: Product) => void;
}

export function CatalogView({
  products,
  lang,
  activeCategory,
  searchQuery,
  offersOnly,
  onCategoryChange,
  onSearchChange,
  onToggleOffersOnly,
  getQty,
  onSelect,
  onAdd,
}: CatalogViewProps) {
  const filtered = products.filter((p) => {
    const matchCategory = activeCategory === 'all' || p.category === activeCategory;
    const matchOffer = !offersOnly || Boolean(p.isOffer || p.originalPrice);
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.name.ar.toLowerCase().includes(q) ||
      p.name.en.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.activeIngredient.ar.toLowerCase().includes(q) ||
      p.activeIngredient.en.toLowerCase().includes(q);
    return matchCategory && matchOffer && matchSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2.5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {lang === 'ar' ? 'أقسام الصيدلية والمنتجات' : 'Pharmacy Catalog'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {lang === 'ar'
              ? `${filtered.length} منتج أصلي معتمد مع توصيل سريع`
              : `${filtered.length} authentic pharmacy essentials ready for dispatch`}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleOffersOnly}
          className={`inline-flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start ${
            offersOnly
              ? 'bg-[#DC2626] text-white'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          {offersOnly && <Check className="w-4 h-4" />}
          <span>{lang === 'ar' ? 'العروض والخصومات فقط' : 'Offers & Discounts Only'}</span>
        </button>
      </div>

      {/* Search input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={
            lang === 'ar'
              ? 'ابحث بالاسم التجاري أو المادة الفعالة...'
              : 'Search by product name, brand, or active ingredient...'
          }
          className="w-full min-h-[46px] ps-11 pe-4 rounded-2xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B53A8] focus:ring-2 focus:ring-[#0B53A8]/15"
        />
      </div>

      <CategoryFilterBar
        categories={CATEGORIES}
        activeCategory={activeCategory}
        lang={lang}
        onSelect={onCategoryChange}
      />

      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200/80 p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            {lang === 'ar' ? 'لا توجد منتجات مطابقة لبحثك' : 'No matching products found'}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {lang === 'ar'
              ? 'جرّب البحث بكلمة أخرى أو تصفح كل الأقسام.'
              : 'Try a different keyword or reset the active filters.'}
          </p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('all');
              onSearchChange('');
              if (offersOnly) onToggleOffersOnly();
            }}
            className="mt-4 min-h-[42px] px-5 py-2 rounded-xl bg-[#0B53A8] text-white text-sm font-semibold hover:bg-[#073D80] transition-colors cursor-pointer"
          >
            {lang === 'ar' ? 'عرض جميع المنتجات' : 'Show All Products'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              lang={lang}
              quantityInCart={getQty(product.id)}
              onSelect={onSelect}
              onAdd={onAdd}
            />
          ))}
        </div>
      )}
    </div>
  );
}
