import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Clock,
  FilePlus2,
  Globe,
  MapPin,
  Package,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type { Language } from '../types/pharmacy';

interface AccountViewProps {
  lang: Language;
  points: number;
  remindersCount: number;
  onToggleLang: () => void;
  onOpenPrescription: () => void;
  onOpenReminders: () => void;
  onOpenTracking: () => void;
  onOpenLoyalty: () => void;
}

export function AccountView({
  lang,
  points,
  remindersCount,
  onToggleLang,
  onOpenPrescription,
  onOpenReminders,
  onOpenTracking,
  onOpenLoyalty,
}: AccountViewProps) {
  const isRtl = lang === 'ar';
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  const rows = [
    {
      icon: Star,
      title: lang === 'ar' ? 'رصيد نقاطي والمكافآت' : 'My Loyalty Points & Vouchers',
      subtitle:
        lang === 'ar'
          ? `${points} نقطة · تساوي ${Math.floor(points / 10)} ج.م.`
          : `${points} pts · Worth ${Math.floor(points / 10)} EGP`,
      onClick: onOpenLoyalty,
    },
    {
      icon: Package,
      title: lang === 'ar' ? 'تتبع الطلبات الجارية' : 'Active Order Tracking',
      subtitle: lang === 'ar' ? 'طلب #SC-4109 قيد التوصيل' : 'Order #SC-4109 out for delivery',
      onClick: onOpenTracking,
    },
    {
      icon: FilePlus2,
      title: lang === 'ar' ? 'سجل الروشتات الطبية' : 'Saved Prescriptions',
      subtitle: lang === 'ar' ? 'ارفع روشتة جديدة أو أعد الصرف' : 'Upload a new Rx or refill',
      onClick: onOpenPrescription,
    },
    {
      icon: Clock,
      title: lang === 'ar' ? 'جدول منبه الأدوية' : 'Medication Schedule',
      subtitle:
        lang === 'ar' ? `${remindersCount} تذكيرات مفعّلة اليوم` : `${remindersCount} active daily reminders`,
      onClick: onOpenReminders,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Profile Card */}
      <div className="rounded-3xl bg-white border border-slate-200/80 p-5 flex flex-col gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0B53A8] to-[#1D4ED8] text-white flex items-center justify-center text-lg font-bold shrink-0">
            {lang === 'ar' ? 'م' : 'M'}
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-slate-900 truncate">
              {lang === 'ar' ? 'محمد أحمد' : 'Mohamed Ahmed'}
            </h1>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-[#0B53A8] shrink-0" />
              <span className="truncate">{lang === 'ar' ? 'المعادي، القاهرة · شارع 9' : 'Maadi, Cairo · Road 9'}</span>
            </p>
            <p className="text-xs text-[#0F766E] font-medium flex items-center gap-1 mt-1">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{lang === 'ar' ? 'عضو مميز · ملف صحي مؤمّن' : 'Verified Member · Protected Health Profile'}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleLang}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 transition-colors cursor-pointer w-full"
        >
          <Globe className="w-4 h-4 text-[#0B53A8]" />
          <span>{lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}</span>
        </button>
      </div>

      {/* Action List */}
      <div className="rounded-3xl bg-white border border-slate-200/80 overflow-hidden divide-y divide-slate-100">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <button
              key={row.title}
              type="button"
              onClick={row.onClick}
              className="w-full px-5 py-4 flex items-center justify-between gap-3 text-start hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#F2F6FC] text-[#0B53A8] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{row.title}</p>
                  <p className="text-xs text-slate-500 truncate mt-0.5 tabular-nums">{row.subtitle}</p>
                </div>
              </div>
              <Chevron className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Pharmacy Support Card */}
      <div className="rounded-3xl bg-[#142238] text-white p-5 sm:p-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm sm:text-base font-bold">
            {lang === 'ar' ? 'الخط الساخن لصيدلية شفاء كير' : 'ShifaCare 24/7 Pharmacy Hotline'}
          </p>
          <p className="text-xs text-slate-300 mt-1">
            {lang === 'ar'
              ? 'صيادلة معتمدون للرد على الاستفسارات والتوصيل الفوري'
              : 'Licensed pharmacists ready for consultations and urgent delivery'}
          </p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-white/12 flex items-center justify-center shrink-0">
          <Bell className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );
}
