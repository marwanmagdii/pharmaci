import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, Gift, Sparkles, Star } from 'lucide-react';
import type { Language, LoyaltyReward, LoyaltyTransaction } from '../types/pharmacy';
import { LoyaltyBentoCard } from './BentoMotionWidgets';

interface LoyaltyViewProps {
  points: number;
  lang: Language;
  rewards: LoyaltyReward[];
  history: LoyaltyTransaction[];
  redeemedIds: string[];
  onRedeemReward: (reward: LoyaltyReward) => void;
  onHowItWorks: () => void;
}

export function LoyaltyView({
  points,
  lang,
  rewards,
  history,
  redeemedIds,
  onRedeemReward,
  onHowItWorks,
}: LoyaltyViewProps) {
  const [calcSpend, setCalcSpend] = useState(500);
  const earnedPreview = Math.round(calcSpend / 10);
  const discountPreview = Math.floor(earnedPreview / 10);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          {lang === 'ar' ? 'برنامج الولاء · نقاطي' : 'Loyalty Program · My Points'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          {lang === 'ar'
            ? 'اكسب نقاط مع كل طلب واستبدلها بخصم فوري على فاتورتك القادمة'
            : 'Earn points on every pharmacy order and redeem instantly at checkout'}
        </p>
      </div>

      {/* Top Stack: Loyalty Card + Interactive Points Calculator */}
      <div className="space-y-4">
        <LoyaltyBentoCard
          points={points}
          lang={lang}
          onHowItWorks={onHowItWorks}
          onOpenLoyalty={onHowItWorks}
        />

        {/* Interactive Points Calculator Bento */}
        <div className="rounded-3xl bg-white border border-slate-200/80 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {lang === 'ar' ? 'حاسبة نقاطك' : 'Points Calculator'}
              </h2>
              <span className="text-xs font-semibold text-[#0B53A8] tabular-nums">
                {lang === 'ar' ? '10 ج.م. = 1 نقطة' : '10 EGP = 1 pt'}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {lang === 'ar'
                ? 'اسحب الشريط لحساب النقاط والخصم المتوقع لفاتورتك'
                : 'Slide to estimate points earned and discount value'}
            </p>

            <div className="mt-5">
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-xs font-medium text-slate-600">
                  {lang === 'ar' ? 'قيمة مشترياتك' : 'Invoice Amount'}
                </span>
                <span className="text-lg font-bold text-slate-900 tabular-nums">
                  {calcSpend} {lang === 'ar' ? 'ج.م.' : 'EGP'}
                </span>
              </div>
              <input
                type="range"
                min={100}
                max={3000}
                step={50}
                value={calcSpend}
                onChange={(e) => setCalcSpend(Number(e.target.value))}
                aria-label={lang === 'ar' ? 'قيمة المشتريات' : 'Purchase amount'}
                className="w-full accent-[#0B53A8] h-2 bg-slate-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
            <div className="rounded-2xl bg-[#F4F8FD] p-3.5">
              <p className="text-[11px] text-slate-500">
                {lang === 'ar' ? 'ستحصل على' : 'You Earn'}
              </p>
              <p className="mt-1 text-xl font-bold text-[#0B53A8] tabular-nums">
                +{earnedPreview} {lang === 'ar' ? 'نقطة' : 'pts'}
              </p>
            </div>
            <div className="rounded-2xl bg-[#EDF8EF] p-3.5">
              <p className="text-[11px] text-slate-500">
                {lang === 'ar' ? 'قيمة الخصم' : 'Cashback Value'}
              </p>
              <p className="mt-1 text-xl font-bold text-[#15803D] tabular-nums">
                {discountPreview} {lang === 'ar' ? 'ج.م.' : 'EGP'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Rewards Catalog */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {lang === 'ar' ? 'استبدل نقاطك بمكافآت فورية' : 'Redeem Instant Rewards'}
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {lang === 'ar' ? `رصيدك: ${points} نقطة` : `Balance: ${points} pts`}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {rewards.map((reward) => {
            const canAfford = points >= reward.pointsCost;
            const isRedeemed = redeemedIds.includes(reward.id);

            return (
              <motion.div
                key={reward.id}
                whileHover={{ y: -2 }}
                className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF5FC] text-[#0B53A8] flex items-center justify-center shrink-0">
                      <Gift className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-[#0B53A8] tabular-nums">
                      {reward.pointsCost} {lang === 'ar' ? 'نقطة' : 'pts'}
                    </span>
                  </div>

                  <h3 className="mt-3.5 text-sm sm:text-base font-bold text-slate-900">
                    {reward.title[lang]}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                    {reward.description[lang]}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!canAfford || isRedeemed}
                  onClick={() => onRedeemReward(reward)}
                  className={`mt-4 w-full min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:cursor-not-allowed ${
                    isRedeemed
                      ? 'bg-[#EDF8EF] text-[#15803D]'
                      : canAfford
                        ? 'bg-[#0B53A8] text-white hover:bg-[#073D80] active:scale-[0.98]'
                        : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {isRedeemed ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{lang === 'ar' ? `تم التفعيل (${reward.code})` : `Active (${reward.code})`}</span>
                    </>
                  ) : canAfford ? (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'استبدال الآن' : 'Redeem Now'}</span>
                    </>
                  ) : (
                    <span>
                      {lang === 'ar'
                        ? `ينقصك ${reward.pointsCost - points} نقطة`
                        : `Need ${reward.pointsCost - points} more pts`}
                    </span>
                  )}
                </button>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Points Ledger History */}
      <section className="rounded-3xl bg-white border border-slate-200/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            {lang === 'ar' ? 'سجل النقاط' : 'Points Activity'}
          </h2>
          <span className="text-xs text-slate-500">
            {lang === 'ar' ? 'آخر العمليات' : 'Recent transactions'}
          </span>
        </div>

        <ul className="divide-y divide-slate-100">
          {history.map((tx) => (
            <li key={tx.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    tx.points >= 0
                      ? 'bg-[#EDF8EF] text-[#15803D]'
                      : 'bg-[#FEF2F2] text-[#DC2626]'
                  }`}
                >
                  {tx.points >= 0 ? (
                    <Star className="w-4 h-4" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{tx.title[lang]}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{tx.date[lang]}</p>
                </div>
              </div>
              <span
                className={`text-sm font-bold tabular-nums whitespace-nowrap shrink-0 ${
                  tx.points >= 0 ? 'text-[#15803D]' : 'text-[#DC2626]'
                }`}
              >
                {tx.points >= 0 ? `+${tx.points}` : tx.points}{' '}
                {lang === 'ar' ? 'نقطة' : 'pts'}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
