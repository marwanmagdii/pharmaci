import { useState } from 'react';
import { ChevronLeft, ChevronRight, Newspaper } from 'lucide-react';
import { motion } from 'motion/react';
import type { Article, Language } from '../types/pharmacy';

interface BlogNewsSliderProps {
  articles: Article[];
  lang: Language;
  onSelectArticle: (article: Article) => void;
  onViewAll: () => void;
}

export function BlogNewsSlider({
  articles,
  lang,
  onSelectArticle,
  onViewAll,
}: BlogNewsSliderProps) {
  const isRtl = lang === 'ar';

  return (
    <section aria-label={lang === 'ar' ? 'المدونة الصحية والأخبار' : 'Health Blog & News'}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Newspaper className="w-5 h-5 text-[#0B53A8]" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              {lang === 'ar' ? 'المدونة الصحية والأخبار' : 'Health Blog & News'}
            </h2>
          </div>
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

      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {articles.slice(0, 4).map((article) => (
          <motion.button
            key={article.id}
            type="button"
            whileHover={{ y: -2 }}
            onClick={() => onSelectArticle(article)}
            className="w-[272px] shrink-0 rounded-2xl bg-white border border-slate-200/80 p-3 flex items-center gap-3 text-start hover:shadow-[0_10px_24px_rgba(15,23,42,0.06)] transition-all cursor-pointer"
          >
            <div className="w-20 h-20 rounded-xl bg-slate-100 overflow-hidden shrink-0">
              {article.image && (
                <img
                  src={article.image}
                  alt={article.title[lang]}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span className="font-semibold text-[#0B53A8]">{article.category[lang]}</span>
                <span aria-hidden="true">·</span>
                <span>{article.readTime[lang]}</span>
              </div>
              <h3 className="mt-1 text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                {article.title[lang]}
              </h3>
              <p className="mt-1 text-xs text-slate-500 line-clamp-1">{article.date[lang]}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}

interface BlogNewsViewProps {
  articles: Article[];
  lang: Language;
  onSelectArticle: (article: Article) => void;
}

export function BlogNewsView({ articles, lang, onSelectArticle }: BlogNewsViewProps) {
  const [filter, setFilter] = useState<'all' | 'blog' | 'news'>('all');

  const filtered = articles.filter((a) => filter === 'all' || a.type === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {lang === 'ar' ? 'المدونة الصحية والأخبار الطبية' : 'Health Blog & Medical News'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {lang === 'ar'
              ? 'مقالات موثوقة من صيادلة شفاء كير وأحدث الإرشادات الصحية'
              : 'Evidence-based clinical advice and pharmacy updates'}
          </p>
        </div>

        {/* Segmented filter tabs */}
        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl self-start"
          role="tablist"
        >
          {(
            [
              { id: 'all', label: { ar: 'الكل', en: 'All' } },
              { id: 'blog', label: { ar: 'المدونة الصحية', en: 'Health Blog' } },
              { id: 'news', label: { ar: 'أخبار طبية', en: 'Medical News' } },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label[lang]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filtered.map((article) => (
          <motion.article
            key={article.id}
            whileHover={{ y: -2 }}
            onClick={() => onSelectArticle(article)}
            className="rounded-3xl bg-white border border-slate-200/80 overflow-hidden cursor-pointer hover:shadow-[0_12px_30px_rgba(15,23,42,0.06)] transition-all flex flex-col"
          >
            <div className="aspect-[16/10] w-full bg-slate-100 overflow-hidden">
              {article.image && (
                <img
                  src={article.image}
                  alt={article.title[lang]}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              )}
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#0B53A8]">{article.category[lang]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.date[lang]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readTime[lang]}</span>
                </div>
                <h2 className="mt-2 text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {article.title[lang]}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {article.excerpt[lang]}
                </p>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-100 text-xs font-medium text-slate-500">
                {article.author[lang]}
              </p>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
