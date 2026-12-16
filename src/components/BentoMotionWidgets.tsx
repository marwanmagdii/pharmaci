import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FilePlus2,
  Gift,
  MessageCircle,
  Package,
  ShoppingBag,
  Star,
  Tag,
} from 'lucide-react';
import type {
  CategoryId,
  Language,
  MedicationReminder,
  OfferSlide,
  OrderTrackingInfo,
} from '../types/pharmacy';

interface HeroOfferSliderProps {
  slides: OfferSlide[];
  lang: Language;
  onAction: (slide: OfferSlide) => void;
}

export function HeroOfferSlider({ slides, lang, onAction }: HeroOfferSliderProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const current = slides[index];
  const isRtl = lang === 'ar';

  const handleNext = () => setIndex((prev) => (prev + 1) % slides.length);
  const handlePrev = () => setIndex((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label={lang === 'ar' ? 'العروض المميزة' : 'Featured Offers'}
    >
      <div className="relative min-h-[192px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: isRtl ? -18 : 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: isRtl ? 18 : -18 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className={`grid grid-cols-12 items-stretch min-h-[192px] ${current.accentBg}`}
          >
            {/* Copy column */}
            <div className="col-span-7 p-4 flex flex-col justify-between z-10">
              <div>
                <p className={`text-[11px] font-semibold ${current.accentText} mb-1`}>
                  {current.kicker[lang]}
                </p>
                <h2 className="text-lg font-bold text-slate-900 leading-snug text-balance">
                  {current.title[lang]}
                </h2>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {current.subtitle[lang]}
                </p>
              </div>

              <div className="mt-3.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onAction(current)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white text-slate-900 border border-slate-200/90 shadow-xs text-xs font-semibold hover:bg-slate-50 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#0B53A8]" />
                  <span>{current.cta[lang]}</span>
                </button>
              </div>
            </div>

            {/* Media column with subtle autonomous Bento float */}
            <div className="col-span-5 sm:col-span-5 relative overflow-hidden">
              {current.image && (
                <motion.img
                  src={current.image}
                  alt={current.title[lang]}
                  referrerPolicy="no-referrer"
                  initial={{ scale: 1.06 }}
                  animate={{ scale: 1.0 }}
                  transition={{ duration: 4.8, ease: 'easeOut' }}
                  className="w-full h-full object-cover"
                />
              )}
              <div
                className={`absolute inset-0 pointer-events-none ${
                  isRtl
                    ? 'bg-gradient-to-l from-white/75 via-white/10 to-transparent'
                    : 'bg-gradient-to-r from-white/75 via-white/10 to-transparent'
                }`}
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls & Progress Dots */}
      <div className="flex items-center justify-between px-5 py-2.5 bg-white/95 border-t border-slate-100">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Slide pagination">
          {slides.map((slide, idx) => {
            const active = idx === index;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={slide.title[lang]}
                onClick={() => setIndex(idx)}
                className="p-1.5 cursor-pointer flex items-center justify-center"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    active ? 'w-6 bg-[#0B53A8]' : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrev}
            aria-label={lang === 'ar' ? 'العرض السابق' : 'Previous offer'}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label={lang === 'ar' ? 'العرض التالي' : 'Next offer'}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}

interface LoyaltyBentoCardProps {
  points: number;
  lang: Language;
  onHowItWorks: () => void;
  onOpenLoyalty: () => void;
}

export function LoyaltyBentoCard({
  points,
  lang,
  onHowItWorks,
  onOpenLoyalty,
}: LoyaltyBentoCardProps) {
  const isRtl = lang === 'ar';
  const egpValue = Math.floor(points / 10);
  const nextMilestone = Math.ceil((points + 1) / 150) * 150;
  const remaining = Math.max(0, nextMilestone - points);
  const progressPct = Math.min(100, Math.round((points / nextMilestone) * 100));

  return (
    <motion.section
      whileTap={{ scale: 0.995 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B53A8] via-[#0B4A99] to-[#083A7A] text-white p-5 shadow-[0_14px_34px_rgba(11,83,168,0.22)] flex flex-col justify-between"
      aria-label={lang === 'ar' ? 'بطاقة نقاطي' : 'Loyalty Points Card'}
    >
      {/* Subtle autonomous Bento light-sweep sheen (compositor transform only) */}
      <motion.div
        aria-hidden="true"
        animate={{ x: isRtl ? ['120%', '-120%'] : ['-120%', '120%'] }}
        transition={{ duration: 6.5, repeat: Infinity, repeatDelay: 3.5, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent skew-x-[-20deg]"
      />

      {/* Top Row: Star Emblem & Title */}
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <motion.div
              animate={{ rotate: [0, 8, -5, 0] }}
              transition={{ duration: 5, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
              className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0"
            >
              <Star className="w-4.5 h-4.5 text-[#0B53A8] fill-[#0B53A8]" />
            </motion.div>
            <span className="text-base font-semibold text-white/95">
              {lang === 'ar' ? 'نقاطي' : 'My Points'}
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight tabular-nums">
              {points}
            </span>
            <span className="text-xl font-bold text-white/95">
              {lang === 'ar' ? 'نقطة' : 'pts'}
            </span>
          </div>

          <p className="mt-1 text-xs font-medium text-blue-100 tabular-nums">
            {lang === 'ar'
              ? `تساوي ${egpValue} ج.م. خصم على فاتورتك`
              : `Worth ${egpValue} EGP instant discount on your invoice`}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenLoyalty}
          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/14 hover:bg-white/22 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {lang === 'ar' ? 'المكافآت' : 'Rewards'}
        </button>
      </div>

      {/* Exact instructional copy from user's screenshot */}
      <p className="relative mt-2.5 text-xs text-blue-100/90 leading-relaxed">
        {lang === 'ar'
          ? 'تقدر تستخدمها في فاتورتك الجاية، قول للمركز وانت بتدفع'
          : 'Redeem them on your next invoice—apply in cart or mention at checkout.'}
      </p>

      {/* Progress to next reward */}
      <div className="relative mt-4 pt-3 border-t border-white/15">
        <div className="flex items-center justify-between gap-2 text-xs text-blue-100 mb-2">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Gift className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="tabular-nums">
              {lang === 'ar'
                ? `باقي ${remaining} نقطة للهدية القادمة`
                : `${remaining} pts left for your next gift`}
            </span>
          </span>
          <span className="tabular-nums font-semibold text-white">{progressPct}%</span>
        </div>

        <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: progressPct / 100 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: isRtl ? 'right' : 'left' }}
            className="h-full w-full rounded-full bg-white"
          />
        </div>

        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onHowItWorks}
            className="inline-flex items-center gap-1.5 min-h-[36px] text-xs sm:text-sm font-semibold text-white hover:text-blue-100 transition-colors cursor-pointer"
          >
            <span>{lang === 'ar' ? 'إزاي بتتحسب؟' : 'How are points calculated?'}</span>
            {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          <span className="text-[11px] text-blue-100/80 tabular-nums">
            {lang === 'ar' ? '10 نقاط = 1 ج.م.' : '10 pts = 1 EGP'}
          </span>
        </div>
      </div>
    </motion.section>
  );
}

interface QuickActionBentoGridProps {
  lang: Language;
  nextReminder: MedicationReminder;
  orderTracking: OrderTrackingInfo;
  onToggleReminder: (id: string) => void;
  onOpenPrescription: () => void;
  onOpenPharmacist: () => void;
  onOpenReminders: () => void;
  onOpenTracking: () => void;
}

export function QuickActionBentoGrid({
  lang,
  nextReminder,
  orderTracking,
  onToggleReminder,
  onOpenPrescription,
  onOpenPharmacist,
  onOpenReminders,
  onOpenTracking,
}: QuickActionBentoGridProps) {
  const isRtl = lang === 'ar';

  return (
    <div className="grid grid-cols-2 gap-3">
      {/* 1. Upload Prescription (Mint Bento with autonomous scan-line motion) */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.18 }}
        className="rounded-3xl bg-[#EBF8F4] border border-[#C6ECE1] p-4 flex flex-col justify-between min-h-[144px] relative overflow-hidden"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {lang === 'ar' ? 'ارفع الروشتة' : 'Upload Rx'}
            </h3>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-600 leading-snug">
              {lang === 'ar'
                ? 'تصوير فوري وتوصيل خلال 30 دقيقة'
                : 'Instant scan & 30-min dispatch'}
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-white/85 border border-[#BFE7DC] flex items-center justify-center relative overflow-hidden shrink-0">
            <FilePlus2 className="w-4 h-4 text-[#0F766E]" />
            {/* Autonomous scan bar */}
            <motion.div
              aria-hidden="true"
              animate={{ y: [-14, 14, -14] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-x-1 h-0.5 bg-[#14B8A6]/70 rounded-full"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenPrescription}
          className="mt-3 self-start inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white text-slate-900 border border-[#C6ECE1] text-xs font-semibold shadow-2xs hover:bg-[#F7FDFB] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
        >
          <Camera className="w-3.5 h-3.5 text-[#0F766E]" />
          <span>{lang === 'ar' ? 'ارفع الآن' : 'Scan Now'}</span>
        </button>
      </motion.div>

      {/* 2. Consult Pharmacist (Rose Bento with autonomous speech waveform motion) */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.18 }}
        className="rounded-3xl bg-[#FDF1F3] border border-[#F6D5DC] p-4 flex flex-col justify-between min-h-[144px] relative overflow-hidden"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {lang === 'ar' ? 'استشر صيدلي' : 'Ask Pharmacist'}
            </h3>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-600 leading-snug">
              {lang === 'ar' ? 'محادثة فورية 24/7' : 'Instant clinical chat 24/7'}
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-white/85 border border-[#F3CCD5] flex items-center justify-center shrink-0">
            <MessageCircle className="w-4 h-4 text-[#BE123C]" />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center -space-x-2 rtl:space-x-reverse">
            {['د.س', 'د.أ', 'د.ن'].map((initials, i) => (
              <span
                key={initials}
                className={`w-7 h-7 rounded-full border-2 border-[#FDF1F3] flex items-center justify-center text-[10px] font-bold text-white ${
                  i === 0 ? 'bg-[#0B53A8]' : i === 1 ? 'bg-[#0F766E]' : 'bg-[#BE123C]'
                }`}
              >
                {lang === 'ar' ? initials : ['DS', 'DA', 'DN'][i]}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenPharmacist}
            className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-white text-[#9F1239] border border-[#F6D5DC] text-xs font-semibold hover:bg-rose-50/70 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
          >
            <span>{lang === 'ar' ? 'تحدث الآن' : 'Chat'}</span>
          </button>
        </div>
      </motion.div>

      {/* 3. Medication Reminder (Lavender Bento with tactile checkbox & autonomous gentle clock sway) */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.18 }}
        className="rounded-3xl bg-[#F3EFFD] border border-[#DDD2FA] p-4 flex flex-col justify-between min-h-[120px]"
      >
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={onOpenReminders}
            className="text-start flex-1 cursor-pointer group"
          >
            <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#5B21B6] transition-colors">
              {lang === 'ar' ? 'منبه الأدوية' : 'Med Reminder'}
            </h3>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-600 leading-snug tabular-nums">
              {lang === 'ar'
                ? `${nextReminder.medicineName.ar} · ${nextReminder.time.ar}`
                : `${nextReminder.medicineName.en} · ${nextReminder.time.en}`}
            </p>
          </button>

          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
            className="w-8 h-8 rounded-xl bg-white/85 border border-[#D8CBFA] flex items-center justify-center shrink-0"
          >
            <Clock className="w-4 h-4 text-[#6D28D9]" />
          </motion.div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onToggleReminder(nextReminder.id)}
            aria-pressed={nextReminder.taken}
            className={`inline-flex items-center gap-2 min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              nextReminder.taken
                ? 'bg-[#6D28D9] text-white'
                : 'bg-white text-slate-700 border border-[#D8CBFA] hover:bg-violet-50'
            }`}
          >
            <span
              className={`w-4 h-4 rounded flex items-center justify-center border ${
                nextReminder.taken ? 'border-white bg-white/20' : 'border-slate-300 bg-white'
              }`}
            >
              {nextReminder.taken && <Check className="w-3 h-3 text-white" />}
            </span>
            <span>
              {nextReminder.taken
                ? lang === 'ar'
                  ? 'تم أخذ الجرعة'
                  : 'Dose Taken'
                : lang === 'ar'
                  ? 'تأكيد الجرعة'
                  : 'Mark Taken'}
            </span>
          </button>
        </div>
      </motion.div>

      {/* 4. Order Tracking (Sage Bento with autonomous gliding delivery route) */}
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: 0.18 }}
        onClick={onOpenTracking}
        className="rounded-3xl bg-[#EDF8EF] border border-[#CBEAD1] p-4 flex flex-col justify-between min-h-[120px] text-start cursor-pointer"
      >
        <div className="flex items-start justify-between gap-2 w-full">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {lang === 'ar' ? 'تتبع طلبك' : 'Track Order'}
            </h3>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-600 tabular-nums">
              {lang === 'ar'
                ? `قيد التوصيل · ${orderTracking.etaMinutes} دقيقة`
                : `On the way · ${orderTracking.etaMinutes} min`}
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-white/85 border border-[#C3E6CA] flex items-center justify-center shrink-0">
            <Package className="w-4 h-4 text-[#15803D]" />
          </div>
        </div>

        {/* Autonomous smooth delivery progress bar */}
        <div className="mt-3 w-full">
          <div className="h-2 rounded-full bg-[#D5EFDA] overflow-hidden relative">
            <motion.div
              animate={{ scaleX: [0.58, 0.74, 0.58] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: isRtl ? 'right' : 'left' }}
              className="h-full w-full rounded-full bg-[#15803D]"
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-[#166534]">
            <span>{orderTracking.orderNumber}</span>
            <span>{lang === 'ar' ? 'عرض المسار' : 'Live Route'}</span>
          </div>
        </div>
      </motion.button>
    </div>
  );
}

interface ExclusiveOfferStripProps {
  lang: Language;
  copied: boolean;
  onApplyPromo: (code: string) => void;
}

export function ExclusiveOfferStrip({ lang, copied, onApplyPromo }: ExclusiveOfferStripProps) {
  const isRtl = lang === 'ar';

  return (
    <button
      type="button"
      onClick={() => onApplyPromo('SAVE10')}
      className="w-full rounded-2xl bg-gradient-to-l from-[#EEF7FE] via-[#F7FBFF] to-[#FFF6F2] border border-[#DCEBFA] px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:border-[#0B53A8]/35 transition-colors cursor-pointer group"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B53A8] to-[#3B82F6] text-white flex items-center justify-center shrink-0 shadow-xs">
          <Tag className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 truncate">
            {lang === 'ar' ? 'عروض اليوم الحصرية' : "Today's Exclusive Offers"}
          </p>
          <p className="text-xs text-slate-600 truncate mt-0.5">
            {copied
              ? lang === 'ar'
                ? 'تم تطبيق الكود SAVE10 على سلتك بنجاح'
                : 'Code SAVE10 applied to your cart'
              : lang === 'ar'
                ? 'اشتري 1 واحصل على 1 مجاناً على المكملات · كود: SAVE10'
                : 'Buy 1 Get 1 Free on selected supplements · Code: SAVE10'}
          </p>
        </div>
      </div>

      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B53A8] whitespace-nowrap shrink-0">
        <span>{copied ? (lang === 'ar' ? 'مُفعّل' : 'Applied') : lang === 'ar' ? 'تطبيق' : 'Apply'}</span>
        {isRtl ? (
          <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
        ) : (
          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        )}
      </span>
    </button>
  );
}

interface CategoryFilterBarProps {
  categories: { id: CategoryId; label: { ar: string; en: string } }[];
  activeCategory: CategoryId;
  lang: Language;
  onSelect: (id: CategoryId) => void;
}

export function CategoryFilterBar({
  categories,
  activeCategory,
  lang,
  onSelect,
}: CategoryFilterBarProps) {
  return (
    <div
      className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1"
      role="tablist"
      aria-label={lang === 'ar' ? 'أقسام الصيدلية' : 'Pharmacy categories'}
    >
      {categories.map((cat) => {
        const active = cat.id === activeCategory;
        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(cat.id)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              active
                ? 'bg-[#142238] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200/90 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            {cat.label[lang]}
          </button>
        );
      })}
    </div>
  );
}
