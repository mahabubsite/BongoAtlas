import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  ChevronDown,
  Compass,
  Globe,
  Home,
  LogOut,
  Map as MapIcon,
  Menu,
  Moon,
  Plane,
  Shield,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../lib/i18n';
import { prefetchJson } from '../lib/apiCache';
import { BrandLogo } from './BrandLogo';

const ADMIN_ROLES = new Set(['super_admin', 'admin', 'editor', 'researcher', 'translator', 'moderator']);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    lang,
    routePath,
    darkMode,
    toggleDarkMode,
    setLanguage,
    navigate,
    bootstrap,
    dbUser,
    loginWithGoogle,
    logout,
  } = useApp();

  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);
  const [desktopMoreOpen, setDesktopMoreOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<string | null>(null);

  const languages = bootstrap?.languages || [
    { code: 'bn', name: 'Bangla', nativeName: 'বাংলা', direction: 'ltr', isDefault: true, isActive: true },
    { code: 'en', name: 'English', nativeName: 'English', direction: 'ltr', isDefault: false, isActive: true },
  ];
  const activeLangObj = languages.find((l) => l.code === lang) || languages[0];
  const canAccessAdmin = dbUser && ADMIN_ROLES.has(dbUser.role);

  const primaryDesktopNav = [
    {
      label: lang === 'bn' ? '৬৪ জেলা' : '64 Districts',
      path: '/districts',
      prefetch: '/api/districts',
    },
    {
      label: lang === 'bn' ? 'ঐতিহাসিক স্থান' : 'Heritage Places',
      path: '/places',
      prefetch: '/api/places',
    },
    {
      label: lang === 'bn' ? 'বরেণ্য ব্যক্তিত্ব' : 'Personalities',
      path: '/personalities',
      prefetch: '/api/personalities',
    },
    {
      label: t(lang, 'navMap'),
      path: '/map',
      prefetch: '/api/map-data',
    },
    {
      label: t(lang, 'navTravel'),
      path: '/travel',
      prefetch: '/api/travel/destinations',
    },
    {
      label: t(lang, 'navQuiz'),
      path: '/quiz',
      prefetch: '/api/quiz/hub',
    },
  ];

  const moreLinks = [
    { label: t(lang, 'navDirectory'), path: '/directory', icon: BookOpen, prefetch: '/api/research-coverage' },
    { label: t(lang, 'navCulture'), path: '/culture', icon: Sparkles, prefetch: '/api/articles' },
    { label: lang === 'bn' ? '৮টি বিভাগ' : '8 Divisions', path: '/divisions', icon: Compass, prefetch: '/api/divisions' },
    { label: lang === 'bn' ? 'উপজেলা, মৌজা ও গ্রাম' : 'Upazilas, Mouzas & Villages', path: '/local-units', icon: MapIcon, prefetch: '/api/local-units' },
    { label: t(lang, 'navTimeline'), path: '/history', icon: BookOpen, prefetch: '/api/timeline' },
    { label: t(lang, 'navTripPlanner'), path: '/travel/planner', icon: Plane, prefetch: '/api/travel/destinations' },
    { label: t(lang, 'navForeignVisitors'), path: '/travel/foreign-visitors', icon: Globe, prefetch: '/api/travel/foreign-visitor-guide' },
    { label: t(lang, 'archiveTitle'), path: '/archive', icon: Award, prefetch: '/api/articles' },
    { label: t(lang, 'navResearch'), path: '/assistant', icon: Sparkles, prefetch: '' },
    { label: t(lang, 'contributeCta'), path: '/contribute', icon: Shield, prefetch: '' },
  ];

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterStatus(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail.trim(), languageCode: lang }),
      });
      const data = await res.json();
      if (res.ok) {
        setNewsletterStatus(data.message || 'Subscribed successfully.');
        setNewsletterEmail('');
      } else {
        setNewsletterStatus(data.error || 'Subscription failed.');
      }
    } catch {
      setNewsletterStatus('Network error.');
    }
  };

  const closeAllMenus = () => {
    setLangMenuOpen(false);
    setUserMenuOpen(false);
    setDesktopMoreOpen(false);
    setMoreDrawerOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] dark:bg-[#101513] text-[#1C1917] dark:text-[#F4F1EA] pb-20 lg:pb-0 overflow-x-clip">
      {/* Compact Mobile-First & 3-Zone Desktop Header */}
      <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 dark:bg-[#101513]/95 backdrop-blur border-b border-stone-200 dark:border-stone-800 print:hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
          {/* Zone 1: Official BongoAtlas Brand Logo (Light & Dark Mode) */}
          <button
            type="button"
            onClick={() => {
              closeAllMenus();
              navigate('/');
            }}
            aria-label="BongoAtlas Home"
            className="inline-flex items-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded py-1"
          >
            <BrandLogo className="h-9 sm:h-10 w-auto object-contain" />
          </button>

          {/* Zone 2: Desktop Primary Navigation (Most-Searched Up Front) + Specialized More Dropdown */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-5 text-[13.5px] font-medium text-stone-700 dark:text-stone-300">
            {primaryDesktopNav.map((item) => {
              const active =
                routePath === item.path ||
                (item.path === '/districts' && routePath.startsWith('/districts')) ||
                (item.path === '/places' && routePath.startsWith('/places')) ||
                (item.path === '/personalities' && routePath.startsWith('/personalities')) ||
                (item.path === '/map' && routePath.startsWith('/map')) ||
                (item.path === '/travel' && routePath === '/travel') ||
                (item.path === '/quiz' && routePath.startsWith('/quiz'));
              return (
                <button
                  key={item.path}
                  type="button"
                  onMouseEnter={() => item.prefetch && prefetchJson(item.prefetch)}
                  onClick={() => {
                    closeAllMenus();
                    navigate(item.path);
                  }}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                    active
                      ? 'border-[#14532D] dark:border-[#C59B48] text-[#14532D] dark:text-[#F4F1EA]'
                      : 'border-transparent hover:text-[#14532D] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            {/* Desktop More Dropdown (Specialized & Exceptional Tools) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setDesktopMoreOpen((o) => !o);
                  setLangMenuOpen(false);
                  setUserMenuOpen(false);
                }}
                className="inline-flex items-center gap-1 py-1 text-[13.5px] font-medium text-stone-700 dark:text-stone-300 hover:text-[#14532D] dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t(lang, 'navMore')}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {desktopMoreOpen && (
                <div className="absolute end-0 mt-2 w-64 bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-700 rounded-xl shadow-lg py-1.5 z-50">
                  {moreLinks.map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.path}
                        type="button"
                        onMouseEnter={() => m.prefetch && prefetchJson(m.prefetch)}
                        onClick={() => {
                          setDesktopMoreOpen(false);
                          navigate(m.path);
                        }}
                        className="w-full text-start px-3.5 py-2.5 text-sm text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-2.5 cursor-pointer"
                      >
                        <Icon className="w-4 h-4 text-[#14532D] dark:text-[#D4AF6A] shrink-0" />
                        <span className="truncate">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Language, Theme & Account Action */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setLangMenuOpen((o) => !o);
                  setUserMenuOpen(false);
                  setDesktopMoreOpen(false);
                }}
                aria-label="Select Language"
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-2 text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Globe className="w-4 h-4 text-[#14532D] dark:text-[#C59B48]" />
                <span>{activeLangObj?.nativeName || 'বাংলা'}</span>
              </button>
              {langMenuOpen && (
                <div className="absolute end-0 mt-2 w-48 bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-700 rounded-xl shadow-lg py-1.5 z-50">
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => {
                        setLanguage(l.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full text-start px-3.5 py-2 text-sm flex items-center justify-between hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer ${
                        l.code === lang
                          ? 'text-[#14532D] dark:text-[#D4AF6A] font-semibold'
                          : 'text-stone-700 dark:text-stone-200'
                      }`}
                    >
                      <span>{l.nativeName}</span>
                      <span className="text-xs text-stone-400">{l.code.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Light / Dark Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle theme"
              className="p-2 text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 rounded-lg cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Primary Auth / User Menu */}
            {dbUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen((o) => !o);
                    setLangMenuOpen(false);
                    setDesktopMoreOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium bg-[#14532D] text-white rounded-lg hover:bg-[#0F3F22] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline max-w-[90px] truncate">{dbUser.displayName || dbUser.email}</span>
                </button>
                {userMenuOpen && (
                  <div className="absolute end-0 mt-2 w-56 bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-700 rounded-xl shadow-lg py-1.5 z-50">
                    <div className="px-3.5 py-2 border-b border-stone-100 dark:border-stone-800">
                      <p className="text-xs font-semibold truncate">{dbUser.displayName}</p>
                      <p className="text-[11px] text-stone-500 truncate">{dbUser.email}</p>
                      <p className="text-[11px] text-[#14532D] dark:text-[#D4AF6A] mt-0.5 uppercase tracking-wider">
                        {dbUser.role.replace('_', ' ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/profile');
                      }}
                      className="w-full text-start px-3.5 py-2 text-sm hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-2 cursor-pointer"
                    >
                      <User className="w-4 h-4" />
                      {t(lang, 'profile')}
                    </button>
                    {canAccessAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate('/admin');
                        }}
                        className="w-full text-start px-3.5 py-2 text-sm hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-2 text-[#14532D] dark:text-[#D4AF6A] font-medium cursor-pointer"
                      >
                        <Shield className="w-4 h-4" />
                        {t(lang, 'adminPanel')}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        setUserMenuOpen(false);
                        await logout();
                      }}
                      className="w-full text-start px-3.5 py-2 text-sm text-red-700 dark:text-red-400 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      {t(lang, 'signOut')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={loginWithGoogle}
                className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold bg-[#14532D] text-white rounded-lg hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t(lang, 'signIn')}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1">{children}</main>

      {/* Editorial Footer */}
      <footer className="border-t border-stone-200 dark:border-stone-800 bg-[#F3EFE6] dark:bg-[#131A17] mt-16 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-stone-300/70 dark:border-stone-800">
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                aria-label="BongoAtlas Home"
                className="inline-flex items-center cursor-pointer"
              >
                <BrandLogo className="h-11 w-auto object-contain" />
              </button>
              <p className="text-xs font-medium text-stone-700 dark:text-stone-300">
                {lang === 'bn'
                  ? 'বাংলার প্রতিটি অঞ্চল, প্রতিটি ইতিহাস, প্রতিটি ঐতিহ্য।'
                  : 'Discover Bangladesh. Explore Every Story.'}
              </p>
              <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                {lang === 'bn'
                  ? 'বাংলাদেশের ৮টি বিভাগ, ৬৪ জেলা, উপজেলা, মৌজা, গ্রাম, ঐতিহাসিক স্থাপনা, বরেণ্য ব্যক্তিত্ব ও সংস্কৃতির জাতীয় ডিজিটাল জ্ঞানভাণ্ডার।'
                  : 'A national-level multilingual historical, geographical, cultural, and heritage knowledge database of Bangladesh.'}
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {lang === 'bn'
                  ? 'সম্পাদকীয় নীতি: প্রামাণ্য সূত্র ছাড়া কোনো ঐতিহাসিক তথ্য প্রকাশিত হয় না; অপ্রাপ্য তথ্য গবেষণাধীন (Missing Research) হিসেবে চিহ্নিত থাকে।'
                  : 'Editorial Standard: Verified sources only; undocumented village records are transparently marked as Missing Research.'}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 mb-3">
                {lang === 'bn' ? 'অন্বেষণ ও মাস্টার ডিরেক্টরি' : 'Explore & Master Directory'}
              </h3>
              <ul className="space-y-2 text-sm text-stone-600 dark:text-stone-400">
                <li>
                  <button type="button" onClick={() => navigate('/directory')} className="hover:text-[#14532D] cursor-pointer">
                    {t(lang, 'navDirectory')}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/divisions')} className="hover:text-[#14532D] cursor-pointer">
                    {lang === 'bn' ? 'সকল ৮টি বিভাগ' : 'All 8 Divisions'}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/districts')} className="hover:text-[#14532D] cursor-pointer">
                    {lang === 'bn' ? 'সকল ৬৪টি জেলা' : 'All 64 Districts'}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/culture')} className="hover:text-[#14532D] cursor-pointer">
                    {t(lang, 'navCulture')}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/map')} className="hover:text-[#14532D] cursor-pointer">
                    {lang === 'bn' ? 'ইন্টারেক্টিভ মানচিত্র' : 'Interactive Map'}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 mb-3">
                {lang === 'bn' ? 'ভ্রমণ ও ইতিহাস কুইজ' : 'Travel & Learning'}
              </h3>
              <ul className="space-y-2 text-sm text-stone-600 dark:text-stone-400">
                <li>
                  <button type="button" onClick={() => navigate('/travel')} className="hover:text-[#14532D] cursor-pointer">
                    {lang === 'bn' ? 'বাংলাদেশ ভ্রমণ গাইড' : 'Bangladesh Travel Guide'}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/travel/planner')} className="hover:text-[#14532D] cursor-pointer">
                    {lang === 'bn' ? 'ইন্টারেক্টিভ ট্রিপ প্ল্যানার' : 'Interactive Trip Planner'}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/travel/foreign-visitors')} className="hover:text-[#14532D] cursor-pointer">
                    {lang === 'bn' ? 'বিদেশি পর্যটক সহায়তা কেন্দ্র' : 'Foreign Visitor Support'}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/quiz')} className="hover:text-[#14532D] cursor-pointer">
                    {lang === 'bn' ? 'বাংলাদেশ ইতিহাস কুইজ' : 'Bangladesh History Quiz'}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/assistant')} className="hover:text-[#14532D] cursor-pointer">
                    {t(lang, 'aiAssistantTitle')}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 mb-3">
                {lang === 'bn' ? 'গবেষণা নিউজলেটার' : 'Heritage Newsletter'}
              </h3>
              <p className="text-xs text-stone-600 dark:text-stone-400 mb-3 leading-relaxed">
                {lang === 'bn'
                  ? 'নতুন ঐতিহাসিক নিবন্ধ, ভ্রমণ গাইড ও আর্কাইভাল ছবি পেতে নিবন্ধন করুন।'
                  : 'Receive curated regional histories, verified travel guides, and daily history highlights.'}
              </p>
              <form onSubmit={handleNewsletter} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={lang === 'bn' ? 'আপনার ইমেইল' : 'Your email'}
                  className="flex-1 min-w-0 px-3 py-2 text-xs bg-white dark:bg-[#1A2420] border border-stone-300 dark:border-stone-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-semibold bg-[#14532D] text-white rounded-lg hover:bg-[#0F3F22] whitespace-nowrap cursor-pointer"
                >
                  {lang === 'bn' ? 'যুক্ত হোন' : 'Subscribe'}
                </button>
              </form>
              {newsletterStatus && (
                <p className="text-xs text-[#14532D] dark:text-[#D4AF6A] mt-2">{newsletterStatus}</p>
              )}
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 dark:text-stone-400">
            <div>
              © {new Date().getFullYear()} BongoAtlas — Discover Bangladesh. Explore Every Story.
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => navigate('/about')} className="hover:text-stone-900 dark:hover:text-white cursor-pointer">
                {lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About'}
              </button>
              <button type="button" onClick={() => navigate('/contribute')} className="hover:text-stone-900 dark:hover:text-white cursor-pointer">
                {lang === 'bn' ? 'অবদান রাখুন' : 'Contribute'}
              </button>
              <button type="button" onClick={() => navigate('/legal')} className="hover:text-stone-900 dark:hover:text-white cursor-pointer">
                {lang === 'bn' ? 'নীতিমালা' : 'Legal'}
              </button>
              <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="hover:text-stone-900 dark:hover:text-white">
                XML Sitemap
              </a>
              <button type="button" onClick={() => navigate('/admin')} className="hover:text-[#14532D] dark:hover:text-[#D4AF6A] cursor-pointer">
                Admin CMS
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Sheet "More" Drawer */}
      {moreDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end" onClick={() => setMoreDrawerOpen(false)}>
          <div
            className="w-full bg-[#FAF8F4] dark:bg-[#141C19] rounded-t-2xl border-t border-stone-200 dark:border-stone-800 p-5 pb-8 max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">{lang === 'bn' ? 'সকল বিভাগ ও সেবা' : 'Explore Everything'}</h3>
              <button
                type="button"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-2 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: t(lang, 'navDirectory'), path: '/directory', icon: BookOpen },
                { label: t(lang, 'navCulture'), path: '/culture', icon: Sparkles },
                { label: t(lang, 'navTravel'), path: '/travel', icon: Plane },
                { label: t(lang, 'navTripPlanner'), path: '/travel/planner', icon: Compass },
                { label: t(lang, 'navForeignVisitors'), path: '/travel/foreign-visitors', icon: Globe },
                { label: t(lang, 'navPlaces'), path: '/places', icon: MapIcon },
                { label: t(lang, 'navTimeline'), path: '/history', icon: BookOpen },
                { label: t(lang, 'personalitiesTitle'), path: '/personalities', icon: Award },
                { label: t(lang, 'navResearch'), path: '/assistant', icon: Sparkles },
                { label: t(lang, 'contributeCta'), path: '/contribute', icon: Shield },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      setMoreDrawerOpen(false);
                      navigate(item.path);
                    }}
                    className="flex items-center gap-2.5 p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1A2420] text-start text-xs font-semibold hover:border-[#14532D]"
                  >
                    <Icon className="w-4 h-4 text-[#14532D] dark:text-[#D4AF6A] shrink-0" />
                    <span className="leading-snug">{item.label}</span>
                  </button>
                );
              })}
            </div>
            {canAccessAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMoreDrawerOpen(false);
                  navigate('/admin');
                }}
                className="mt-3 w-full py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Shield className="w-4 h-4" />
                {t(lang, 'adminPanel')}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Fixed 5-Tab Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF8F4]/95 dark:bg-[#101513]/95 backdrop-blur border-t border-stone-200 dark:border-stone-800 print:hidden"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
          {[
            { id: 'home', label: t(lang, 'navHome'), path: '/', icon: Home, match: (p: string) => p === '/' },
            {
              id: 'explore',
              label: t(lang, 'navExplore'),
              path: '/places',
              icon: Compass,
              match: (p: string) => p.startsWith('/places') || p.startsWith('/divisions') || p.startsWith('/districts'),
            },
            { id: 'map', label: t(lang, 'navMap'), path: '/map', icon: MapIcon, match: (p: string) => p.startsWith('/map') },
            { id: 'quiz', label: t(lang, 'navQuiz'), path: '/quiz', icon: Award, match: (p: string) => p.startsWith('/quiz') },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = tab.match(routePath);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMoreDrawerOpen(false);
                  navigate(tab.path);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active ? 'text-[#14532D] dark:text-[#D4AF6A]' : 'text-stone-500 dark:text-stone-400'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.7} />
                <span className="truncate max-w-[68px]">{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreDrawerOpen((o) => !o)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              moreDrawerOpen || routePath.startsWith('/travel') || routePath.startsWith('/assistant')
                ? 'text-[#14532D] dark:text-[#D4AF6A]'
                : 'text-stone-500 dark:text-stone-400'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span>{t(lang, 'navMore')}</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
