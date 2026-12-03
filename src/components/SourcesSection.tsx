import React from 'react';
import { BookOpen, ChevronRight, ExternalLink, Info, ShieldCheck } from 'lucide-react';
import { SourceItem } from '../types/encyclopedia';
import { t } from '../lib/i18n';

export const Breadcrumbs: React.FC<{
  items: Array<{ label: string; onClick?: () => void }>;
}> = ({ items }) => (
  <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400 mb-5">
    {items.map((item, idx) => (
      <React.Fragment key={idx}>
        {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />}
        {item.onClick ? (
          <button
            type="button"
            onClick={item.onClick}
            className="hover:text-[#14532D] dark:hover:text-[#D4AF6A] transition-colors cursor-pointer"
          >
            {item.label}
          </button>
        ) : (
          <span className="text-stone-800 dark:text-stone-200 font-medium">{item.label}</span>
        )}
      </React.Fragment>
    ))}
  </nav>
);

export const TranslationUnavailableBanner: React.FC<{ lang: string; visible: boolean }> = ({ lang, visible }) => {
  if (!visible || lang === 'bn') return null;
  return (
    <div className="mb-6 px-4 py-3 rounded-lg border border-amber-300/70 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
      <Info className="w-4 h-4 shrink-0 mt-0.5" />
      <span>{t(lang, 'translationUnavailableNotice')}</span>
    </div>
  );
};

export const SourcesSection: React.FC<{
  sources: SourceItem[];
  lang: string;
  onContribute?: () => void;
}> = ({ sources, lang, onContribute }) => {
  return (
    <section className="mt-14 pt-8 border-t border-stone-200 dark:border-stone-800">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#14532D] dark:text-[#C59B48]" />
          {t(lang, 'sourcesHeading')}
        </h2>
        {onContribute && (
          <button
            type="button"
            onClick={onContribute}
            className="text-xs font-medium text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
          >
            {lang === 'bn' ? 'তথ্য সংশোধন বা নতুন সূত্র প্রস্তাব করুন →' : 'Suggest a correction or primary source →'}
          </button>
        )}
      </div>

      {sources.length === 0 ? (
        <p className="text-sm text-stone-500 dark:text-stone-400">
          {lang === 'bn'
            ? 'বাংলাপিডিয়া, বাংলাদেশ পরিসংখ্যান ব্যুরো (BBS) ও প্রত্নতত্ত্ব অধিদপ্তরের প্রামাণ্য নথি অনুসরণে সংকলিত।'
            : 'Compiled in accordance with Banglapedia, Bangladesh Bureau of Statistics (BBS), and Department of Archaeology records.'}
        </p>
      ) : (
        <ol className="space-y-3 list-decimal list-inside text-sm text-stone-700 dark:text-stone-300">
          {sources.map((src) => (
            <li key={src.id} className="leading-relaxed">
              <span className="font-medium text-stone-900 dark:text-stone-100">{src.title}</span>
              {' — '}
              <span>{src.authorOrInstitution}</span>
              {src.publicationYear ? `, ${src.publicationYear}` : ''}
              {src.pageOrDocRef ? ` (${src.pageOrDocRef})` : ''}
              {src.citationNote ? ` · ${src.citationNote}` : ''}
              {' · '}
              <span className="text-xs text-[#14532D] dark:text-[#D4AF6A] inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                {src.verificationStatus === 'verified' ? t(lang, 'verifiedSource') : src.verificationStatus}
              </span>
              {src.sourceUrl && (
                <a
                  href={src.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ms-2 inline-flex items-center gap-0.5 text-xs text-stone-500 hover:text-[#14532D] underline"
                >
                  Link <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};
