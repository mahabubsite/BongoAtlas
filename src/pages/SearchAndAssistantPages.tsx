import React, { useEffect, useState } from 'react';
import { BookOpen, Bookmark, CheckCircle2, Info, Search, Send, Shield, Sparkles, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs } from '../components/SourcesSection';
import { t } from '../lib/i18n';
import { prefetchJson } from '../lib/apiCache';

// 1. GLOBAL SEARCH PAGE
export const SearchPage: React.FC = () => {
  const { lang, navigate, routePath, setPageSeo } = useApp();
  const initialQ = new URLSearchParams(window.location.search).get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const [category, setCategory] = useState('all');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('bhhe_search_history') || '[]');
    } catch {
      return [];
    }
  });

  const runSearch = async (q: string, cat = category) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}&category=${encodeURIComponent(cat)}`);
      const data = await res.json();
      setResults(data.results || []);

      const nextHistory = [q.trim(), ...recentSearches.filter((x) => x !== q.trim())].slice(0, 6);
      setRecentSearches(nextHistory);
      try {
        localStorage.setItem('bhhe_search_history', JSON.stringify(nextHistory));
      } catch {
        // ignore
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qFromUrl = new URLSearchParams(window.location.search).get('q') || '';
    setPageSeo(qFromUrl ? `${qFromUrl} — অনুসন্ধান` : 'অনুসন্ধান — বাংলার ইতিহাস');
    if (qFromUrl) {
      setQuery(qFromUrl);
      runSearch(qFromUrl);
    }
  }, [routePath]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query, category);
  };

  const examples = [
    'বাংলাদেশের প্রাচীন রাজধানী কোথায় ছিল?',
    'কুমিল্লা জেলার ইতিহাস',
    'মুরাদনগর নামকরণের ইতিহাস',
    'ঢাকার পুরাতন নাম কী?',
    'সোনারগাঁওয়ের ইতিহাস',
    'ষাটগম্বুজ মসজিদ',
    'History of Chattogram',
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'বিশ্বকোষ অনুসন্ধান' : 'Encyclopedia Search' },
        ]}
      />
      <h1 className="text-3xl font-bold mb-4">{lang === 'bn' ? 'বাংলাদেশের ইতিহাস ও স্থান অনুসন্ধান' : 'Global Heritage Search'}</h1>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 mb-5">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-stone-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'searchPlaceholder')}
            className="w-full ps-11 pe-4 py-3 text-sm bg-white dark:bg-[#171F1C] border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 bg-[#14532D] text-white text-sm font-semibold rounded-xl hover:bg-[#0F3F22] cursor-pointer"
        >
          {t(lang, 'searchBtn')}
        </button>
      </form>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 mb-6">
        {[
          { id: 'all', bn: 'সকল ফলাফল', en: 'All' },
          { id: 'division', bn: 'বিভাগ', en: 'Divisions' },
          { id: 'district', bn: 'জেলা', en: 'Districts' },
          { id: 'local_unit', bn: 'উপজেলা/গ্রাম', en: 'Upazilas/Villages' },
          { id: 'place', bn: 'ঐতিহাসিক স্থান', en: 'Places' },
          { id: 'event', bn: 'ঘটনাবলি', en: 'Events' },
          { id: 'personality', bn: 'ব্যক্তিত্ব', en: 'Personalities' },
          { id: 'article', bn: 'প্রবন্ধ', en: 'Articles' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => {
              setCategory(f.id);
              if (query.trim()) runSearch(query, f.id);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
              category === f.id ? 'bg-[#14532D] text-white' : 'bg-stone-200/70 dark:bg-stone-800'
            }`}
          >
            {lang === 'bn' ? f.bn : f.en}
          </button>
        ))}
      </div>

      {/* Popular & Recent Suggestions */}
      {!query && (
        <div className="space-y-6 py-4">
          <div>
            <h2 className="text-xs uppercase tracking-widest text-stone-500 font-semibold mb-3">
              {lang === 'bn' ? 'নমুনা ও জনপ্রিয় অনুসন্ধান' : 'Popular Historical Queries'}
            </h2>
            <div className="flex flex-wrap gap-2">
              {examples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => {
                    setQuery(ex);
                    runSearch(ex);
                  }}
                  className="px-3.5 py-2 text-xs bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-800 rounded-lg hover:border-[#14532D] cursor-pointer"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
          {recentSearches.length > 0 && (
            <div>
              <h2 className="text-xs uppercase tracking-widest text-stone-500 font-semibold mb-2">
                {lang === 'bn' ? 'সাম্প্রতিক অনুসন্ধান' : 'Recent Searches'}
              </h2>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setQuery(r);
                      runSearch(r);
                    }}
                    className="text-xs text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Results List */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-stone-200 dark:bg-stone-800 rounded-xl" />
          ))}
        </div>
      ) : query && results.length === 0 ? (
        <div className="p-8 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] text-center space-y-3">
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {lang === 'bn'
              ? `"${query}"-এর সাথে সরাসরি মিলে এমন রেকর্ড পাওয়া যায়নি। আপনি আমাদের এআই ইতিহাস সহায়ককে প্রশ্ন করতে পারেন।`
              : `No direct encyclopedia entries matched "${query}". Try asking the AI History Assistant.`}
          </p>
          <button
            type="button"
            onClick={() => navigate(`/assistant?q=${encodeURIComponent(query)}`)}
            className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {lang === 'bn' ? 'এআই ইতিহাস সহায়কে জিজ্ঞেস করুন' : 'Ask AI History Assistant'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {results.length > 0 && (
            <div className="flex items-center justify-between text-xs text-stone-500 pb-2">
              <span>
                {results.length} {lang === 'bn' ? 'টি প্রামাণ্য ফলাফল পাওয়া গেছে' : 'verified records found'}
              </span>
              <button
                type="button"
                onClick={() => navigate(`/assistant?q=${encodeURIComponent(query)}`)}
                className="text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {lang === 'bn' ? 'এআই ব্যাখ্যা ও সারসংক্ষেপ পান' : 'Get AI Summary'}
              </button>
            </div>
          )}
          {results.map((item) => (
            <article
              key={`${item.type}-${item.id}`}
              onClick={() => navigate(item.route)}
              onMouseEnter={() => {
                if (item.type === 'place') prefetchJson(`/api/places/${item.slug}`);
                else if (item.type === 'district') prefetchJson(`/api/districts/${item.slug}`);
                else if (item.type === 'division') prefetchJson(`/api/divisions/${item.slug}`);
              }}
              className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] cursor-pointer"
            >
              <div className="text-xs text-stone-500 mb-1">
                <span className="uppercase font-semibold text-[#14532D] dark:text-[#D4AF6A]">{item.type}</span>
                {item.meta ? ` · ${item.meta}` : ''}
              </div>
              <h2 className="text-lg font-bold">{lang === 'bn' ? item.titleBn : item.titleEn}</h2>
              <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 line-clamp-2">
                {lang === 'bn' ? item.summaryBn : item.summaryEn || item.summaryBn}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

// 2. AI HISTORY ASSISTANT PAGE (Database-Grounded via Gemini)
export const AiAssistantPage: React.FC = () => {
  const { lang, navigate, routePath, setPageSeo } = useApp();
  const initialQ = new URLSearchParams(window.location.search).get('q') || '';
  const [question, setQuestion] = useState(initialQ);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<{
    answer: string;
    epistemicNote: string;
    citedReferences: string[];
    suggestedFollowUps: string[];
    informationGapDetected: boolean;
    relatedRecords: Array<{ type: string; slug: string; route: string; titleBn: string; titleEn: string }>;
  } | null>(null);

  useEffect(() => {
    setPageSeo(lang === 'bn' ? 'এআই ইতিহাস সহায়ক — বাংলার ইতিহাস' : 'AI History Assistant — Bangladesh Heritage Explorer');
  }, [lang, setPageSeo]);

  const askAssistant = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/history-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q.trim(), languageCode: lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Assistant failed');
      setResponse(data);
    } catch (e: any) {
      setError(e.message || 'Unable to reach AI History Assistant.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qFromUrl = new URLSearchParams(window.location.search).get('q') || '';
    if (qFromUrl) {
      setQuestion(qFromUrl);
      askAssistant(qFromUrl);
    }
  }, [routePath]);

  const starters = [
    'বাংলাদেশের প্রাচীন রাজধানীগুলো কোথায় কোথায় ছিল?',
    'কুমিল্লা জেলার ইতিহাস ও মুরাদনগর নামকরণের উৎস কী?',
    'ষাটগম্বুজ মসজিদ কে, কখন এবং কেন নির্মাণ করেন?',
    '৩ দিনে ঢাকা, সোনারগাঁও ও লালবাগ ঐতিহ্য ভ্রমণের একটি পরিকল্পনা দিন।',
    'Plan a 5-day UNESCO heritage & nature itinerary in Bangladesh for an international traveler.',
    'What are the best winter months and cultural etiquette tips for visiting Sundarbans and Paharpur?',
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: t(lang, 'aiAssistantTitle') },
        ]}
      />

      <header className="mb-8">
        <p className="text-xs uppercase tracking-widest text-[#14532D] dark:text-[#D4AF6A] font-semibold mb-1.5 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          {lang === 'bn' ? 'যাচাইকৃত ইতিহাস ও ভ্রমণ গবেষণা সহায়ক' : 'Database-Grounded History & Travel Assistant'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">
          {lang === 'bn' ? 'এআই বাংলাদেশ ইতিহাস ও ভ্রমণ সহায়ক' : 'AI Bangladesh History & Travel Assistant'}
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
          {lang === 'bn'
            ? 'এই সহায়কটি বিশ্বকোষের যাচাইকৃত PostgreSQL তথ্যভাণ্ডার ও প্রামাণ্য সূত্র অগ্রাধিকার দিয়ে ইতিহাস ও দায়িত্বশীল ভ্রমণ পরিকল্পনায় সহায়তা করে। প্রামাণ্য তথ্য না থাকলে তা স্পষ্টভাবে জানায় এবং কখনোই কাল্পনিক টিকিট মূল্য, সময়সূচি বা ইতিহাস তৈরি করে না।'
            : 'Grounded in our verified PostgreSQL encyclopedia records for both Bangladesh history and responsible travel planning. Never fabricates dates, ticket prices, or live transport schedules.'}
        </p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          askAssistant(question);
        }}
        className="flex flex-col sm:flex-row gap-2.5 mb-6"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={
            lang === 'bn'
              ? 'ইতিহাস, জেলা, প্রত্নস্থল বা ভ্রমণ পরিকল্পনা নিয়ে বাংলা/ইংরেজিতে প্রশ্ন করুন...'
              : 'Ask about Bangladesh history, districts, heritage sites, or multi-day travel planning...'
          }
          className="flex-1 px-4 py-3 text-sm bg-white dark:bg-[#171F1C] border border-stone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14532D]"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-[#14532D] text-white text-sm font-semibold rounded-xl hover:bg-[#0F3F22] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          {loading ? (lang === 'bn' ? 'বিশ্লেষণ চলছে...' : 'Researching...') : lang === 'bn' ? 'প্রশ্ন করুন' : 'Ask'}
        </button>
      </form>

      {!response && !loading && (
        <div className="space-y-2.5 mb-8">
          <div className="text-xs text-stone-500 font-medium">{lang === 'bn' ? 'নমুনা প্রশ্ন:' : 'Sample questions:'}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {starters.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setQuestion(s);
                  askAssistant(s);
                }}
                className="text-start p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] text-xs leading-relaxed cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-sm text-red-800 dark:text-red-200 mb-6">
          {error}
        </div>
      )}

      {loading && (
        <div className="p-8 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 animate-pulse">
          <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded w-1/3" />
          <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded w-full" />
          <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded w-5/6" />
        </div>
      )}

      {response && !loading && (
        <div className="space-y-6">
          <div className="p-6 sm:p-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-5">
            <div className="text-base leading-[1.85] text-stone-800 dark:text-stone-100 whitespace-pre-line">
              {response.answer}
            </div>

            {response.epistemicNote && (
              <div className="p-3.5 rounded-lg bg-[#F7F4EE] dark:bg-[#141C19] border border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-300 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#A17A2F] shrink-0 mt-0.5" />
                <span>{response.epistemicNote}</span>
              </div>
            )}

            {response.informationGapDetected && (
              <div className="text-xs text-stone-600 dark:text-stone-400">
                {lang === 'bn'
                  ? 'এই বিষয়ে অতিরিক্ত প্রামাণ্য দলিল আপনার জানা থাকলে আমাদের আর্কাইভে জমা দিন:'
                  : 'Have primary archival sources for this topic?'}{' '}
                <button
                  type="button"
                  onClick={() => navigate('/contribute')}
                  className="text-[#14532D] dark:text-[#D4AF6A] font-semibold underline cursor-pointer"
                >
                  {t(lang, 'contributeCta')}
                </button>
              </div>
            )}

            {response.relatedRecords.length > 0 && (
              <div className="pt-4 border-t border-stone-200 dark:border-stone-800">
                <h2 className="text-xs uppercase tracking-widest text-stone-500 font-semibold mb-3">
                  {lang === 'bn' ? 'বিশ্বকোষের সম্পর্কিত প্রামাণ্য ভুক্তি' : 'Linked Encyclopedia Records'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {response.relatedRecords.map((rec) => (
                    <button
                      key={`${rec.type}-${rec.slug}`}
                      type="button"
                      onClick={() => navigate(rec.route)}
                      className="text-start p-3 rounded-lg border border-stone-200 dark:border-stone-800 hover:border-[#14532D] text-xs cursor-pointer"
                    >
                      <span className="uppercase text-[10px] text-stone-400 block">{rec.type}</span>
                      <span className="font-semibold text-[#14532D] dark:text-[#D4AF6A]">
                        {lang === 'bn' ? rec.titleBn : rec.titleEn}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {response.citedReferences.length > 0 && (
              <div className="pt-4 border-t border-stone-200 dark:border-stone-800">
                <h2 className="text-xs uppercase tracking-widest text-stone-500 font-semibold mb-2">
                  {lang === 'bn' ? 'উল্লিখিত তথ্যসূত্র' : 'Referenced Sources'}
                </h2>
                <ul className="list-disc list-inside text-xs text-stone-600 dark:text-stone-400 space-y-1">
                  {response.citedReferences.map((ref, idx) => (
                    <li key={idx}>{ref}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {response.suggestedFollowUps.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs text-stone-500 font-medium">
                {lang === 'bn' ? 'আরও জানতে পারেন:' : 'Related follow-up questions:'}
              </div>
              <div className="flex flex-wrap gap-2">
                {response.suggestedFollowUps.map((f, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setQuestion(f);
                      askAssistant(f);
                    }}
                    className="px-3.5 py-2 text-xs bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-800 rounded-lg hover:border-[#14532D] cursor-pointer"
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// 3. COMMUNITY CONTRIBUTION SUBMISSION PAGE (Moderation Queue)
export const ContributePage: React.FC = () => {
  const { lang, navigate, bootstrap, dbUser, getIdToken, setPageSeo } = useApp();
  const [form, setForm] = useState({
    submitterName: dbUser?.displayName || '',
    submitterEmail: dbUser?.email || '',
    contributionType: 'village_info',
    districtId: '',
    title: '',
    contentBn: '',
    sourceReference: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setPageSeo(lang === 'bn' ? 'ঐতিহাসিক তথ্য ও গ্রামের ইতিহাস জমা দিন' : 'Contribute Local History');
  }, [lang, setPageSeo]);

  useEffect(() => {
    if (dbUser) {
      setForm((prev) => ({
        ...prev,
        submitterName: prev.submitterName || dbUser.displayName || '',
        submitterEmail: prev.submitterEmail || dbUser.email || '',
      }));
    }
  }, [dbUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const token = await getIdToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/contributions', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...form,
          districtId: form.districtId ? Number(form.districtId) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setSuccessMsg(data.message);
      setForm((prev) => ({ ...prev, title: '', contentBn: '', sourceReference: '' }));
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to submit contribution.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: t(lang, 'contributeCta') },
        ]}
      />
      <header className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          {lang === 'bn' ? 'গ্রাম, উপজেলা ও ঐতিহাসিক তথ্য সংরক্ষণে অবদান রাখুন' : 'Submit Verified Local History or Corrections'}
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
          {lang === 'bn'
            ? 'জমাকৃত সকল তথ্য সরাসরি প্রকাশিত হয় না—গবেষক ও সম্পাদক প্যানেলের যাচাই (Moderation Queue) শেষে প্রামাণ্য সূত্রসহ বিশ্বকোষে যুক্ত করা হয়।'
            : 'All community submissions enter an editorial moderation queue and never directly overwrite verified historical entries.'}
        </p>
      </header>

      {successMsg && (
        <div className="mb-6 p-4 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-sm text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-sm text-red-800 dark:text-red-200">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">{lang === 'bn' ? 'আপনার নাম *' : 'Your Name *'}</label>
            <input
              type="text"
              required
              value={form.submitterName}
              onChange={(e) => setForm({ ...form, submitterName: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#131A17] border border-stone-300 dark:border-stone-700 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">{lang === 'bn' ? 'ইমেইল ঠিকানা *' : 'Email Address *'}</label>
            <input
              type="email"
              required
              value={form.submitterEmail}
              onChange={(e) => setForm({ ...form, submitterEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#131A17] border border-stone-300 dark:border-stone-700 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">{lang === 'bn' ? 'অবদানের ধরন' : 'Contribution Type'}</label>
            <select
              value={form.contributionType}
              onChange={(e) => setForm({ ...form, contributionType: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#131A17] border border-stone-300 dark:border-stone-700 rounded-lg"
            >
              <option value="village_info">{lang === 'bn' ? 'গ্রাম / ইউনিয়ন / উপজেলার ইতিহাস' : 'Village / Upazila History'}</option>
              <option value="correction">{lang === 'bn' ? 'ঐতিহাসিক তথ্য সংশোধন প্রস্তাব' : 'Historical Correction'}</option>
              <option value="oral_history">{lang === 'bn' ? 'মৌখিক ইতিহাস ও লোকঐতিহ্য' : 'Oral History / Tradition'}</option>
              <option value="missing_location">{lang === 'bn' ? 'অনুপস্থিত ঐতিহাসিক স্থান প্রস্তাব' : 'Missing Heritage Site'}</option>
              <option value="archival_photo">{lang === 'bn' ? 'পুরাতন আলোকচিত্র তথ্য' : 'Archival Photo Record'}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">{lang === 'bn' ? 'সংশ্লিষ্ট জেলা' : 'Related District'}</label>
            <select
              value={form.districtId}
              onChange={(e) => setForm({ ...form, districtId: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#131A17] border border-stone-300 dark:border-stone-700 rounded-lg"
            >
              <option value="">{lang === 'bn' ? 'জেলা নির্বাচন করুন (ঐচ্ছিক)' : 'Select District (Optional)'}</option>
              {(bootstrap?.districts || []).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nameBn} ({d.nameEn})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">{lang === 'bn' ? 'শিরোনাম (যেমন: আমার গ্রামের নামকরণের ইতিহাস) *' : 'Title *'}</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#131A17] border border-stone-300 dark:border-stone-700 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">{lang === 'bn' ? 'বিস্তারিত বিবরণ (বাংলা বা ইংরেজিতে) *' : 'Detailed Description *'}</label>
          <textarea
            rows={6}
            required
            minLength={15}
            value={form.contentBn}
            onChange={(e) => setForm({ ...form, contentBn: e.target.value })}
            placeholder={lang === 'bn' ? 'প্রতিষ্ঠাকাল, পূর্বনাম, ঐতিহাসিক নিদর্শন, নদ-নদী বা সংশোধনী স্পষ্টভাবে লিখুন...' : 'Provide dates, former names, landmarks, and specify whether oral tradition or archival record...'}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#131A17] border border-stone-300 dark:border-stone-700 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">
            {lang === 'bn' ? 'তথ্যসূত্র (বই, সরকারি দলিল, গেজেটিয়ার, প্রবীণ সাক্ষাৎকার)' : 'Source Reference (Book, Gazetteer, Archive)'}
          </label>
          <input
            type="text"
            value={form.sourceReference}
            onChange={(e) => setForm({ ...form, sourceReference: e.target.value })}
            placeholder={lang === 'bn' ? 'যেমন: জেলা গেজেটিয়ার, বাংলাপিডিয়া, পৃষ্ঠা নম্বর বা সরকারি নথি...' : 'e.g., District Gazetteer, Banglapedia, official archive...'}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#131A17] border border-stone-300 dark:border-stone-700 rounded-lg"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#0F3F22] disabled:opacity-50 cursor-pointer"
        >
          {submitting
            ? lang === 'bn'
              ? 'জমা দেওয়া হচ্ছে...'
              : 'Submitting...'
            : lang === 'bn'
            ? 'যাচাইকরণের জন্য জমা দিন'
            : 'Submit for Editorial Review'}
        </button>
      </form>
    </div>
  );
};

// 4. USER PROFILE & BOOKMARKS PAGE
export const UserProfilePage: React.FC = () => {
  const { lang, navigate, dbUser, bookmarks, loginWithGoogle, getIdToken, toggleBookmark, setPageSeo } = useApp();
  const [contributions, setContributions] = useState<any[]>([]);

  useEffect(() => {
    setPageSeo(lang === 'bn' ? 'আমার প্রোফাইল ও সংরক্ষিত তালিকা' : 'My Profile & Saved Bookmarks');
    if (!dbUser) return;
    getIdToken().then((token) => {
      if (!token) return;
      fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then((d) => setContributions(d.contributions || []));
    });
  }, [dbUser, getIdToken, lang, setPageSeo]);

  if (!dbUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold">{lang === 'bn' ? 'আপনার অ্যাকাউন্টে প্রবেশ করুন' : 'Sign In to Your Account'}</h1>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          {lang === 'bn'
            ? 'পছন্দের জেলা, ঐতিহাসিক স্থান ও প্রবন্ধ সংরক্ষণ করতে এবং অবদানের অবস্থা দেখতে গুগল দিয়ে লগইন করুন।'
            : 'Sign in with Google to save bookmarks, track your community contributions, and access editorial tools.'}
        </p>
        <button
          type="button"
          onClick={loginWithGoogle}
          className="px-6 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#0F3F22] cursor-pointer"
        >
          {t(lang, 'signIn')}
        </button>
      </div>
    );
  }

  const routeMap: Record<string, string> = {
    division: '/divisions/',
    district: '/districts/',
    local_unit: '/local-units/',
    place: '/places/',
    article: '/articles/',
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{dbUser.displayName || dbUser.email}</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            {dbUser.email} · {lang === 'bn' ? 'ভূমিকা:' : 'Role:'} <span className="uppercase font-semibold text-[#14532D] dark:text-[#D4AF6A]">{dbUser.role}</span>
          </p>
        </div>
        {['super_admin', 'admin', 'editor', 'researcher', 'translator', 'moderator'].includes(dbUser.role) && (
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            <Shield className="w-4 h-4" />
            {t(lang, 'adminPanel')}
          </button>
        )}
      </div>

      {/* Bookmarks */}
      <section>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-[#14532D]" />
          {lang === 'bn' ? `সংরক্ষিত স্থান ও প্রবন্ধ (${bookmarks.length})` : `Saved Locations & Articles (${bookmarks.length})`}
        </h2>
        {bookmarks.length === 0 ? (
          <p className="text-sm text-stone-500">
            {lang === 'bn' ? 'এখনো কোনো ভুক্তি সংরক্ষণ করা হয়নি।' : 'No saved bookmarks yet.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bookmarks.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => navigate(`${routeMap[b.entityType] || '/'}${b.entitySlug}`)}
                  className="text-start cursor-pointer"
                >
                  <div className="text-[11px] uppercase text-stone-400">{b.entityType}</div>
                  <div className="font-semibold text-sm hover:text-[#14532D]">
                    {lang === 'bn' ? b.entityTitleBn : b.entityTitleEn || b.entityTitleBn}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark({
                      entityType: b.entityType as any,
                      entityId: b.entityId,
                      entitySlug: b.entitySlug,
                      entityTitleBn: b.entityTitleBn,
                    })
                  }
                  aria-label="Remove bookmark"
                  className="p-2 text-stone-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Contribution History */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#A17A2F]" />
            {lang === 'bn' ? `আমার জমাকৃত তথ্য (${contributions.length})` : `My Submitted Contributions (${contributions.length})`}
          </h2>
          <button
            type="button"
            onClick={() => navigate('/contribute')}
            className="text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
          >
            + {lang === 'bn' ? 'নতুন তথ্য জমা দিন' : 'Submit New'}
          </button>
        </div>
        {contributions.length === 0 ? (
          <p className="text-sm text-stone-500">
            {lang === 'bn' ? 'আপনি এখনো কোনো ঐতিহাসিক তথ্য বা সংশোধনী জমা দেননি।' : 'You have not submitted any contributions yet.'}
          </p>
        ) : (
          <div className="space-y-3">
            {contributions.map((c) => (
              <div key={c.id} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                <div className="flex justify-between text-xs text-stone-500 mb-1">
                  <span>{c.contributionType}</span>
                  <span className="font-semibold uppercase text-[#14532D] dark:text-[#D4AF6A]">{c.status}</span>
                </div>
                <div className="font-bold text-sm">{c.title}</div>
                {c.moderatorNotes && <p className="text-xs text-stone-500 mt-1">Moderator: {c.moderatorNotes}</p>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

// 5. ABOUT & EDITORIAL STANDARDS / PRIVACY & TERMS
export const AboutPage: React.FC = () => {
  const { lang, navigate, setPageSeo } = useApp();
  useEffect(() => {
    setPageSeo(lang === 'bn' ? 'আমাদের সম্পর্কে ও সম্পাদকীয় মানদণ্ড' : 'About & Editorial Standards');
  }, [lang, setPageSeo]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 leading-relaxed">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About Us' },
        ]}
      />
      <h1 className="text-3xl sm:text-4xl font-bold">
        {lang === 'bn' ? 'আমাদের লক্ষ্য ও ঐতিহাসিক প্রামাণ্যতার মানদণ্ড' : 'Our Mission & Historical Accuracy Standards'}
      </h1>
      <p className="text-stone-700 dark:text-stone-300">
        {lang === 'bn'
          ? '‘বাংলার ইতিহাস — Bangladesh Heritage & History Explorer’ একটি প্রামাণ্য বহুভাষিক ডিজিটাল বিশ্বকোষ, যার মূল লক্ষ্য বাংলাদেশের ৮টি বিভাগ, ৬৪টি জেলা, উপজেলা, ইউনিয়ন, মৌজা, গ্রাম এবং ঐতিহাসিক স্থাপনার প্রকৃত ইতিহাস সংরক্ষণ করা।'
          : 'Bangladesh Heritage & History Explorer is a structured multilingual digital encyclopedia built to document and preserve Bangladesh’s history from the national level down to every district, upazila, and village.'}
      </p>
      <div className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 text-sm">
        <h2 className="text-lg font-bold">{lang === 'bn' ? 'সম্পাদকীয় নীতিমালা' : 'Core Editorial Principles'}</h2>
        <ul className="list-disc list-inside space-y-2 text-stone-700 dark:text-stone-300">
          <li>{lang === 'bn' ? 'বাংলাপিডিয়া, বাংলাদেশ পরিসংখ্যান ব্যুরো (BBS), প্রত্নতত্ত্ব অধিদপ্তর এবং নির্ভরযোগ্য গবেষণা গ্রন্থকে প্রধান সূত্র হিসেবে অনুসরণ।' : 'Prioritizing Banglapedia, BBS Census reports, Department of Archaeology records, and peer-reviewed historiography.'}</li>
          <li>{lang === 'bn' ? 'প্রামাণ্য ঐতিহাসিক তথ্য, গবেষণামূলক ব্যাখ্যা এবং মৌখিক লোকঐতিহ্যের মধ্যে সুস্পষ্ট পার্থক্য বজায় রাখা।' : 'Explicitly separating documented historical facts from scholarly interpretations and oral traditions.'}</li>
          <li>{lang === 'bn' ? 'কোনো গ্রাম বা অঞ্চলের প্রামাণ্য তথ্য অনুপলব্ধ হলে তা কখনো কল্পনা করে তৈরি না করা—বরং স্পষ্টভাবে উল্লেখ করা।' : 'Never fabricating missing village histories; marking pending records clearly and inviting sourced community contributions.'}</li>
          <li>{lang === 'bn' ? 'এআই-সহায়তায় তৈরি কোনো অনুবাদ বা খসড়া মানব সম্পাদকের অনুমোদন ছাড়া কখনোই প্রকাশিত হয় না।' : 'AI-assisted translations are strictly held for human editorial review and never auto-published.'}</li>
        </ul>
      </div>
    </div>
  );
};

export const LegalPage: React.FC = () => {
  const { lang, navigate, setPageSeo } = useApp();
  useEffect(() => {
    setPageSeo(lang === 'bn' ? 'গোপনীয়তা নীতি ও ব্যবহারের শর্তাবলি' : 'Privacy Policy & Terms of Use');
  }, [lang, setPageSeo]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 text-sm leading-relaxed">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'গোপনীয়তা ও শর্তাবলি' : 'Privacy & Terms' },
        ]}
      />
      <h1 className="text-3xl font-bold">{lang === 'bn' ? 'গোপনীয়তা নীতি ও ব্যবহারের শর্তাবলি' : 'Privacy Policy & Terms of Use'}</h1>
      <p className="text-stone-700 dark:text-stone-300">
        {lang === 'bn'
          ? 'আমরা ব্যবহারকারীর ব্যক্তিগত তথ্যের গোপনীয়তা সম্মান করি। লগইন কেবল বুকমার্ক সংরক্ষণ, ঐতিহাসিক অবদান জমা দেওয়া এবং অনুমোদিত সম্পাদকীয় কার্যক্রমের জন্য ব্যবহৃত হয়।'
          : 'We respect user privacy. Authentication is used solely for saving bookmarks, tracking community historical submissions, and authorized editorial access.'}
      </p>
      <p className="text-stone-700 dark:text-stone-300">
        {lang === 'bn'
          ? 'এই বিশ্বকোষের ঐতিহাসিক তথ্য শিক্ষামূলক ও গবেষণামূলক উদ্দেশ্যে প্রামাণ্য সূত্রের স্বীকৃতিসহ ব্যবহার করা যাবে।'
          : 'Historical records published here may be cited for educational and research purposes with proper attribution to the original sources.'}
      </p>
    </div>
  );
};
