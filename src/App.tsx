import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Camera,
  FilePlus2,
  Globe,
  Home,
  LayoutGrid,
  MapPin,
  Search,
  ShoppingCart,
  Star,
  User,
} from 'lucide-react';
import {
  ARTICLES,
  CATEGORIES,
  INITIAL_LOYALTY_HISTORY,
  INITIAL_ORDER_TRACKING,
  INITIAL_REMINDERS,
  LOYALTY_REWARDS,
  OFFER_SLIDES,
  PRODUCTS,
} from './data/pharmacyData';
import type {
  Article,
  CartItem,
  CategoryId,
  Language,
  LoyaltyReward,
  LoyaltyTransaction,
  MedicationReminder,
  NavTab,
  OfferSlide,
  OrderTrackingInfo,
  Product,
} from './types/pharmacy';
import {
  CategoryFilterBar,
  ExclusiveOfferStrip,
  HeroOfferSlider,
  LoyaltyBentoCard,
  QuickActionBentoGrid,
} from './components/BentoMotionWidgets';
import { BestSellerSlider, CatalogView } from './components/ProductSection';
import { LoyaltyView } from './components/LoyaltyView';
import { BlogNewsSlider, BlogNewsView } from './components/BlogNewsSection';
import { AccountView } from './components/AccountView';
import {
  ArticleReaderSheet,
  CartSheet,
  HowPointsWorkSheet,
  OrderTrackingSheet,
  PharmacistChatSheet,
  PrescriptionSheet,
  ProductDetailSheet,
  RemindersSheet,
} from './components/CareSheets';

const STORAGE_KEYS = {
  cart: 'shifacare_cart_v1',
  points: 'shifacare_points_v1',
  history: 'shifacare_history_v1',
  reminders: 'shifacare_reminders_v1',
  redeemed: 'shifacare_redeemed_v1',
  lang: 'shifacare_lang_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => readStorage<Language>(STORAGE_KEYS.lang, 'ar'));
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [offersOnly, setOffersOnly] = useState(false);

  // Core persisted pharmacy state (initial cart matches screenshot badge feel; points = 100 exact)
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [
      { product: PRODUCTS[0], quantity: 1 },
      { product: PRODUCTS[2], quantity: 1 },
    ])
  );
  const [points, setPoints] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.points, 100)
  );
  const [loyaltyHistory, setLoyaltyHistory] = useState<LoyaltyTransaction[]>(() =>
    readStorage<LoyaltyTransaction[]>(STORAGE_KEYS.history, INITIAL_LOYALTY_HISTORY)
  );
  const [reminders, setReminders] = useState<MedicationReminder[]>(() =>
    readStorage<MedicationReminder[]>(STORAGE_KEYS.reminders, INITIAL_REMINDERS)
  );
  const [redeemedIds, setRedeemedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.redeemed, [])
  );
  const [promoCode, setPromoCode] = useState('');
  const [promoAppliedToast, setPromoAppliedToast] = useState(false);
  const [orderTracking, setOrderTracking] = useState<OrderTrackingInfo>(INITIAL_ORDER_TRACKING);

  // Interactive sheets & modals
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [prescriptionOpen, setPrescriptionOpen] = useState(false);
  const [pharmacistOpen, setPharmacistOpen] = useState(false);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [howPointsOpen, setHowPointsOpen] = useState(false);

  // Subtle toast feedback
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Sync RTL/LTR direction on html element
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    window.localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
  }, [lang]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.points, JSON.stringify(points));
  }, [points]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(loyaltyHistory));
  }, [loyaltyHistory]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.redeemed, JSON.stringify(redeemedIds));
  }, [redeemedIds]);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const getProductQty = (productId: string) =>
    cart.find((item) => item.product.id === productId)?.quantity ?? 0;

  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(
      lang === 'ar'
        ? `تمت إضافة ${product.name.ar} إلى السلة`
        : `Added ${product.name.en} to cart`
    );
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleApplyPromo = (code: string) => {
    const clean = code.trim().toUpperCase();
    setPromoCode(clean);
    if (clean === 'SAVE10' || clean === 'SKIN25' || clean === 'PTS10' || clean === 'FREEDEL') {
      setPromoAppliedToast(true);
      showToast(
        lang === 'ar'
          ? `تم تفعيل كود الخصم ${clean} في سلتك`
          : `Promo code ${clean} activated in your cart`
      );
    } else if (clean) {
      showToast(
        lang === 'ar' ? 'جرب الكود SAVE10 لخصم 10%' : 'Try code SAVE10 for 10% off'
      );
    }
  };

  const handleCheckout = (
    usePoints: boolean,
    finalTotal: number,
    pointsUsed: number,
    pointsEarned: number
  ) => {
    const newTx: LoyaltyTransaction[] = [];
    const nowLabel = { ar: 'الآن · طلب جديد', en: 'Just now · New Order' };

    if (usePoints && pointsUsed > 0) {
      newTx.push({
        id: `tx-use-${Date.now()}`,
        title: { ar: 'استبدال نقاط على الفاتورة', en: 'Redeemed points on checkout' },
        date: nowLabel,
        points: -pointsUsed,
      });
    }

    if (pointsEarned > 0) {
      newTx.push({
        id: `tx-earn-${Date.now() + 1}`,
        title: { ar: `مكافأة طلب بقيمة ${finalTotal} ج.م.`, en: `Order reward (${finalTotal} EGP)` },
        date: nowLabel,
        points: pointsEarned,
      });
    }

    setPoints((prev) => Math.max(0, prev - pointsUsed + pointsEarned));
    setLoyaltyHistory((prev) => [...newTx, ...prev]);
    setOrderTracking({
      orderNumber: `#SC-${Math.floor(4200 + Math.random() * 600)}`,
      statusStep: 1,
      etaMinutes: 25,
      courierName: { ar: 'كابتن كريم محمود', en: 'Karim Mahmoud' },
      branchName: { ar: 'فرع المعادي — شارع 9', en: 'Maadi Branch — Road 9' },
      itemsSummary: {
        ar: `${cart.length} منتجات صيدلانية`,
        en: `${cart.length} pharmacy items`,
      },
      totalEgp: finalTotal,
    });
    setCart([]);
    setPromoCode('');
    setPromoAppliedToast(false);
  };

  const handleRedeemReward = (reward: LoyaltyReward) => {
    if (points < reward.pointsCost || redeemedIds.includes(reward.id)) return;
    setPoints((prev) => prev - reward.pointsCost);
    setRedeemedIds((prev) => [...prev, reward.id]);
    setPromoCode(reward.code);
    setLoyaltyHistory((prev) => [
      {
        id: `tx-rew-${Date.now()}`,
        title: reward.title,
        date: { ar: 'الآن · استبدال مكافأة', en: 'Just now · Reward Claimed' },
        points: -reward.pointsCost,
      },
      ...prev,
    ]);
    showToast(
      lang === 'ar'
        ? `تم تفعيل المكافأة (${reward.code}) تلقائياً في سلتك`
        : `Reward (${reward.code}) applied to your cart`
    );
  };

  const handleSubmitPrescription = (notes: string) => {
    setPoints((prev) => prev + 25);
    setLoyaltyHistory((prev) => [
      {
        id: `tx-rx-${Date.now()}`,
        title: { ar: 'مكافأة رفع روشتة إلكترونية', en: 'Digital Prescription Upload Bonus' },
        date: { ar: 'الآن · مراجعة الصيدلي', en: 'Just now · Pharmacist Review' },
        points: 25,
      },
      ...prev,
    ]);
    setOrderTracking((prev) => ({
      ...prev,
      orderNumber: `#RX-${Math.floor(1100 + Math.random() * 800)}`,
      statusStep: 1,
      etaMinutes: 28,
      itemsSummary: {
        ar: notes ? `روشتة طبية · ${notes.slice(0, 26)}` : 'روشتة طبية قيد المراجعة',
        en: notes ? `Prescription · ${notes.slice(0, 26)}` : 'Prescription under pharmacist review',
      },
    }));
  };

  const handleToggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, taken: !r.taken } : r))
    );
    showToast(
      lang === 'ar' ? 'تم تحديث حالة جرعة الدواء' : 'Medication dose updated'
    );
  };

  const handleAddReminder = (name: string, time: string, dosage: string) => {
    const newRem: MedicationReminder = {
      id: `rem-${Date.now()}`,
      medicineName: { ar: name, en: name },
      time: { ar: time, en: time },
      dosage: { ar: dosage, en: dosage },
      taken: false,
    };
    setReminders((prev) => [newRem, ...prev]);
    showToast(lang === 'ar' ? 'تم حفظ التذكير بنجاح' : 'Reminder saved');
  };

  const handleHeroAction = (slide: OfferSlide) => {
    if (slide.id === 'express-rx') {
      setPrescriptionOpen(true);
      return;
    }
    if (slide.promoCode) {
      handleApplyPromo(slide.promoCode);
    }
    if (slide.targetCategory) {
      setActiveCategory(slide.targetCategory);
      setOffersOnly(true);
      setActiveTab('categories');
    }
  };

  const handleQuickCategorySelect = (cat: CategoryId) => {
    setActiveCategory(cat);
    setOffersOnly(false);
    if (cat !== 'all') {
      setActiveTab('categories');
    }
  };

  const nextReminder = reminders.find((r) => !r.taken) ?? reminders[0];
  const bestSellers = PRODUCTS.filter((p) => p.isBestSeller);

  return (
    <div className="min-h-dvh w-full bg-[#E6ECF5] flex items-center justify-center sm:py-5 sm:px-4">
      {/* ==================== ALWAYS-MOBILE APP SHELL (Edge-to-edge on phones, centered phone frame on desktop) ==================== */}
      <div className="w-full h-dvh sm:w-[402px] sm:h-[min(852px,calc(100dvh-2.5rem))] sm:rounded-[38px] sm:border-[7px] sm:border-[#142238] sm:shadow-[0_28px_80px_rgba(15,23,42,0.22)] bg-[#F5F7FB] text-slate-900 flex flex-col relative overflow-hidden">
        {/* ==================== MOBILE TOP APP BAR ==================== */}
        <header className="shrink-0 z-30 h-14 px-4 bg-[#F5F7FB]/95 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('account')}
            className="flex items-center gap-2.5 min-w-0 text-start cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0B53A8] to-[#1D4ED8] text-white text-sm font-bold flex items-center justify-center shrink-0">
              {lang === 'ar' ? 'م' : 'M'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 leading-tight truncate">
                {lang === 'ar' ? 'أهلاً محمد' : 'Hello Mohamed'}
              </p>
              <p className="text-[11px] text-slate-500 flex items-center gap-0.5 truncate">
                <MapPin className="w-3 h-3 text-[#0B53A8] shrink-0" />
                <span className="truncate">{lang === 'ar' ? 'المعادي، القاهرة' : 'Maadi, Cairo'}</span>
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setTrackingOpen(true)}
              aria-label={lang === 'ar' ? 'الإشعارات وتتبع الطلب' : 'Order notifications'}
              className="relative w-10 h-10 rounded-xl flex items-center justify-center text-slate-700 hover:bg-white transition-colors cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 end-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                2
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={lang === 'ar' ? 'سلة المشتريات' : 'Shopping cart'}
              className="relative w-10 h-10 rounded-xl flex items-center justify-center text-slate-700 hover:bg-white transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalCartItems > 0 && (
                <span className="absolute top-1.5 end-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#0B53A8] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {totalCartItems}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* ==================== MAIN SCROLLABLE MOBILE WORKSPACE ==================== */}
        <main className="flex-1 overflow-y-auto overscroll-contain no-scrollbar px-4 pt-3.5 pb-6">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Search bar with integrated camera prescription scan button + language toggle */}
                <div className="flex items-center gap-2">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setActiveTab('categories');
                    }}
                    className="relative flex-1"
                  >
                    <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        lang === 'ar'
                          ? 'ابحث عن دواء، منتج، أو روشتة...'
                          : 'Search medicine, skincare, or Rx...'
                      }
                      className="w-full min-h-[44px] ps-10 pe-11 rounded-2xl bg-white border border-slate-200/90 text-xs text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-[#0B53A8] focus:ring-2 focus:ring-[#0B53A8]/15"
                    />
                    <button
                      type="button"
                      onClick={() => setPrescriptionOpen(true)}
                      aria-label={lang === 'ar' ? 'تصوير الروشتة' : 'Scan prescription'}
                      className="absolute top-1/2 -translate-y-1/2 end-1.5 w-8 h-8 rounded-xl text-slate-500 hover:text-[#0B53A8] hover:bg-[#EEF5FC] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
                    aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
                    className="min-h-[44px] px-3 rounded-2xl bg-white border border-slate-200/90 text-xs font-bold text-slate-700 hover:border-[#0B53A8] hover:text-[#0B53A8] inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
                  </button>
                </div>

                {/* Category Quick Filter Slider */}
                <CategoryFilterBar
                  categories={CATEGORIES}
                  activeCategory={activeCategory}
                  lang={lang}
                  onSelect={handleQuickCategorySelect}
                />

                {/* Hero Offer Slider */}
                <HeroOfferSlider
                  slides={OFFER_SLIDES}
                  lang={lang}
                  onAction={handleHeroAction}
                />

                {/* Deep Blue Loyalty Card */}
                <LoyaltyBentoCard
                  points={points}
                  lang={lang}
                  onHowItWorks={() => setHowPointsOpen(true)}
                  onOpenLoyalty={() => setActiveTab('loyalty')}
                />

                {/* 4 Pastel Bento Motion Service Tiles (2x2 Mobile Grid) */}
                <QuickActionBentoGrid
                  lang={lang}
                  nextReminder={nextReminder}
                  orderTracking={orderTracking}
                  onToggleReminder={handleToggleReminder}
                  onOpenPrescription={() => setPrescriptionOpen(true)}
                  onOpenPharmacist={() => setPharmacistOpen(true)}
                  onOpenReminders={() => setRemindersOpen(true)}
                  onOpenTracking={() => setTrackingOpen(true)}
                />

                {/* Best-Selling Products Slider */}
                <BestSellerSlider
                  products={bestSellers}
                  lang={lang}
                  getQty={getProductQty}
                  onSelect={(p) => setSelectedProduct(p)}
                  onAdd={handleAddToCart}
                  onViewAll={() => {
                    setActiveCategory('all');
                    setOffersOnly(false);
                    setActiveTab('categories');
                  }}
                />

                {/* Exclusive Today's Offer Strip */}
                <ExclusiveOfferStrip
                  lang={lang}
                  copied={promoAppliedToast && promoCode.toUpperCase() === 'SAVE10'}
                  onApplyPromo={handleApplyPromo}
                />

                {/* Health Blog & Medical News Slider */}
                <BlogNewsSlider
                  articles={ARTICLES}
                  lang={lang}
                  onSelectArticle={(a) => setSelectedArticle(a)}
                  onViewAll={() => setActiveTab('blog')}
                />
              </motion.div>
            )}

            {activeTab === 'categories' && (
              <motion.div
                key="categories"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <CatalogView
                  products={PRODUCTS}
                  lang={lang}
                  activeCategory={activeCategory}
                  searchQuery={searchQuery}
                  offersOnly={offersOnly}
                  onCategoryChange={setActiveCategory}
                  onSearchChange={setSearchQuery}
                  onToggleOffersOnly={() => setOffersOnly((v) => !v)}
                  getQty={getProductQty}
                  onSelect={(p) => setSelectedProduct(p)}
                  onAdd={handleAddToCart}
                />
              </motion.div>
            )}

            {activeTab === 'loyalty' && (
              <motion.div
                key="loyalty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <LoyaltyView
                  points={points}
                  lang={lang}
                  rewards={LOYALTY_REWARDS}
                  history={loyaltyHistory}
                  redeemedIds={redeemedIds}
                  onRedeemReward={handleRedeemReward}
                  onHowItWorks={() => setHowPointsOpen(true)}
                />
              </motion.div>
            )}

            {activeTab === 'blog' && (
              <motion.div
                key="blog"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <BlogNewsView
                  articles={ARTICLES}
                  lang={lang}
                  onSelectArticle={(a) => setSelectedArticle(a)}
                />
              </motion.div>
            )}

            {activeTab === 'account' && (
              <motion.div
                key="account"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <AccountView
                  lang={lang}
                  points={points}
                  remindersCount={reminders.length}
                  onToggleLang={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
                  onOpenPrescription={() => setPrescriptionOpen(true)}
                  onOpenReminders={() => setRemindersOpen(true)}
                  onOpenTracking={() => setTrackingOpen(true)}
                  onOpenLoyalty={() => setActiveTab('loyalty')}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* ==================== MOBILE BOTTOM TAB BAR (Always Visible with Elevated Center Rx FAB) ==================== */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل السفلي' : 'Bottom navigation'}
          className="shrink-0 relative z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/80 pb-safe"
        >
          <div className="grid grid-cols-5 items-end h-16 px-1">
            {/* Tab 1: Home */}
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                activeTab === 'home' ? 'text-[#142238]' : 'text-slate-400'
              }`}
            >
              <Home className={`w-5 h-5 ${activeTab === 'home' ? 'stroke-[2.4]' : ''}`} />
              <span className="text-[10px] font-semibold">
                {lang === 'ar' ? 'الرئيسية' : 'Home'}
              </span>
            </button>

            {/* Tab 2: Categories */}
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                activeTab === 'categories' ? 'text-[#142238]' : 'text-slate-400'
              }`}
            >
              <LayoutGrid className={`w-5 h-5 ${activeTab === 'categories' ? 'stroke-[2.4]' : ''}`} />
              <span className="text-[10px] font-semibold">
                {lang === 'ar' ? 'الأقسام' : 'Catalog'}
              </span>
            </button>

            {/* Center Floating Action Button: Prescription Upload ("الروشتة") */}
            <div className="flex flex-col items-center justify-end pb-1">
              <button
                type="button"
                onClick={() => setPrescriptionOpen(true)}
                aria-label={lang === 'ar' ? 'ارفع الروشتة' : 'Upload Prescription'}
                className="-mt-6 w-13 h-13 rounded-full bg-[#142238] text-white shadow-lg shadow-[#142238]/25 border-4 border-[#F5F7FB] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
              >
                <FilePlus2 className="w-5 h-5" />
              </button>
              <span className="text-[10px] font-semibold text-slate-600 mt-0.5">
                {lang === 'ar' ? 'الروشتة' : 'Rx'}
              </span>
            </div>

            {/* Tab 4: Loyalty Points ("نقاطي") */}
            <button
              type="button"
              onClick={() => setActiveTab('loyalty')}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                activeTab === 'loyalty' ? 'text-[#0B53A8]' : 'text-slate-400'
              }`}
            >
              <Star
                className={`w-5 h-5 ${
                  activeTab === 'loyalty' ? 'fill-[#0B53A8] text-[#0B53A8]' : ''
                }`}
              />
              <span className="text-[10px] font-semibold">
                {lang === 'ar' ? 'نقاطي' : 'Points'}
              </span>
            </button>

            {/* Tab 5: Account ("حسابي") */}
            <button
              type="button"
              onClick={() => setActiveTab('account')}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                activeTab === 'account' ? 'text-[#142238]' : 'text-slate-400'
              }`}
            >
              <User className={`w-5 h-5 ${activeTab === 'account' ? 'stroke-[2.4]' : ''}`} />
              <span className="text-[10px] font-semibold">
                {lang === 'ar' ? 'حسابي' : 'Account'}
              </span>
            </button>
          </div>
        </nav>

        {/* ==================== NON-BLOCKING TOAST FEEDBACK (Contained inside Mobile Shell) ==================== */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-20 inset-x-4 z-40 flex justify-center pointer-events-none"
            >
              <div className="px-4 py-2.5 rounded-2xl bg-[#142238] text-white text-xs font-medium shadow-xl text-center">
                {toast}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================== INTERACTIVE MOBILE BOTTOM SHEETS (Contained inside Mobile Shell) ==================== */}
        <CartSheet
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          lang={lang}
          items={cart}
          points={points}
          promoCode={promoCode}
          onPromoChange={handleApplyPromo}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveFromCart}
          onCheckout={handleCheckout}
        />

        <ProductDetailSheet
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          lang={lang}
          onAdd={handleAddToCart}
        />

        <PrescriptionSheet
          open={prescriptionOpen}
          onClose={() => setPrescriptionOpen(false)}
          lang={lang}
          onSubmitPrescription={handleSubmitPrescription}
        />

        <PharmacistChatSheet
          open={pharmacistOpen}
          onClose={() => setPharmacistOpen(false)}
          lang={lang}
          products={PRODUCTS}
          onAddProduct={handleAddToCart}
        />

        <OrderTrackingSheet
          open={trackingOpen}
          onClose={() => setTrackingOpen(false)}
          lang={lang}
          tracking={orderTracking}
        />

        <RemindersSheet
          open={remindersOpen}
          onClose={() => setRemindersOpen(false)}
          lang={lang}
          reminders={reminders}
          onToggle={handleToggleReminder}
          onAddReminder={handleAddReminder}
        />

        <ArticleReaderSheet
          article={selectedArticle}
          onClose={() => setSelectedArticle(null)}
          lang={lang}
          products={PRODUCTS}
          onAddProduct={handleAddToCart}
        />

        <HowPointsWorkSheet
          open={howPointsOpen}
          onClose={() => setHowPointsOpen(false)}
          lang={lang}
        />
      </div>
    </div>
  );
}
