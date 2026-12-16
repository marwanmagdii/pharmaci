import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Minus,
  Package,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  Article,
  CartItem,
  ChatMessage,
  Language,
  MedicationReminder,
  OrderTrackingInfo,
  Product,
} from '../types/pharmacy';
import { ProductVisual } from './ProductVisual';

interface SheetWrapperProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function BottomSheet({ open, onClose, title, subtitle, children }: SheetWrapperProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="absolute inset-0 z-50 flex items-end justify-center p-0"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/45 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-h-[86%] rounded-t-3xl bg-white shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Mobile grab handle */}
            <div className="pt-3 pb-1 flex justify-center shrink-0">
              <span className="w-10 h-1.5 rounded-full bg-slate-200" />
            </div>

            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900 truncate">{title}</h2>
                {subtitle && <p className="text-xs text-slate-500 truncate mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-5 py-4 no-scrollbar">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ==================== CART & CHECKOUT SHEET ==================== */
interface CartSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  items: CartItem[];
  points: number;
  promoCode: string;
  onPromoChange: (code: string) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onCheckout: (usePoints: boolean, finalTotal: number, pointsUsed: number, pointsEarned: number) => void;
}

export function CartSheet({
  open,
  onClose,
  lang,
  items,
  points,
  promoCode,
  onPromoChange,
  onUpdateQty,
  onRemove,
  onCheckout,
}: CartSheetProps) {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [usePoints, setUsePoints] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card'>('cod');
  const [orderPlaced, setOrderPlaced] = useState<string | null>(null);

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const normalizedCode = promoCode.trim().toUpperCase();
  const promoDiscount =
    normalizedCode === 'SAVE10'
      ? Math.round(subtotal * 0.1)
      : normalizedCode === 'SKIN25'
        ? Math.min(25, subtotal)
        : normalizedCode === 'PTS10'
          ? Math.min(10, subtotal)
          : 0;
  const deliveryFee = subtotal === 0 || subtotal >= 300 || normalizedCode === 'FREEDEL' ? 0 : 25;

  const maxPointsDiscount = Math.min(Math.floor(points / 10), Math.max(0, subtotal - promoDiscount));
  const pointsUsed = usePoints ? maxPointsDiscount * 10 : 0;
  const pointsDiscount = usePoints ? maxPointsDiscount : 0;

  const finalTotal = Math.max(0, subtotal - promoDiscount - pointsDiscount + deliveryFee);
  const pointsEarned = Math.round(finalTotal / 10);

  const handleConfirm = () => {
    const newOrderCode = `#SC-${Math.floor(4200 + Math.random() * 700)}`;
    onCheckout(usePoints, finalTotal, pointsUsed, pointsEarned);
    setOrderPlaced(newOrderCode);
    setUsePoints(false);
  };

  return (
    <BottomSheet
      open={open}
      onClose={() => {
        setOrderPlaced(null);
        onClose();
      }}
      title={lang === 'ar' ? 'سلة المشتريات' : 'Your Pharmacy Cart'}
      subtitle={
        lang === 'ar'
          ? 'توصيل فوري للمعادي، القاهرة خلال 30 دقيقة'
          : '30-min express dispatch to Maadi, Cairo'
      }
    >
      {orderPlaced ? (
        <div className="py-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#EDF8EF] text-[#15803D] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {lang === 'ar' ? 'تم تأكيد طلبك بنجاح' : 'Order Confirmed'}
            </h3>
            <p className="mt-1 text-sm text-slate-600 tabular-nums">
              {lang === 'ar'
                ? `رقم الطلب ${orderPlaced} · جاري التجهيز من فرع المعادي`
                : `Order ${orderPlaced} · Preparing at Maadi Branch`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOrderPlaced(null);
              onClose();
            }}
            className="w-full min-h-[46px] rounded-xl bg-[#0B53A8] text-white text-sm font-semibold hover:bg-[#073D80] transition-colors cursor-pointer"
          >
            {lang === 'ar' ? 'تتبع طلبي الآن' : 'Done'}
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="py-10 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <p className="text-base font-bold text-slate-900">
            {lang === 'ar' ? 'سلتك فارغة حالياً' : 'Your cart is empty'}
          </p>
          <p className="text-xs text-slate-500">
            {lang === 'ar'
              ? 'أضف أدويتك أو منتجات العناية المفضلة للاستفادة من نقاطي.'
              : 'Add medicines, vitamins, or skincare to start earning points.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <ul className="divide-y divide-slate-100">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="py-3 flex items-center gap-3">
                <div className="w-16 h-16 rounded-xl bg-[#F5F7FB] overflow-hidden shrink-0">
                  <ProductVisual product={product} lang={lang} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 truncate">{product.name[lang]}</p>
                  <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                    {product.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, -1)}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold tabular-nums w-5 text-center">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, 1)}
                      aria-label="Increase quantity"
                      className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(product.id)}
                  aria-label="Remove item"
                  className="w-9 h-9 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>

          {/* Promo code row */}
          <div className="flex gap-2">
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder={lang === 'ar' ? 'كود الخصم (مثال: SAVE10)' : 'Promo code (e.g. SAVE10)'}
              className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#0B53A8]"
            />
            <button
              type="button"
              onClick={() => onPromoChange(promoInput)}
              className="min-h-[42px] px-4 rounded-xl bg-[#142238] text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              {lang === 'ar' ? 'تطبيق' : 'Apply'}
            </button>
          </div>

          {/* Redeem Loyalty Points toggle */}
          {points >= 10 && (
            <button
              type="button"
              onClick={() => setUsePoints((v) => !v)}
              className={`w-full rounded-2xl p-3.5 border flex items-center justify-between gap-3 text-start transition-colors cursor-pointer ${
                usePoints
                  ? 'bg-[#EEF5FC] border-[#0B53A8]'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0B53A8] text-white flex items-center justify-center shrink-0">
                  <Star className="w-4 h-4 fill-white" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    {lang === 'ar' ? 'استخدم رصيد نقاطي للخصم' : 'Redeem My Points Balance'}
                  </p>
                  <p className="text-[11px] text-slate-600 tabular-nums">
                    {lang === 'ar'
                      ? `متاح ${points} نقطة = خصم ${maxPointsDiscount} ج.م.`
                      : `${points} pts available = ${maxPointsDiscount} EGP off`}
                  </p>
                </div>
              </div>
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center border ${
                  usePoints ? 'bg-[#0B53A8] border-[#0B53A8] text-white' : 'bg-white border-slate-300'
                }`}
              >
                {usePoints && <Check className="w-4 h-4" />}
              </span>
            </button>
          )}

          {/* Payment selector */}
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'cod', label: { ar: 'الدفع عند الاستلام', en: 'Cash on Delivery' } },
                { id: 'card', label: { ar: 'بطاقة بنكية / محفظة', en: 'Card / Wallet' } },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPaymentMethod(opt.id)}
                className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  paymentMethod === opt.id
                    ? 'bg-[#142238] text-white border-[#142238]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {opt.label[lang]}
              </button>
            ))}
          </div>

          {/* Summary */}
          <div className="rounded-2xl bg-slate-50 p-4 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between text-slate-600">
              <span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
              <span className="tabular-nums font-semibold">
                {subtotal} {lang === 'ar' ? 'ج.م.' : 'EGP'}
              </span>
            </div>
            {promoDiscount > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <span>
                  {lang === 'ar' ? `خصم الكود (${normalizedCode})` : `Promo (${normalizedCode})`}
                </span>
                <span className="tabular-nums font-semibold">
                  -{promoDiscount} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                </span>
              </div>
            )}
            {pointsDiscount > 0 && (
              <div className="flex justify-between text-[#0B53A8]">
                <span>{lang === 'ar' ? `خصم نقاطي (${pointsUsed} نقطة)` : `Points (${pointsUsed} pts)`}</span>
                <span className="tabular-nums font-semibold">
                  -{pointsDiscount} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                </span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>{lang === 'ar' ? 'التوصيل السريع' : 'Express Delivery'}</span>
              <span className="tabular-nums font-semibold">
                {deliveryFee === 0
                  ? lang === 'ar'
                    ? 'مجاني'
                    : 'Free'
                  : `${deliveryFee} ${lang === 'ar' ? 'ج.م.' : 'EGP'}`}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-bold text-slate-900">
              <span>{lang === 'ar' ? 'الإجمالي' : 'Total'}</span>
              <span className="tabular-nums">
                {finalTotal} {lang === 'ar' ? 'ج.م.' : 'EGP'}
              </span>
            </div>
            <p className="text-[11px] text-[#0B53A8] font-medium tabular-nums">
              {lang === 'ar'
                ? `ستكسب +${pointsEarned} نقطة جديدة في رصيد نقاطي بعد هذا الطلب`
                : `You will earn +${pointsEarned} new loyalty points on this order`}
            </p>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full min-h-[48px] rounded-xl bg-[#0B53A8] hover:bg-[#073D80] text-white text-sm font-bold shadow-md shadow-[#0B53A8]/15 active:scale-[0.99] transition-all cursor-pointer"
          >
            {lang === 'ar'
              ? `تأكيد الطلب · ${finalTotal} ج.م.`
              : `Confirm Order · ${finalTotal} EGP`}
          </button>
        </div>
      )}
    </BottomSheet>
  );
}

/* ==================== PRODUCT DETAIL SHEET ==================== */
interface ProductDetailSheetProps {
  product: Product | null;
  onClose: () => void;
  lang: Language;
  onAdd: (product: Product) => void;
}

export function ProductDetailSheet({ product, onClose, lang, onAdd }: ProductDetailSheetProps) {
  return (
    <BottomSheet
      open={Boolean(product)}
      onClose={onClose}
      title={product ? product.name[lang] : ''}
      subtitle={product ? `${product.brand} · ${product.subtitle[lang]}` : ''}
    >
      {product && (
        <div className="space-y-4">
          <div className="aspect-[4/3] w-full rounded-2xl bg-[#F5F7FB] overflow-hidden">
            <ProductVisual product={product} lang={lang} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900 tabular-nums">
                {product.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-slate-400 line-through tabular-nums">
                  {product.originalPrice}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-600 tabular-nums">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span className="font-bold text-slate-900">{product.rating}</span>
              <span>({product.reviewsCount})</span>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{product.description[lang]}</p>

          <div className="rounded-2xl bg-slate-50 p-4 space-y-2.5 text-xs">
            <div>
              <span className="font-bold text-slate-900">
                {lang === 'ar' ? 'المادة الفعالة: ' : 'Active Ingredient: '}
              </span>
              <span className="text-slate-600">{product.activeIngredient[lang]}</span>
            </div>
            <div>
              <span className="font-bold text-slate-900">
                {lang === 'ar' ? 'طريقة الاستخدام: ' : 'Usage & Dosage: '}
              </span>
              <span className="text-slate-600">{product.dosageInfo[lang]}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#0B53A8] font-semibold">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'ar'
                  ? `منتج أصلي معتمد · تكسب +${product.pointsEarned} نقطة`
                  : `Authentic verified stock · Earn +${product.pointsEarned} loyalty pts`}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onAdd(product);
              onClose();
            }}
            className="w-full min-h-[48px] rounded-xl bg-[#0B53A8] hover:bg-[#073D80] text-white text-sm font-bold active:scale-[0.99] transition-all cursor-pointer"
          >
            {lang === 'ar'
              ? `إضافة إلى السلة · ${product.price} ج.م.`
              : `Add to Cart · ${product.price} EGP`}
          </button>
        </div>
      )}
    </BottomSheet>
  );
}

/* ==================== PRESCRIPTION UPLOAD SHEET ==================== */
interface PrescriptionSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  onSubmitPrescription: (notes: string) => void;
}

export function PrescriptionSheet({
  open,
  onClose,
  lang,
  onSubmitPrescription,
}: PrescriptionSheetProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleSend = () => {
    onSubmitPrescription(notes);
    setSubmitted(true);
  };

  const handleResetClose = () => {
    setSubmitted(false);
    setFileName(null);
    setPreviewUrl(null);
    setNotes('');
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={handleResetClose}
      title={lang === 'ar' ? 'ارفع الروشتة الطبية' : 'Upload Prescription'}
      subtitle={
        lang === 'ar'
          ? 'مراجعة فورية من الصيدلي وتوصيل خلال 30 دقيقة'
          : 'Licensed pharmacist review & 30-min dispatch'
      }
    >
      {submitted ? (
        <div className="py-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#EBF8F4] text-[#0F766E] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {lang === 'ar' ? 'تم استلام الروشتة بنجاح' : 'Prescription Received'}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {lang === 'ar'
                ? 'يقوم الصيدلي بمراجعتها الآن، وتم إضافة +25 نقطة مكافأة لرصيدك.'
                : 'A clinical pharmacist is verifying your prescription now. +25 bonus points added.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetClose}
            className="w-full min-h-[46px] rounded-xl bg-[#0F766E] text-white text-sm font-bold cursor-pointer"
          >
            {lang === 'ar' ? 'حسناً' : 'Done'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <label className="block rounded-2xl border-2 border-dashed border-[#A7DFD0] bg-[#F2FBF8] p-6 text-center cursor-pointer hover:bg-[#E8F7F2] transition-colors">
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFile}
              className="sr-only"
            />
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Prescription preview"
                className="max-h-44 mx-auto rounded-xl object-contain"
              />
            ) : (
              <div className="space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-white text-[#0F766E] flex items-center justify-center mx-auto shadow-xs">
                  <Camera className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-slate-900">
                  {fileName
                    ? fileName
                    : lang === 'ar'
                      ? 'اضغط لتصوير أو اختيار صورة الروشتة'
                      : 'Tap to capture or upload prescription photo'}
                </p>
                <p className="text-xs text-slate-500">
                  {lang === 'ar'
                    ? 'يدعم صور JPG, PNG أو ملف PDF'
                    : 'Supports JPG, PNG, or PDF files'}
                </p>
              </div>
            )}
          </label>

          {!fileName && (
            <button
              type="button"
              onClick={() => setFileName(lang === 'ar' ? 'روشتة_متابعة_ديسمبر.jpg' : 'rx_december_visit.jpg')}
              className="w-full min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {lang === 'ar'
                  ? 'تجربة سريعة برفع نموذج روشتة'
                  : 'Quick Demo: Attach Sample Prescription'}
              </span>
            </button>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {lang === 'ar' ? 'ملاحظات للصيدلي (اختياري)' : 'Notes for Pharmacist (Optional)'}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'مثال: أرغب في صرف البدائل المتاحة أو التواصل قبل التوصيل...'
                  : 'e.g., Call me before dispatch if an alternative brand is suggested...'
              }
              className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3 text-sm focus:outline-none focus:border-[#0B53A8]"
            />
          </div>

          <button
            type="button"
            disabled={!fileName}
            onClick={handleSend}
            className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0B5D57] disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {lang === 'ar'
              ? 'إرسال للصيدلي (+25 نقطة مكافأة)'
              : 'Send to Pharmacist (+25 Bonus Pts)'}
          </button>
        </div>
      )}
    </BottomSheet>
  );
}

/* ==================== PHARMACIST CHAT SHEET ==================== */
interface PharmacistChatSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  products: Product[];
  onAddProduct: (p: Product) => void;
}

export function PharmacistChatSheet({
  open,
  onClose,
  lang,
  products,
  onAddProduct,
}: PharmacistChatSheetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'pharmacist',
      text:
        lang === 'ar'
          ? 'أهلاً محمد، معك د. سارة المنصوري من صيدلية شفاء كير. كيف يمكنني مساعدتك اليوم؟'
          : 'Hello Mohamed, Dr. Sara from ShifaCare here. How can I assist you today?',
      time: '08:25',
    },
  ]);
  const [draft, setDraft] = useState('');

  const quickPrompts =
    lang === 'ar'
      ? ['أفضل فيتامين للمناعة في الشتاء؟', 'واقي شمس مناسب للبشرة الحساسة؟', 'جرعة بنادول للصداع؟']
      : [
          'Best daily winter immunity vitamin?',
          'Lightweight SPF for sensitive skin?',
          'Safe Panadol dosage for headache?',
        ];

  const replyForQuery = (query: string): { text: string; recId?: string } => {
    const q = query.toLowerCase();
    if (q.includes('مناعة') || q.includes('فيتامين') || q.includes('immunity') || q.includes('vitamin')) {
      return {
        text:
          lang === 'ar'
            ? 'أنصحك بفيتامين سي 1000 مجم مع الزنك كبسولة يومياً بعد الإفطار لدعم المناعة وتقليل الإرهاق.'
            : 'I recommend Vitamin C 1000mg with Zinc—1 capsule daily after breakfast for reliable winter immune support.',
        recId: 'vitamin-c-1000',
      };
    }
    if (q.includes('شمس') || q.includes('بشرة') || q.includes('spf') || q.includes('skin')) {
      return {
        text:
          lang === 'ar'
            ? 'واقي شمس لاروش بوزيه SPF 50+ ممتاز للبشرة الحساسة بتركيبة خفيفة غير دهنية ولا يترك أثراً أبيض.'
            : 'Derma-Sol / La Roche-Posay SPF 50+ fluid is ideal for sensitive skin—fragrance-free with zero white cast.',
        recId: 'laroche-sunscreen',
      };
    }
    return {
      text:
        lang === 'ar'
          ? 'للصداع الخفيف أو المتوسط يمكنك تناول قرص إلى قرصين من بنادول أدفانس كل 6 ساعات بحد أقصى 8 أقراص يومياً مع شرب كمية كافية من الماء.'
          : 'For mild to moderate headache, 1–2 caplets of Panadol Advance every 6 hours (max 8/day) with water is safe and gentle on the stomach.',
      recId: 'panadol-advance',
    };
  };

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, sender: 'user', text: clean, time: now };
    const reply = replyForQuery(clean);
    const botMsg: ChatMessage = {
      id: `p-${Date.now() + 1}`,
      sender: 'pharmacist',
      text: reply.text,
      time: now,
      recommendedProductId: reply.recId,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setDraft('');
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={lang === 'ar' ? 'استشر صيدلي 24/7' : 'Ask a Clinical Pharmacist'}
      subtitle={lang === 'ar' ? 'د. سارة المنصوري · استجابة فورية' : 'Dr. Sara El-Mansoury · Instant Reply'}
    >
      <div className="space-y-4">
        <div className="space-y-3 max-h-[42vh] overflow-y-auto pe-1">
          {messages.map((msg) => {
            const recProduct = msg.recommendedProductId
              ? products.find((p) => p.id === msg.recommendedProductId)
              : null;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#0B53A8] text-white'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
                {recProduct && (
                  <div className="mt-2 w-full max-w-[85%] rounded-xl border border-slate-200 bg-white p-2.5 flex items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {recProduct.name[lang]}
                      </p>
                      <p className="text-[11px] text-[#0B53A8] font-semibold tabular-nums">
                        {recProduct.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddProduct(recProduct)}
                      className="min-h-[34px] px-3 rounded-lg bg-[#0B53A8] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      {lang === 'ar' ? 'أضف للسلة' : 'Add'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick prompts */}
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="px-3 py-1.5 rounded-xl bg-[#FDF1F3] text-[#9F1239] border border-[#F6D5DC] text-xs font-medium hover:bg-rose-100/70 transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(draft);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={lang === 'ar' ? 'اكتب سؤالك الطبي هنا...' : 'Type your clinical question...'}
            className="flex-1 min-h-[44px] px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-[#0B53A8]"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="w-11 h-11 rounded-xl bg-[#0B53A8] text-white flex items-center justify-center shrink-0 hover:bg-[#073D80] transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </BottomSheet>
  );
}

/* ==================== ORDER TRACKING SHEET ==================== */
interface OrderTrackingSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  tracking: OrderTrackingInfo;
}

export function OrderTrackingSheet({ open, onClose, lang, tracking }: OrderTrackingSheetProps) {
  const steps =
    lang === 'ar'
      ? ['تم استلام الطلب', 'مراجعة وتجهيز الصيدلي', 'المندوب في الطريق إليك', 'تم التوصيل بنجاح']
      : ['Order Confirmed', 'Pharmacist Verified & Packed', 'Courier En Route', 'Delivered'];

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={lang === 'ar' ? `تتبع طلبك ${tracking.orderNumber}` : `Track Order ${tracking.orderNumber}`}
      subtitle={tracking.branchName[lang]}
    >
      <div className="space-y-5">
        <div className="rounded-2xl bg-[#EDF8EF] border border-[#CBEAD1] p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#15803D]">
              {lang === 'ar' ? 'الوقت المتوقع للوصول' : 'Estimated Arrival'}
            </p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              {tracking.etaMinutes} {lang === 'ar' ? 'دقيقة' : 'min'}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white text-[#15803D] flex items-center justify-center shadow-xs">
            <Package className="w-6 h-6" />
          </div>
        </div>

        {/* Vertical Timeline */}
        <ol className="space-y-4">
          {steps.map((label, idx) => {
            const done = idx <= tracking.statusStep;
            const current = idx === tracking.statusStep;
            return (
              <li key={label} className="flex items-start gap-3">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    done ? 'bg-[#15803D] text-white' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {done ? <Check className="w-4 h-4" /> : idx + 1}
                </span>
                <div className="pt-0.5">
                  <p className={`text-sm font-bold ${done ? 'text-slate-900' : 'text-slate-400'}`}>
                    {label}
                  </p>
                  {current && (
                    <p className="text-xs text-[#15803D] mt-0.5">
                      {lang === 'ar' ? 'المرحلة الحالية الآن' : 'In progress right now'}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="rounded-2xl bg-slate-50 p-4 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs text-slate-500">{lang === 'ar' ? 'مندوب التوصيل' : 'Courier'}</p>
            <p className="text-sm font-bold text-slate-900">{tracking.courierName[lang]}</p>
            <p className="text-xs text-slate-500 inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {tracking.itemsSummary[lang]}
            </p>
          </div>
          <a
            href="#call-courier"
            onClick={(e) => {
              e.preventDefault();
            }}
            className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-[#0B53A8] flex items-center justify-center shrink-0 hover:bg-[#EEF5FC] transition-colors"
            aria-label={lang === 'ar' ? 'اتصال بالمندوب' : 'Call courier'}
          >
            <Phone className="w-4 h-4" />
          </a>
        </div>
      </div>
    </BottomSheet>
  );
}

/* ==================== MEDICATION REMINDERS SHEET ==================== */
interface RemindersSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  reminders: MedicationReminder[];
  onToggle: (id: string) => void;
  onAddReminder: (name: string, time: string, dosage: string) => void;
}

export function RemindersSheet({
  open,
  onClose,
  lang,
  reminders,
  onToggle,
  onAddReminder,
}: RemindersSheetProps) {
  const [name, setName] = useState('');
  const [time, setTime] = useState('09:00 م');
  const [dosage, setDosage] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddReminder(
      name.trim(),
      time.trim() || '09:00 م',
      dosage.trim() || (lang === 'ar' ? 'قرص واحد' : '1 tablet')
    );
    setName('');
    setDosage('');
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={lang === 'ar' ? 'منبه الأدوية اليومي' : 'Daily Medication Reminders'}
      subtitle={
        lang === 'ar'
          ? 'انتظامك على الجرعات يمنحك نقاط مكافأة أسبوعية'
          : 'Stay on schedule and earn weekly loyalty streak points'
      }
    >
      <div className="space-y-5">
        <ul className="space-y-2.5">
          {reminders.map((rem) => (
            <li
              key={rem.id}
              className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-colors ${
                rem.taken ? 'bg-[#F3EFFD] border-[#DDD2FA]' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-[#6D28D9] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-bold truncate ${rem.taken ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                    {rem.medicineName[lang]}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {rem.time[lang]} · {rem.dosage[lang]}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggle(rem.id)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  rem.taken
                    ? 'bg-[#6D28D9] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {rem.taken ? (lang === 'ar' ? 'تمت' : 'Taken') : lang === 'ar' ? 'تأكيد' : 'Mark'}
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={handleAdd} className="rounded-2xl bg-slate-50 p-4 space-y-3">
          <p className="text-xs font-bold text-slate-900">
            {lang === 'ar' ? 'إضافة تذكير دواء جديد' : 'Add New Reminder'}
          </p>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === 'ar' ? 'اسم الدواء (مثال: فيتامين د 5000)' : 'Medicine name (e.g. Vitamin D3)'}
            className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#0B53A8]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder={lang === 'ar' ? 'الوقت (09:00 م)' : 'Time (09:00 PM)'}
              className="min-h-[42px] px-3.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#0B53A8]"
            />
            <input
              type="text"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              placeholder={lang === 'ar' ? 'الجرعة (قرص واحد)' : 'Dosage (1 capsule)'}
              className="min-h-[42px] px-3.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#0B53A8]"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            {lang === 'ar' ? 'حفظ التذكير' : 'Save Reminder'}
          </button>
        </form>
      </div>
    </BottomSheet>
  );
}

/* ==================== ARTICLE READER SHEET ==================== */
interface ArticleReaderSheetProps {
  article: Article | null;
  onClose: () => void;
  lang: Language;
  products: Product[];
  onAddProduct: (p: Product) => void;
}

export function ArticleReaderSheet({
  article,
  onClose,
  lang,
  products,
  onAddProduct,
}: ArticleReaderSheetProps) {
  const related = article
    ? products.filter((p) => article.relatedProductIds.includes(p.id))
    : [];

  return (
    <BottomSheet
      open={Boolean(article)}
      onClose={onClose}
      title={article ? article.category[lang] : ''}
      subtitle={article ? `${article.date[lang]} · ${article.readTime[lang]}` : ''}
    >
      {article && (
        <div className="space-y-4">
          {article.image && (
            <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-100">
              <img
                src={article.image}
                alt={article.title[lang]}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
              {article.title[lang]}
            </h3>
            <p className="mt-1 text-xs font-medium text-slate-500">{article.author[lang]}</p>
          </div>

          <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
            {article.content.map((para, idx) => (
              <p key={idx}>{para[lang]}</p>
            ))}
          </div>

          {related.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <p className="text-xs font-bold text-slate-900">
                {lang === 'ar' ? 'منتجات موصى بها في المقال' : 'Recommended in this article'}
              </p>
              {related.map((prod) => (
                <div
                  key={prod.id}
                  className="rounded-2xl border border-slate-200 p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{prod.name[lang]}</p>
                    <p className="text-xs text-[#0B53A8] font-semibold tabular-nums">
                      {prod.price} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddProduct(prod)}
                    className="min-h-[38px] px-3.5 rounded-xl bg-[#0B53A8] text-white text-xs font-semibold hover:bg-[#073D80] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {lang === 'ar' ? 'أضف للسلة' : 'Add to Cart'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </BottomSheet>
  );
}

/* ==================== HOW POINTS WORK SHEET ("إزاي بتتحسب؟") ==================== */
interface HowPointsSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
}

export function HowPointsWorkSheet({ open, onClose, lang }: HowPointsSheetProps) {
  const rules =
    lang === 'ar'
      ? [
          {
            title: '10 ج.م. مشتريات = 1 نقطة',
            desc: 'تكسب نقطة تلقائياً مقابل كل 10 جنيهات تنفقها على الأدوية أو مستحضرات العناية.',
          },
          {
            title: '100 نقطة = 10 ج.م. خصم فوري',
            desc: 'تقدر تستخدم نقاطك مباشرة داخل سلة التطبيق أو تقول للفرع وانت بتدفع.',
          },
          {
            title: 'مكافآت إضافية للالتزام',
            desc: 'احصل على +25 نقطة عند رفع الروشتة الرقمية و+20 نقطة أسبوعياً مع منبه الأدوية.',
          },
        ]
      : [
          {
            title: '10 EGP Spent = 1 Point',
            desc: 'Earn 1 loyalty point automatically for every 10 EGP spent online or in-branch.',
          },
          {
            title: '100 Points = 10 EGP Instant Discount',
            desc: 'Redeem points directly in your cart checkout or mention your number at the counter.',
          },
          {
            title: 'Health Habit Bonuses',
            desc: 'Earn +25 points for digital prescription uploads and +20 points for weekly reminder streaks.',
          },
        ];

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={lang === 'ar' ? 'إزاي نقاطي بتتحسب؟' : 'How Are Points Calculated?'}
      subtitle={lang === 'ar' ? 'نظام واضح ومباشر بدون شروط معقدة' : 'Simple, transparent rewards'}
    >
      <div className="space-y-3">
        {rules.map((r, i) => (
          <div key={r.title} className="rounded-2xl bg-slate-50 p-4 flex items-start gap-3">
            <span className="w-8 h-8 rounded-xl bg-[#0B53A8] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
              0{i + 1}
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900">{r.title}</p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">{r.desc}</p>
            </div>
          </div>
        ))}

        <div className="rounded-2xl bg-[#EEF5FC] p-4 flex items-center gap-3 text-xs text-[#0B53A8] font-medium">
          <FileText className="w-5 h-5 shrink-0" />
          <span>
            {lang === 'ar'
              ? 'صلاحية النقاط ممتدة لمدة 12 شهراً من تاريخ آخر عملية شراء.'
              : 'Points remain active for 12 months from your most recent pharmacy purchase.'}
          </span>
        </div>
      </div>
    </BottomSheet>
  );
}
