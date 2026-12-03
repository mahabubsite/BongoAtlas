import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  Database,
  Download,
  FileText,
  Globe,
  Inbox,
  Landmark,
  LayoutDashboard,
  Map as MapIcon,
  MapPin,
  MessageSquare,
  RefreshCw,
  Settings,
  Shield,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AdminMapManager } from '../components/AdminMapManager';
import { AdminResearchCoverage } from '../components/AdminResearchCoverage';
import { AdminPlaceEditor } from '../components/AdminPlaceEditor';
import { BrandLogo } from '../components/BrandLogo';
import type { PerformanceSnapshot } from '../types/encyclopedia';

type AdminTab =
  | 'overview'
  | 'research_coverage'
  | 'performance'
  | 'map'
  | 'geography'
  | 'places'
  | 'quiz'
  | 'reviews'
  | 'articles'
  | 'sources'
  | 'translations'
  | 'moderation'
  | 'ai_research'
  | 'bulk_import'
  | 'users'
  | 'settings';

const ADMIN_ROLES = new Set(['super_admin', 'admin', 'editor', 'researcher', 'translator', 'moderator']);

export const AdminDashboard: React.FC = () => {
  const { dbUser, authLoading, loginWithGoogle, getIdToken, navigate, bootstrap, refreshBootstrap, setPageSeo } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<any>(null);
  const [perfData, setPerfData] = useState<PerformanceSnapshot | null>(null);
  const [adminPlaces, setAdminPlaces] = useState<any[]>([]);
  const [quizCategories, setQuizCategories] = useState<any[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [travelReviewsList, setTravelReviewsList] = useState<any[]>([]);
  const [articlesList, setArticlesList] = useState<any[]>([]);
  const [sourcesList, setSourcesList] = useState<any[]>([]);
  const [translationsList, setTranslationsList] = useState<any[]>([]);
  const [contributionsList, setContributionsList] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quiz question form & bulk import
  const [newQuizQ, setNewQuizQ] = useState({
    categoryId: '',
    questionType: 'mcq',
    difficulty: 'easy',
    questionBn: '',
    questionEn: '',
    optA_bn: '',
    optA_en: '',
    optB_bn: '',
    optB_en: '',
    optC_bn: '',
    optC_en: '',
    optD_bn: '',
    optD_en: '',
    correctOptionId: 'a',
    explanationBn: '',
    explanationEn: '',
    sourceReference: '',
    status: 'approved',
  });
  const [quizBulkJson, setQuizBulkJson] = useState(
    JSON.stringify(
      [
        {
          categorySlug: 'archaeological-sites',
          questionType: 'mcq',
          difficulty: 'intermediate',
          questionBn: 'মহাস্থানগড় প্রাচীন বাংলার কোন নগরীর ধ্বংসাবশেষ?',
          questionEn: 'Mahasthangarh is the archaeological remains of which ancient Bengal city?',
          optionsJson: [
            { id: 'a', textBn: 'পুণ্ড্রনগর', textEn: 'Pundranagara' },
            { id: 'b', textBn: 'গৌড়', textEn: 'Gaur' },
            { id: 'c', textBn: 'বিক্রমপুর', textEn: 'Bikrampur' },
            { id: 'd', textBn: 'সুবর্ণগ্রাম', textEn: 'Suvarnagrama' },
          ],
          correctOptionId: 'a',
          explanationBn: 'বগুড়া জেলায় অবস্থিত মহাস্থানগড় খ্রিস্টপূর্ব ৩য় শতকে প্রাচীন পুণ্ড্রবর্ধন রাজ্যের রাজধানী পুণ্ড্রনগর ছিল।',
          explanationEn: 'Located in Bogura, Mahasthangarh was Pundranagara, the ancient capital of Pundravardhana dating to at least the 3rd century BCE.',
          sourceReference: 'Department of Archaeology Bangladesh; Banglapedia',
          status: 'draft',
        },
      ],
      null,
      2
    )
  );

  // Forms
  const [newUnit, setNewUnit] = useState({
    districtId: '',
    unitType: 'village',
    slug: '',
    nameBn: '',
    nameEn: '',
    previousNames: '',
    nameOriginBn: '',
    establishmentHistoryBn: '',
    foundingStoryEpistemic: 'documented_fact',
    latitude: '',
    longitude: '',
  });

  const [newArticle, setNewArticle] = useState({
    slug: '',
    contentType: 'article',
    titleBn: '',
    titleEn: '',
    excerptBn: '',
    excerptEn: '',
    bodyBn: '',
    status: 'published',
  });

  const [newSource, setNewSource] = useState({
    title: '',
    authorOrInstitution: '',
    publicationYear: '',
    publisher: '',
    sourceUrl: '',
    sourceType: 'book',
    verificationStatus: 'under_review',
  });

  const [aiTransForm, setAiTransForm] = useState({
    entityType: 'place',
    entityId: '',
    targetLanguageCode: 'ar',
  });
  const [aiTransRunning, setAiTransRunning] = useState(false);

  const [researchNotes, setResearchNotes] = useState('');
  const [researchTask, setResearchTask] = useState<'organize' | 'citation_check' | 'summarize' | 'extract_timeline'>('organize');
  const [researchOutput, setResearchOutput] = useState('');
  const [researchLoading, setResearchLoading] = useState(false);

  const [bulkJsonText, setBulkJsonText] = useState(
    JSON.stringify(
      [
        {
          districtSlug: 'cumilla',
          unitType: 'village',
          slug: 'srikail-muradnagar',
          nameBn: 'শ্রীকাইল গ্রাম',
          nameEn: 'Srikail Village',
          nameOriginBn: 'মুরাদনগর উপজেলার ঐতিহাসিক শিক্ষাকেন্দ্র শ্রীকাইল (১৯৪১ সালে প্রতিষ্ঠিত শ্রীকাইল কলেজ)।',
          latitude: 23.6812,
          longitude: 90.9612,
        },
      ],
      null,
      2
    )
  );
  const [bulkPreview, setBulkPreview] = useState<any>(null);

  const [brandingForm, setBrandingForm] = useState({
    siteNameBn: 'বাংলার ইতিহাস',
    siteNameEn: 'Bangladesh Heritage & History Explorer',
    taglineBn: 'বাংলাদেশের ৮ বিভাগ, ৬৪ জেলা, উপজেলা, গ্রাম ও ঐতিহ্যের প্রামাণ্য ডিজিটাল বিশ্বকোষ',
    contactEmail: 'archive@banglaritihas.org',
  });

  useEffect(() => {
    setPageSeo('অ্যাডমিন কন্ট্রোল প্যানেল — বাংলার ইতিহাস');
  }, [setPageSeo]);

  const authedFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const token = await getIdToken();
      if (!token) throw new Error('Not authenticated');
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      return data;
    },
    [getIdToken]
  );

  const loadAdminData = useCallback(async () => {
    if (!dbUser || !ADMIN_ROLES.has(dbUser.role)) return;
    try {
      const [ov, perf, pls, quizData, revs, arts, srcs, trans, contribs] = await Promise.all([
        authedFetch('/api/admin/overview'),
        authedFetch('/api/admin/performance'),
        authedFetch('/api/admin/places'),
        authedFetch('/api/admin/quiz/questions'),
        authedFetch('/api/admin/reviews'),
        authedFetch('/api/admin/articles'),
        authedFetch('/api/admin/sources'),
        authedFetch('/api/admin/translations'),
        authedFetch('/api/admin/contributions'),
      ]);
      setOverview(ov);
      setPerfData(perf);
      setAdminPlaces(pls);
      setQuizCategories(quizData.categories || []);
      setQuizQuestions(quizData.questions || []);
      setTravelReviewsList(revs || []);
      setArticlesList(arts);
      setSourcesList(srcs);
      setTranslationsList(trans);
      setContributionsList(contribs);
      if (dbUser.role === 'super_admin' || dbUser.role === 'admin') {
        const us = await authedFetch('/api/admin/users');
        setUsersList(us);
      }
    } catch (e: any) {
      setErrorMsg(e.message);
    }
  }, [authedFetch, dbUser]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const flash = (msg: string, isErr = false) => {
    if (isErr) {
      setErrorMsg(msg);
      setStatusMsg(null);
    } else {
      setStatusMsg(msg);
      setErrorMsg(null);
    }
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-stone-500">লোড হচ্ছে...</div>;
  }

  if (!dbUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F4] dark:bg-[#101513] px-4">
        <div className="max-w-md w-full p-8 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] text-center space-y-5">
          <Shield className="w-10 h-10 text-[#14532D] dark:text-[#D4AF6A] mx-auto" />
          <h1 className="text-2xl font-bold">অ্যাডমিন প্যানেল — প্রবেশাধিকার</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            শুধুমাত্র অনুমোদিত অ্যাডমিন, সম্পাদক, গবেষক ও অনুবাদকবৃন্দ এই কন্ট্রোল প্যানেলে প্রবেশ করতে পারবেন।
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={loginWithGoogle}
              className="w-full py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#0F3F22] cursor-pointer"
            >
              গুগল অ্যাকাউন্ট দিয়ে লগইন করুন
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full py-2 text-xs text-stone-500 hover:text-stone-900 cursor-pointer"
            >
              ← মূল ওয়েবসাইটে ফিরে যান
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!ADMIN_ROLES.has(dbUser.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F4] dark:bg-[#101513] px-4">
        <div className="max-w-md w-full p-8 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] text-center space-y-4">
          <Shield className="w-10 h-10 text-red-700 mx-auto" />
          <h1 className="text-xl font-bold">অনুমোদন সীমাবদ্ধ (Access Restricted)</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            আপনার বর্তমান ভূমিকা ({dbUser.role}) অ্যাডমিন ড্যাশবোর্ডে প্রবেশের জন্য অনুমোদিত নয়।
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-5 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            মূল ওয়েবসাইটে ফিরুন
          </button>
        </div>
      </div>
    );
  }

  const sidebarItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'ড্যাশবোর্ড ওভারভিউ', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'research_coverage', label: 'গবেষণা কভারেজ ও অডিট', icon: <Database className="w-4 h-4" /> },
    { id: 'performance', label: 'পারফরম্যান্স মনিটর', icon: <Activity className="w-4 h-4" /> },
    { id: 'map', label: 'মানচিত্র ও GIS ব্যবস্থাপনা', icon: <MapIcon className="w-4 h-4" /> },
    { id: 'geography', label: 'ভৌগোলিক ব্যবস্থাপনা', icon: <MapPin className="w-4 h-4" /> },
    { id: 'places', label: 'স্থান ও টাইমলাইন এডিটর', icon: <Landmark className="w-4 h-4" /> },
    { id: 'quiz', label: 'ইতিহাস কুইজ ম্যানেজার', icon: <Award className="w-4 h-4" /> },
    { id: 'reviews', label: 'ভ্রমণ রিভিউ মডারেশন', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'articles', label: 'প্রবন্ধ ও কনটেন্ট CMS', icon: <FileText className="w-4 h-4" /> },
    { id: 'sources', label: 'তথ্যসূত্র ও যাচাইকরণ', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'translations', label: 'অনুবাদ ও এআই রিভিউ', icon: <Globe className="w-4 h-4" /> },
    { id: 'moderation', label: 'অবদান মডারেশন সারি', icon: <Inbox className="w-4 h-4" /> },
    { id: 'ai_research', label: 'এআই গবেষণা সহায়ক', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'bulk_import', label: 'বাল্ক ডেটা ইম্পোর্ট', icon: <Upload className="w-4 h-4" /> },
    { id: 'users', label: 'ব্যবহারকারী ও RBAC', icon: <Users className="w-4 h-4" /> },
    { id: 'settings', label: 'সেটিংস ও ব্যাকআপ', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleExportBackup = async () => {
    try {
      const data = await authedFetch('/api/admin/backup/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bangladesh-heritage-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      flash('সম্পূর্ণ ডেটাবেজ ব্যাকআপ JSON ফাইল ডাউনলোড হয়েছে।');
    } catch (e: any) {
      flash(e.message, true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF8F4] dark:bg-[#101513] text-[#1C1917] dark:text-[#F4F1EA]">
      {/* Mobile Admin Top Bar */}
      <div className="lg:hidden sticky top-0 z-30 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141C19] px-4 py-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BrandLogo className="h-7 w-auto object-contain" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">CMS</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-stone-300 dark:border-stone-700 rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> সাইটে ফিরুন
          </button>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setStatusMsg(null);
                setErrorMsg(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id ? 'bg-[#14532D] text-white' : 'bg-stone-100 dark:bg-stone-800'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Left Admin Sidebar (Desktop) */}
      <aside className="hidden lg:flex w-64 shrink-0 border-e border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141C19] flex-col">
        <div className="p-5 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <BrandLogo className="h-8 w-auto object-contain" />
            <span className="text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
              CMS
            </span>
          </div>
          <div className="text-[11px] text-stone-500 mt-1.5 truncate">
            {dbUser.email} · {dbUser.role}
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setStatusMsg(null);
                setErrorMsg(null);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#14532D] text-white'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-stone-200 dark:border-stone-800">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium border border-stone-300 dark:border-stone-700 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            পাবলিক সাইটে ফিরুন
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-6xl">
        {statusMsg && (
          <div className="mb-5 p-3.5 rounded-lg border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-900 dark:text-emerald-200">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-lg border border-red-300 bg-red-50 dark:bg-red-950/40 text-xs text-red-800 dark:text-red-200">
            {errorMsg}
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <header className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">অ্যাডমিন ড্যাশবোর্ড ওভারভিউ</h1>
                <p className="text-xs text-stone-500 mt-1">রিয়েল-টাইম PostgreSQL বিশ্বকোষ পরিসংখ্যান ও সম্পাদনা কার্যক্রম</p>
              </div>
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                JSON ব্যাকআপ এক্সপোর্ট
              </button>
            </header>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'বিভাগ', value: overview?.metrics?.divisions ?? 8 },
                { label: 'মোট জেলা', value: overview?.metrics?.districts ?? 64 },
                { label: 'উপজেলা / গ্রাম', value: overview?.metrics?.localUnits ?? 0 },
                { label: 'ঐতিহাসিক স্থান', value: overview?.metrics?.places ?? 0 },
                { label: 'প্রকাশিত প্রবন্ধ', value: overview?.metrics?.publishedArticles ?? 0 },
                { label: 'যাচাইকৃত তথ্যসূত্র', value: overview?.metrics?.verifiedSources ?? 0 },
                { label: 'পেন্ডিং রিভিউ (মোট)', value: overview?.metrics?.pendingReviews ?? 0 },
                { label: 'নিবন্ধিত ব্যবহারকারী', value: overview?.metrics?.users ?? 0 },
                { label: 'কুইজ প্রশ্ন', value: overview?.metrics?.quizQuestionsTotal ?? 0 },
                { label: 'কুইজ অংশগ্রহণ', value: overview?.metrics?.quizAttemptsTotal ?? 0 },
                { label: 'ভ্রমণ রিভিউ (পেন্ডিং)', value: overview?.metrics?.pendingTravelReviews ?? 0 },
                { label: 'সংরক্ষিত ট্রিপ প্ল্যান', value: overview?.metrics?.totalItineraries ?? 0 },
              ].map((m) => (
                <div key={m.label} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                  <div className="text-xs text-stone-500">{m.label}</div>
                  <div className="text-2xl font-bold font-mono-num mt-1 text-[#14532D] dark:text-[#D4AF6A]">{m.value}</div>
                </div>
              ))}
            </div>

            <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
              <h2 className="text-sm font-bold mb-3">সাম্প্রতিক অডিট লগ (Activity Logs)</h2>
              {(overview?.recentAudits || []).length === 0 ? (
                <p className="text-xs text-stone-500">এখনো কোনো অ্যাডমিন কার্যক্রম রেকর্ড হয়নি।</p>
              ) : (
                <div className="divide-y divide-stone-100 dark:divide-stone-800 text-xs">
                  {overview.recentAudits.slice(0, 10).map((log: any) => (
                    <div key={log.id} className="py-2 flex items-center justify-between gap-4">
                      <div>
                        <span className="font-semibold font-mono-num text-[#14532D] dark:text-[#D4AF6A]">{log.action}</span>
                        {' · '}
                        <span>{log.entityType}</span>
                        {log.entityId ? ` #${log.entityId}` : ''}
                      </div>
                      <span className="text-stone-400">{log.userEmail}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 1A: RESEARCH COVERAGE & AUDIT */}
        {tab === 'research_coverage' && (
          <AdminResearchCoverage authedFetch={authedFetch} onFlash={flash} />
        )}

        {/* TAB 1B: PERFORMANCE MONITOR */}
        {tab === 'performance' && (
          <div className="space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">সিস্টেম পারফরম্যান্স মনিটর ও অডিট রিপোর্ট</h1>
                <p className="text-xs text-stone-500 mt-1">রিয়েল-টাইম API ল্যাটেন্সি, ক্যাশ হিট অনুপাত, ডেটাবেজ কোয়েরি স্পিড এবং অপ্টিমাইজেশন অডিট</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const fresh = await authedFetch('/api/admin/performance');
                    setPerfData(fresh);
                    flash('পারফরম্যান্স টেলিমেট্রি হালনাগাদ হয়েছে।');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-stone-300 dark:border-stone-700 rounded-lg cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> রিফ্রেশ
                </button>
                {(dbUser.role === 'super_admin' || dbUser.role === 'admin') && (
                  <button
                    type="button"
                    onClick={async () => {
                      await authedFetch('/api/admin/cache/clear', { method: 'POST' });
                      const fresh = await authedFetch('/api/admin/performance');
                      setPerfData(fresh);
                      flash('সার্ভার ক্যাশ সফলভাবে পরিষ্কার করা হয়েছে।');
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#14532D] text-white rounded-lg cursor-pointer"
                  >
                    ক্যাশ রিসেট করুন
                  </button>
                )}
              </div>
            </header>

            {perfData && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'গড় API রেসপন্স', value: `${perfData.avgApiMs} ms` },
                    { label: 'গড় DB কোয়েরি', value: `${perfData.avgDbMs} ms` },
                    { label: 'ক্যাশ হিট অনুপাত', value: `${perfData.cacheHitRatio}%` },
                    { label: 'মেমোরি (RSS / Heap)', value: `${perfData.memoryMb.rss} / ${perfData.memoryMb.heapUsed} MB` },
                    { label: 'মোট API রিকোয়েস্ট', value: perfData.totalRequests },
                    { label: 'ত্রুটি হার (Error Rate)', value: `${perfData.errorRatePct}%` },
                    { label: 'সক্রিয় ক্যাশ এন্ট্রি', value: perfData.cacheEntries },
                    { label: 'সার্ভার আপটাইম', value: `${Math.floor(perfData.uptimeSec / 60)}m ${perfData.uptimeSec % 60}s` },
                  ].map((k) => (
                    <div key={k.label} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                      <div className="text-xs text-stone-500">{k.label}</div>
                      <div className="text-xl font-bold font-mono-num mt-1 text-[#14532D] dark:text-[#D4AF6A]">{k.value}</div>
                    </div>
                  ))}
                </div>

                {/* Live Endpoint Latency Table */}
                <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] overflow-x-auto">
                  <h2 className="text-sm font-bold mb-3">এন্ডপয়েন্ট রেসপন্স মেট্রিক্স (Live)</h2>
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-stone-200 dark:border-stone-800 text-stone-500">
                      <tr>
                        <th className="py-2 pe-4">Endpoint</th>
                        <th className="py-2 pe-4">Requests</th>
                        <th className="py-2 pe-4">Avg (ms)</th>
                        <th className="py-2 pe-4">Last (ms)</th>
                        <th className="py-2 pe-4">Max (ms)</th>
                        <th className="py-2 pe-4">Cache Hit %</th>
                        <th className="py-2">Errors</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 dark:divide-stone-800 font-mono-num">
                      {perfData.endpoints.map((ep) => (
                        <tr key={ep.path}>
                          <td className="py-2 pe-4 font-sans font-medium">{ep.path}</td>
                          <td className="py-2 pe-4">{ep.count}</td>
                          <td className="py-2 pe-4 text-[#14532D] dark:text-[#D4AF6A] font-semibold">{ep.avgMs}</td>
                          <td className="py-2 pe-4">{ep.lastMs}</td>
                          <td className="py-2 pe-4">{ep.maxMs}</td>
                          <td className="py-2 pe-4">{ep.cacheHitPct}%</td>
                          <td className="py-2">{ep.errors}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Phase 1/2 Audit Report */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 text-xs">
                    <h2 className="text-sm font-bold">Phase 1 পারফরম্যান্স অডিট (শনাক্তকৃত প্রতিবন্ধকতা)</h2>
                    <div className="text-stone-500">
                      Region: {perfData.auditReport.appRegion} ↔ {perfData.auditReport.dbRegion}
                    </div>
                    <ul className="list-disc list-inside space-y-1.5 text-stone-700 dark:text-stone-300">
                      {perfData.auditReport.rootCausesFound.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                    <h3 className="font-bold pt-2">বাস্তবায়িত সমাধানসমূহ:</h3>
                    <ul className="list-disc list-inside space-y-1.5 text-emerald-800 dark:text-emerald-300">
                      {perfData.auditReport.fixesImplemented.map((f, idx) => (
                        <li key={idx}>{f}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 text-xs">
                    <h2 className="text-sm font-bold">অপ্টিমাইজেশন-পূর্ব বেসলাইন (Before Optimization)</h2>
                    <div className="divide-y divide-stone-100 dark:divide-stone-800 font-mono-num">
                      {Object.entries(perfData.auditReport.beforeLatenciesMs).map(([ep, stat]) => (
                        <div key={ep} className="py-2 flex items-center justify-between gap-2">
                          <span className="font-sans">{ep}</span>
                          <span className="text-stone-600 dark:text-stone-300">
                            {stat.ms} ms · {(stat.bytes / 1024).toFixed(1)} KB
                          </span>
                        </div>
                      ))}
                    </div>
                    {perfData.slowQueries.length > 0 && (
                      <div className="pt-3 border-t border-stone-200 dark:border-stone-800">
                        <h3 className="font-bold mb-2">ধীর কোয়েরি লগ (&ge;250ms, Cold Misses)</h3>
                        <div className="space-y-1">
                          {perfData.slowQueries.slice(0, 6).map((sq, i) => (
                            <div key={i} className="flex justify-between font-mono-num text-[11px] text-stone-500">
                              <span className="truncate">{sq.label}</span>
                              <span>{sq.durationMs} ms</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: GEOGRAPHY MANAGER */}
        {tab === 'geography' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-bold">ভৌগোলিক হায়ারার্কি ব্যবস্থাপনা (উপজেলা, ইউনিয়ন, মৌজা, গ্রাম)</h1>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await authedFetch('/api/admin/local-units', {
                    method: 'POST',
                    body: JSON.stringify({
                      ...newUnit,
                      districtId: Number(newUnit.districtId),
                      latitude: newUnit.latitude ? Number(newUnit.latitude) : null,
                      longitude: newUnit.longitude ? Number(newUnit.longitude) : null,
                    }),
                  });
                  flash('নতুন উপজেলা/গ্রাম সফলভাবে যুক্ত হয়েছে।');
                  setNewUnit({
                    districtId: '',
                    unitType: 'village',
                    slug: '',
                    nameBn: '',
                    nameEn: '',
                    previousNames: '',
                    nameOriginBn: '',
                    establishmentHistoryBn: '',
                    foundingStoryEpistemic: 'documented_fact',
                    latitude: '',
                    longitude: '',
                  });
                  refreshBootstrap();
                  loadAdminData();
                } catch (err: any) {
                  flash(err.message, true);
                }
              }}
              className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-4"
            >
              <h2 className="text-sm font-bold">নতুন উপজেলা / ইউনিয়ন / মৌজা / গ্রাম যুক্ত করুন</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <select
                  required
                  value={newUnit.districtId}
                  onChange={(e) => setNewUnit({ ...newUnit, districtId: e.target.value })}
                  className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
                >
                  <option value="">জেলা নির্বাচন করুন *</option>
                  {(bootstrap?.districts || []).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nameBn} ({d.nameEn})
                    </option>
                  ))}
                </select>
                <select
                  value={newUnit.unitType}
                  onChange={(e) => setNewUnit({ ...newUnit, unitType: e.target.value })}
                  className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
                >
                  <option value="upazila">উপজেলা (Upazila)</option>
                  <option value="union">ইউনিয়ন (Union)</option>
                  <option value="mouza">মৌজা (Mouza)</option>
                  <option value="village">গ্রাম (Village)</option>
                  <option value="local_area">স্থানীয় এলাকা (Local Area)</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="slug (e.g. my-village-cumilla)"
                  value={newUnit.slug}
                  onChange={(e) => setNewUnit({ ...newUnit, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                  className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
                />
                <input
                  type="text"
                  required
                  placeholder="বাংলা নাম *"
                  value={newUnit.nameBn}
                  onChange={(e) => setNewUnit({ ...newUnit, nameBn: e.target.value })}
                  className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
                />
                <input
                  type="text"
                  required
                  placeholder="English Name *"
                  value={newUnit.nameEn}
                  onChange={(e) => setNewUnit({ ...newUnit, nameEn: e.target.value })}
                  className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
                />
                <input
                  type="text"
                  placeholder="পূর্বনাম (যদি থাকে)"
                  value={newUnit.previousNames}
                  onChange={(e) => setNewUnit({ ...newUnit, previousNames: e.target.value })}
                  className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
                />
              </div>
              <textarea
                rows={3}
                placeholder="নামকরণের ইতিহাস ও প্রামাণ্য বিবরণ..."
                value={newUnit.nameOriginBn}
                onChange={(e) => setNewUnit({ ...newUnit, nameOriginBn: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
              />
              <button type="submit" className="px-5 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">
                সংরক্ষণ করুন
              </button>
            </form>

            <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
              <h2 className="text-sm font-bold mb-3">নিবন্ধিত উপজেলা, ইউনিয়ন ও গ্রাম ({bootstrap?.localUnits.length || 0})</h2>
              <div className="divide-y divide-stone-100 dark:divide-stone-800 text-xs">
                {(bootstrap?.localUnits || []).map((u) => (
                  <div key={u.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold">{u.nameBn}</span> ({u.nameEn}) · <span className="uppercase text-stone-500">{u.unitType}</span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await authedFetch(`/api/admin/local-units/${u.id}`, { method: 'DELETE' });
                          flash('অপসারণ সম্পন্ন হয়েছে।');
                          refreshBootstrap();
                        } catch (err: any) {
                          flash(err.message, true);
                        }
                      }}
                      className="text-red-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> মুছুন
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PLACES CRUD + IMAGE UPLOAD + STYLED HTML SECTIONS */}
        {tab === 'places' && (
          <AdminPlaceEditor
            adminPlaces={adminPlaces}
            districts={bootstrap?.districts || []}
            authedFetch={authedFetch}
            onSaved={() => {
              refreshBootstrap();
              loadAdminData();
            }}
            onFlash={flash}
            onNavigate={navigate}
          />
        )}

        {/* TAB 3B: HISTORY QUIZ MANAGER */}
        {tab === 'quiz' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-bold">ইতিহাস কুইজ ম্যানেজার ({quizCategories.length} বিভাগ · {quizQuestions.length} প্রশ্ন)</h1>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const optionsJson = [
                    { id: 'a', textBn: newQuizQ.optA_bn, textEn: newQuizQ.optA_en },
                    { id: 'b', textBn: newQuizQ.optB_bn, textEn: newQuizQ.optB_en },
                    ...(newQuizQ.optC_bn ? [{ id: 'c', textBn: newQuizQ.optC_bn, textEn: newQuizQ.optC_en || newQuizQ.optC_bn }] : []),
                    ...(newQuizQ.optD_bn ? [{ id: 'd', textBn: newQuizQ.optD_bn, textEn: newQuizQ.optD_en || newQuizQ.optD_bn }] : []),
                  ];
                  await authedFetch('/api/admin/quiz/questions', {
                    method: 'POST',
                    body: JSON.stringify({
                      categoryId: Number(newQuizQ.categoryId),
                      questionType: newQuizQ.questionType,
                      difficulty: newQuizQ.difficulty,
                      questionBn: newQuizQ.questionBn,
                      questionEn: newQuizQ.questionEn,
                      optionsJson,
                      correctOptionId: newQuizQ.correctOptionId,
                      explanationBn: newQuizQ.explanationBn,
                      explanationEn: newQuizQ.explanationEn,
                      sourceReference: newQuizQ.sourceReference || null,
                      status: newQuizQ.status,
                    }),
                  });
                  flash('নতুন কুইজ প্রশ্ন সফলভাবে সংরক্ষিত হয়েছে।');
                  setNewQuizQ((prev) => ({
                    ...prev,
                    questionBn: '',
                    questionEn: '',
                    optA_bn: '',
                    optA_en: '',
                    optB_bn: '',
                    optB_en: '',
                    optC_bn: '',
                    optC_en: '',
                    optD_bn: '',
                    optD_en: '',
                    explanationBn: '',
                    explanationEn: '',
                    sourceReference: '',
                  }));
                  loadAdminData();
                } catch (err: any) {
                  flash(err.message, true);
                }
              }}
              className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 text-xs"
            >
              <h2 className="text-sm font-bold">নতুন প্রামাণ্য কুইজ প্রশ্ন যুক্ত করুন</h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select required value={newQuizQ.categoryId} onChange={(e) => setNewQuizQ({ ...newQuizQ, categoryId: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]">
                  <option value="">বিভাগ নির্বাচন করুন *</option>
                  {quizCategories.map((c) => (
                    <option key={c.id} value={c.id}>{c.nameBn} ({c.nameEn})</option>
                  ))}
                </select>
                <select value={newQuizQ.questionType} onChange={(e) => setNewQuizQ({ ...newQuizQ, questionType: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]">
                  <option value="mcq">MCQ</option>
                  <option value="true_false">True / False</option>
                  <option value="image">Image Quiz</option>
                  <option value="timeline">Timeline Ordering</option>
                </select>
                <select value={newQuizQ.difficulty} onChange={(e) => setNewQuizQ({ ...newQuizQ, difficulty: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]">
                  <option value="beginner">Beginner</option>
                  <option value="easy">Easy</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="expert">Expert</option>
                </select>
                <select value={newQuizQ.correctOptionId} onChange={(e) => setNewQuizQ({ ...newQuizQ, correctOptionId: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]">
                  <option value="a">সঠিক উত্তর: A</option>
                  <option value="b">সঠিক উত্তর: B</option>
                  <option value="c">সঠিক উত্তর: C</option>
                  <option value="d">সঠিক উত্তর: D</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required placeholder="প্রশ্ন (বাংলা) *" value={newQuizQ.questionBn} onChange={(e) => setNewQuizQ({ ...newQuizQ, questionBn: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input required placeholder="Question (English) *" value={newQuizQ.questionEn} onChange={(e) => setNewQuizQ({ ...newQuizQ, questionEn: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input required placeholder="অপশন A (বাংলা) *" value={newQuizQ.optA_bn} onChange={(e) => setNewQuizQ({ ...newQuizQ, optA_bn: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input required placeholder="Option A (English) *" value={newQuizQ.optA_en} onChange={(e) => setNewQuizQ({ ...newQuizQ, optA_en: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input required placeholder="অপশন B (বাংলা) *" value={newQuizQ.optB_bn} onChange={(e) => setNewQuizQ({ ...newQuizQ, optB_bn: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input required placeholder="Option B (English) *" value={newQuizQ.optB_en} onChange={(e) => setNewQuizQ({ ...newQuizQ, optB_en: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input placeholder="অপশন C (বাংলা)" value={newQuizQ.optC_bn} onChange={(e) => setNewQuizQ({ ...newQuizQ, optC_bn: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input placeholder="Option C (English)" value={newQuizQ.optC_en} onChange={(e) => setNewQuizQ({ ...newQuizQ, optC_en: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input placeholder="অপশন D (বাংলা)" value={newQuizQ.optD_bn} onChange={(e) => setNewQuizQ({ ...newQuizQ, optD_bn: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input placeholder="Option D (English)" value={newQuizQ.optD_en} onChange={(e) => setNewQuizQ({ ...newQuizQ, optD_en: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea required rows={2} placeholder="ঐতিহাসিক ব্যাখ্যা (বাংলা) *" value={newQuizQ.explanationBn} onChange={(e) => setNewQuizQ({ ...newQuizQ, explanationBn: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <textarea required rows={2} placeholder="Historical Explanation (English) *" value={newQuizQ.explanationEn} onChange={(e) => setNewQuizQ({ ...newQuizQ, explanationEn: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input placeholder="তথ্যসূত্র (Banglapedia / Dept. of Archaeology)" value={newQuizQ.sourceReference} onChange={(e) => setNewQuizQ({ ...newQuizQ, sourceReference: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <select value={newQuizQ.status} onChange={(e) => setNewQuizQ({ ...newQuizQ, status: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]">
                  <option value="approved">Approved (প্রকাশিত)</option>
                  <option value="draft">Draft (খসড়া)</option>
                </select>
              </div>
              <button type="submit" className="px-5 py-2 bg-[#14532D] text-white font-semibold rounded-lg cursor-pointer">
                কুইজ প্রশ্ন সংরক্ষণ
              </button>
            </form>

            {/* Bulk JSON Quiz Import */}
            <div className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 text-xs">
              <h2 className="text-sm font-bold">বাল্ক কুইজ প্রশ্ন ইম্পোর্ট (JSON)</h2>
              <textarea rows={7} value={quizBulkJson} onChange={(e) => setQuizBulkJson(e.target.value)} className="w-full p-3 font-mono-num border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
              <button
                type="button"
                onClick={async () => {
                  try {
                    const items = JSON.parse(quizBulkJson);
                    const res = await authedFetch('/api/admin/quiz/questions/bulk-import', {
                      method: 'POST',
                      body: JSON.stringify({ items }),
                    });
                    flash(`বাল্ক ইম্পোর্ট সম্পন্ন: ${res.insertedCount}টি যুক্ত, ${res.errorCount}টি ত্রুটি।`);
                    loadAdminData();
                  } catch (e: any) {
                    flash(e.message || 'Invalid JSON', true);
                  }
                }}
                className="px-4 py-2 bg-[#14532D] text-white font-semibold rounded-lg cursor-pointer"
              >
                কুইজ JSON ইম্পোর্ট করুন
              </button>
            </div>

            {/* Existing Questions List */}
            <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
              <h2 className="text-sm font-bold mb-3">সংরক্ষিত কুইজ প্রশ্নসমূহ ({quizQuestions.length})</h2>
              <div className="divide-y divide-stone-100 dark:divide-stone-800 text-xs">
                {quizQuestions.map((q) => (
                  <div key={q.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="max-w-2xl">
                      <div className="text-[11px] text-stone-500 uppercase">
                        {q.category?.nameBn || `Cat #${q.categoryId}`} · {q.questionType} · {q.difficulty} · Status: {q.status}
                      </div>
                      <div className="font-semibold mt-0.5">{q.questionBn}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={q.status}
                        onChange={async (e) => {
                          await authedFetch(`/api/admin/quiz/questions/${q.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: e.target.value }),
                          });
                          flash('প্রশ্নের অবস্থা আপডেট হয়েছে।');
                          loadAdminData();
                        }}
                        className="px-2 py-1 border border-stone-300 dark:border-stone-700 rounded bg-[#FAF8F4] dark:bg-[#131A17]"
                      >
                        <option value="draft">Draft</option>
                        <option value="approved">Approved</option>
                        <option value="archived">Archived</option>
                      </select>
                      {(dbUser.role === 'super_admin' || dbUser.role === 'admin') && (
                        <button
                          type="button"
                          onClick={async () => {
                            await authedFetch(`/api/admin/quiz/questions/${q.id}`, { method: 'DELETE' });
                            flash('কুইজ প্রশ্ন অপসারণ হয়েছে।');
                            loadAdminData();
                          }}
                          className="text-red-700 hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3C: TRAVEL REVIEWS MODERATION */}
        {tab === 'reviews' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">পর্যটক ভ্রমণ রিভিউ মডারেশন ({travelReviewsList.length})</h1>
            <p className="text-xs text-stone-500">
              পাঠকদের জমাকৃত ভ্রমণ অভিজ্ঞতা অনুমোদনের আগে কখনোই পাবলিক পাতায় প্রকাশিত হয় না।
            </p>
            {travelReviewsList.length === 0 ? (
              <p className="text-xs text-stone-500">বর্তমানে কোনো ভ্রমণ রিভিউ জমা নেই।</p>
            ) : (
              <div className="space-y-3">
                {travelReviewsList.map((r) => (
                  <div key={r.id} className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#14532D] dark:text-[#D4AF6A]">{r.placeNameBn}</span>
                        <span className="inline-flex items-center gap-0.5 font-mono-num text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-amber-500" /> {r.rating}/5
                        </span>
                        <span className="uppercase font-semibold text-stone-500">· {r.status}</span>
                        {r.reportCount > 0 && <span className="text-red-700 font-semibold">· {r.reportCount} Reports</span>}
                      </div>
                      <span className="text-stone-500">{r.authorName}{r.visitDate ? ` · ${r.visitDate}` : ''}</span>
                    </div>
                    {r.title && <div className="font-bold text-sm">{r.title}</div>}
                    <p className="text-stone-700 dark:text-stone-300">{r.comment}</p>
                    {r.travelTips && <p className="text-stone-500">পরামর্শ: {r.travelTips}</p>}
                    <div className="pt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await authedFetch(`/api/admin/reviews/${r.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: 'approved', clearReports: true }),
                          });
                          flash('ভ্রমণ রিভিউ অনুমোদিত ও প্রকাশিত হয়েছে।');
                          loadAdminData();
                        }}
                        className="px-3 py-1.5 bg-[#14532D] text-white rounded cursor-pointer"
                      >
                        অনুমোদন ও প্রকাশ
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await authedFetch(`/api/admin/reviews/${r.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: 'rejected' }),
                          });
                          flash('রিভিউ প্রত্যাখ্যান করা হয়েছে।');
                          loadAdminData();
                        }}
                        className="px-3 py-1.5 bg-red-700 text-white rounded cursor-pointer"
                      >
                        প্রত্যাখ্যান
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ARTICLES CMS */}
        {tab === 'articles' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-bold">প্রবন্ধ ও কনটেন্ট CMS</h1>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await authedFetch('/api/admin/articles', {
                    method: 'POST',
                    body: JSON.stringify(newArticle),
                  });
                  flash('নতুন প্রবন্ধ সংরক্ষিত হয়েছে।');
                  setNewArticle({ slug: '', contentType: 'article', titleBn: '', titleEn: '', excerptBn: '', excerptEn: '', bodyBn: '', status: 'published' });
                  loadAdminData();
                  refreshBootstrap();
                } catch (err: any) {
                  flash(err.message, true);
                }
              }}
              className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 text-xs"
            >
              <h2 className="text-sm font-bold">নতুন ঐতিহাসিক প্রবন্ধ প্রকাশ / খসড়া করুন</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input required placeholder="slug (e.g. bengal-terracotta)" value={newArticle.slug} onChange={(e) => setNewArticle({ ...newArticle, slug: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <select value={newArticle.contentType} onChange={(e) => setNewArticle({ ...newArticle, contentType: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]">
                  <option value="article">Historical Article</option>
                  <option value="culture">Cultural Tradition</option>
                  <option value="food">Local Food Heritage</option>
                  <option value="research_paper">Research Paper</option>
                  <option value="oral_history">Oral History</option>
                </select>
                <select value={newArticle.status} onChange={(e) => setNewArticle({ ...newArticle, status: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]">
                  <option value="draft">Draft</option>
                  <option value="under_review">Under Review</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required placeholder="বাংলা শিরোনাম *" value={newArticle.titleBn} onChange={(e) => setNewArticle({ ...newArticle, titleBn: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input required placeholder="English Title *" value={newArticle.titleEn} onChange={(e) => setNewArticle({ ...newArticle, titleEn: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input required placeholder="বাংলা সারসংক্ষেপ *" value={newArticle.excerptBn} onChange={(e) => setNewArticle({ ...newArticle, excerptBn: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input required placeholder="English Excerpt *" value={newArticle.excerptEn} onChange={(e) => setNewArticle({ ...newArticle, excerptEn: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
              </div>
              <textarea required rows={5} placeholder="মূল বাংলা প্রবন্ধ *" value={newArticle.bodyBn} onChange={(e) => setNewArticle({ ...newArticle, bodyBn: e.target.value })} className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
              <button type="submit" className="px-5 py-2 bg-[#14532D] text-white font-semibold rounded-lg cursor-pointer">প্রবন্ধ সংরক্ষণ করুন</button>
            </form>

            <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
              <h2 className="text-sm font-bold mb-3">সকল প্রবন্ধ ({articlesList.length})</h2>
              <div className="divide-y divide-stone-100 dark:divide-stone-800 text-xs">
                {articlesList.map((a) => (
                  <div key={a.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold">{a.titleBn}</div>
                      <div className="text-stone-500">{a.contentType} · Status: {a.status} · Verification: {a.verificationStatus}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await authedFetch(`/api/admin/articles/${a.id}/status`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: 'published', verificationStatus: 'verified' }),
                          });
                          flash('প্রবন্ধটি প্রকাশিত ও যাচাইকৃত হিসেবে আপডেট হয়েছে।');
                          loadAdminData();
                        }}
                        className="px-2.5 py-1 bg-[#14532D] text-white rounded cursor-pointer"
                      >
                        প্রকাশ ও যাচাই
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SOURCES & VERIFICATION */}
        {tab === 'sources' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-bold">ঐতিহাসিক তথ্যসূত্র ও যাচাইকরণ ব্যবস্থাপনা</h1>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await authedFetch('/api/admin/sources', { method: 'POST', body: JSON.stringify(newSource) });
                  flash('নতুন তথ্যসূত্র যুক্ত হয়েছে।');
                  setNewSource({ title: '', authorOrInstitution: '', publicationYear: '', publisher: '', sourceUrl: '', sourceType: 'book', verificationStatus: 'under_review' });
                  loadAdminData();
                } catch (err: any) {
                  flash(err.message, true);
                }
              }}
              className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 text-xs"
            >
              <h2 className="text-sm font-bold">নতুন প্রামাণ্য সূত্র যুক্ত করুন</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required placeholder="গ্রন্থ বা দলিলের শিরোনাম *" value={newSource.title} onChange={(e) => setNewSource({ ...newSource, title: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input required placeholder="লেখক বা প্রতিষ্ঠান *" value={newSource.authorOrInstitution} onChange={(e) => setNewSource({ ...newSource, authorOrInstitution: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input placeholder="প্রকাশকাল (যেমন: ২০২২)" value={newSource.publicationYear} onChange={(e) => setNewSource({ ...newSource, publicationYear: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <select value={newSource.sourceType} onChange={(e) => setNewSource({ ...newSource, sourceType: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]">
                  <option value="book">Book</option>
                  <option value="encyclopedia">Encyclopedia</option>
                  <option value="government_record">Government Record</option>
                  <option value="archive">Archive</option>
                  <option value="journal">Academic Journal</option>
                  <option value="museum">Museum</option>
                </select>
              </div>
              <button type="submit" className="px-5 py-2 bg-[#14532D] text-white font-semibold rounded-lg cursor-pointer">সূত্র সংরক্ষণ</button>
            </form>

            <div className="space-y-3">
              {sourcesList.map((s) => (
                <div key={s.id} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="font-bold text-sm">{s.title}</div>
                    <div className="text-stone-500">{s.authorOrInstitution} ({s.publicationYear})</div>
                  </div>
                  <select
                    value={s.verificationStatus}
                    onChange={async (e) => {
                      await authedFetch(`/api/admin/sources/${s.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ verificationStatus: e.target.value }),
                      });
                      flash('সূত্রের যাচাইকরণ অবস্থা আপডেট হয়েছে।');
                      loadAdminData();
                    }}
                    className="px-2.5 py-1.5 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
                  >
                    <option value="unverified">Unverified</option>
                    <option value="under_review">Under Review</option>
                    <option value="verified">Verified</option>
                    <option value="needs_correction">Needs Correction</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: AI TRANSLATION & HUMAN REVIEW */}
        {tab === 'translations' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-bold">বহুভাষিক অনুবাদ ও মানব-পর্যালোচনা (AI Translation Review)</h1>
            <p className="text-xs text-stone-600 dark:text-stone-400">
              এআই-সহায়তায় তৈরি অনুবাদ কখনোই স্বয়ংক্রিয়ভাবে প্রকাশিত হয় না। প্রতিটি অনুবাদ এখানে ‘Pending Review’ অবস্থায় জমা হয় এবং মানব অনুবাদকের অনুমোদনের পর পাবলিক ওয়েবসাইটে প্রদর্শিত হয়।
            </p>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setAiTransRunning(true);
                try {
                  await authedFetch('/api/admin/ai/translate', {
                    method: 'POST',
                    body: JSON.stringify({
                      entityType: aiTransForm.entityType,
                      entityId: Number(aiTransForm.entityId),
                      targetLanguageCode: aiTransForm.targetLanguageCode,
                    }),
                  });
                  flash('এআই খসড়া অনুবাদ তৈরি হয়ে রিভিউ সারিতে জমা হয়েছে।');
                  loadAdminData();
                } catch (err: any) {
                  flash(err.message, true);
                } finally {
                  setAiTransRunning(false);
                }
              }}
              className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 text-xs"
            >
              <h2 className="text-sm font-bold">নতুন এআই-সহায়ক অনুবাদ খসড়া তৈরি করুন</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={aiTransForm.entityType} onChange={(e) => setAiTransForm({ ...aiTransForm, entityType: e.target.value, entityId: '' })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]">
                  <option value="place">ঐতিহাসিক স্থান (Place)</option>
                  <option value="district">জেলা (District)</option>
                  <option value="division">বিভাগ (Division)</option>
                  <option value="article">প্রবন্ধ (Article)</option>
                </select>
                <select required value={aiTransForm.entityId} onChange={(e) => setAiTransForm({ ...aiTransForm, entityId: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]">
                  <option value="">ভুক্তি নির্বাচন করুন *</option>
                  {aiTransForm.entityType === 'place' && (bootstrap?.places || []).map((p) => <option key={p.id} value={p.id}>{p.nameBn}</option>)}
                  {aiTransForm.entityType === 'district' && (bootstrap?.districts || []).map((d) => <option key={d.id} value={d.id}>{d.nameBn}</option>)}
                  {aiTransForm.entityType === 'division' && (bootstrap?.divisions || []).map((d) => <option key={d.id} value={d.id}>{d.nameBn}</option>)}
                  {aiTransForm.entityType === 'article' && articlesList.map((a) => <option key={a.id} value={a.id}>{a.titleBn}</option>)}
                </select>
                <select value={aiTransForm.targetLanguageCode} onChange={(e) => setAiTransForm({ ...aiTransForm, targetLanguageCode: e.target.value })} className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]">
                  {(bootstrap?.languages || []).filter((l) => l.code !== 'bn').map((l) => (
                    <option key={l.code} value={l.code}>{l.nativeName} ({l.name})</option>
                  ))}
                </select>
              </div>
              <button type="submit" disabled={aiTransRunning} className="px-5 py-2 bg-[#14532D] text-white font-semibold rounded-lg disabled:opacity-50 cursor-pointer">
                {aiTransRunning ? 'অনুবাদ খসড়া তৈরি হচ্ছে...' : 'এআই অনুবাদ খসড়া তৈরি করুন'}
              </button>
            </form>

            <div className="space-y-3">
              {translationsList.length === 0 ? (
                <p className="text-xs text-stone-500">এখনো কোনো অনুবাদ খসড়া নেই। উপর থেকে একটি এআই অনুবাদ খসড়া তৈরি করুন।</p>
              ) : (
                translationsList.map((tr) => (
                  <div key={tr.id} className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold uppercase text-[#14532D] dark:text-[#D4AF6A]">
                        {tr.entityType} #{tr.entityId} · {tr.languageCode} · {tr.reviewStatus}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await authedFetch(`/api/admin/translations/${tr.id}/review`, {
                              method: 'PATCH',
                              body: JSON.stringify({ reviewStatus: 'approved' }),
                            });
                            flash('অনুবাদ অনুমোদিত ও প্রকাশিত হয়েছে।');
                            loadAdminData();
                          }}
                          className="px-2.5 py-1 bg-[#14532D] text-white rounded inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3 h-3" /> অনুমোদন
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await authedFetch(`/api/admin/translations/${tr.id}/review`, {
                              method: 'PATCH',
                              body: JSON.stringify({ reviewStatus: 'rejected' }),
                            });
                            flash('অনুবাদ প্রত্যাখ্যান করা হয়েছে।');
                            loadAdminData();
                          }}
                          className="px-2.5 py-1 bg-red-700 text-white rounded inline-flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3 h-3" /> প্রত্যাখ্যান
                        </button>
                      </div>
                    </div>
                    <div className="font-bold text-sm">{tr.translatedTitle}</div>
                    <p className="text-stone-600 dark:text-stone-400">{tr.translatedSummary}</p>
                    {tr.preservedBanglaTerms && tr.preservedBanglaTerms.length > 0 && (
                      <div className="text-[11px] text-stone-500">
                        সংরক্ষিত বাংলা পরিভাষা: {tr.preservedBanglaTerms.join(' · ')}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 7: COMMUNITY CONTRIBUTION MODERATION */}
        {tab === 'moderation' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">পাঠক ও গবেষক অবদান মডারেশন সারি ({contributionsList.length})</h1>
            {contributionsList.length === 0 ? (
              <p className="text-xs text-stone-500">বর্তমানে কোনো মডারেশন আবেদন জমা নেই।</p>
            ) : (
              <div className="space-y-3">
                {contributionsList.map((c) => (
                  <div key={c.id} className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold uppercase text-[#A17A2F]">
                        {c.contributionType} · Status: {c.status}
                      </span>
                      <span className="text-stone-500">{c.submitterName} ({c.submitterEmail})</span>
                    </div>
                    <div className="font-bold text-sm">{c.title}</div>
                    <p className="text-stone-700 dark:text-stone-300 whitespace-pre-line">{c.contentBn}</p>
                    {c.sourceReference && <p className="text-stone-500">সূত্র: {c.sourceReference}</p>}
                    <div className="pt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await authedFetch(`/api/admin/contributions/${c.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: 'approved', moderatorNotes: 'Verified and approved by editorial team.' }),
                          });
                          flash('অবদানটি অনুমোদিত হয়েছে।');
                          loadAdminData();
                        }}
                        className="px-3 py-1.5 bg-[#14532D] text-white rounded cursor-pointer"
                      >
                        অনুমোদন করুন
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await authedFetch(`/api/admin/contributions/${c.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: 'rejected', moderatorNotes: 'Insufficient verifiable historical citation.' }),
                          });
                          flash('অবদানটি প্রত্যাখ্যান করা হয়েছে।');
                          loadAdminData();
                        }}
                        className="px-3 py-1.5 bg-red-700 text-white rounded cursor-pointer"
                      >
                        প্রত্যাখ্যান করুন
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 8: AI RESEARCH ASSISTANT */}
        {tab === 'ai_research' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">সম্পাদকীয় এআই গবেষণা সহায়ক (AI Research Assistant)</h1>
            <div className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-4 text-xs">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'organize', label: 'গবেষণা নোট সুবিন্যস্ত করুন' },
                    { id: 'citation_check', label: 'অনুপস্থিত তথ্যসূত্র শনাক্ত করুন' },
                    { id: 'summarize', label: 'বিশ্বকোষ সারসংক্ষেপ তৈরি' },
                    { id: 'extract_timeline', label: 'সময়রেখা (Timeline) নিষ্কাশন' },
                  ] as const
                ).map((tItem) => (
                  <button
                    key={tItem.id}
                    type="button"
                    onClick={() => setResearchTask(tItem.id)}
                    className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                      researchTask === tItem.id ? 'bg-[#14532D] text-white' : 'bg-stone-200/70 dark:bg-stone-800'
                    }`}
                  >
                    {tItem.label}
                  </button>
                ))}
              </div>
              <textarea
                rows={7}
                value={researchNotes}
                onChange={(e) => setResearchNotes(e.target.value)}
                placeholder="ঐতিহাসিক খসড়া, নোট বা দলিলের অংশ এখানে পেস্ট করুন..."
                className="w-full p-3 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
              />
              <button
                type="button"
                disabled={researchLoading || researchNotes.trim().length < 15}
                onClick={async () => {
                  setResearchLoading(true);
                  try {
                    const out = await authedFetch('/api/admin/ai/research', {
                      method: 'POST',
                      body: JSON.stringify({ notes: researchNotes, task: researchTask }),
                    });
                    setResearchOutput(out.result);
                  } catch (e: any) {
                    flash(e.message, true);
                  } finally {
                    setResearchLoading(false);
                  }
                }}
                className="px-5 py-2.5 bg-[#14532D] text-white font-semibold rounded-lg disabled:opacity-50 cursor-pointer"
              >
                {researchLoading ? 'বিশ্লেষণ চলছে...' : 'এআই বিশ্লেষণ চালান'}
              </button>
              {researchOutput && (
                <div className="p-4 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17] border border-stone-200 dark:border-stone-800 whitespace-pre-line leading-relaxed text-sm">
                  {researchOutput}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 9: BULK IMPORT WITH DRY-RUN PREVIEW */}
        {tab === 'bulk_import' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">বাল্ক ভৌগোলিক ডেটা ইম্পোর্ট (JSON Validation &amp; Duplicate Check)</h1>
            <div className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-4 text-xs">
              <textarea
                rows={12}
                value={bulkJsonText}
                onChange={(e) => setBulkJsonText(e.target.value)}
                className="w-full p-3 font-mono-num border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const items = JSON.parse(bulkJsonText);
                      const res = await authedFetch('/api/admin/bulk-import/local-units', {
                        method: 'POST',
                        body: JSON.stringify({ dryRun: true, items }),
                      });
                      setBulkPreview(res);
                      flash(`প্রিভিউ সম্পন্ন: ${res.validCount} বৈধ, ${res.duplicateCount} ডুপ্লিকেট, ${res.errorCount} ত্রুটি।`);
                    } catch (e: any) {
                      flash(e.message || 'Invalid JSON', true);
                    }
                  }}
                  className="px-4 py-2 border border-stone-300 dark:border-stone-700 font-semibold rounded-lg cursor-pointer"
                >
                  প্রিভিউ ও যাচাই করুন (Dry Run)
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const items = JSON.parse(bulkJsonText);
                      const res = await authedFetch('/api/admin/bulk-import/local-units', {
                        method: 'POST',
                        body: JSON.stringify({ dryRun: false, items }),
                      });
                      setBulkPreview(res);
                      flash(`সফলভাবে ${res.insertedCount}টি রেকর্ড ইম্পোর্ট হয়েছে।`);
                      refreshBootstrap();
                    } catch (e: any) {
                      flash(e.message || 'Import failed', true);
                    }
                  }}
                  className="px-4 py-2 bg-[#14532D] text-white font-semibold rounded-lg cursor-pointer"
                >
                  ডেটাবেজে ইম্পোর্ট করুন
                </button>
              </div>
              {bulkPreview && (
                <pre className="p-3 rounded-lg bg-stone-100 dark:bg-stone-900 overflow-x-auto text-[11px]">
                  {JSON.stringify(bulkPreview, null, 2)}
                </pre>
              )}
            </div>
          </div>
        )}

        {/* TAB 10: USERS & RBAC */}
        {tab === 'users' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">ব্যবহারকারী ও রোল-ভিত্তিক অনুমোদন (RBAC)</h1>
            <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
              <div className="divide-y divide-stone-100 dark:divide-stone-800 text-xs">
                {usersList.map((u) => (
                  <div key={u.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold">{u.displayName || u.email}</div>
                      <div className="text-stone-500">{u.email}</div>
                    </div>
                    <select
                      value={u.role}
                      onChange={async (e) => {
                        try {
                          await authedFetch(`/api/admin/users/${u.id}/role`, {
                            method: 'PATCH',
                            body: JSON.stringify({ role: e.target.value }),
                          });
                          flash('ব্যবহারকারীর ভূমিকা আপডেট হয়েছে।');
                          loadAdminData();
                        } catch (err: any) {
                          flash(err.message, true);
                        }
                      }}
                      className="px-2.5 py-1.5 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
                    >
                      {['super_admin', 'admin', 'editor', 'researcher', 'translator', 'contributor', 'moderator', 'viewer'].map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 11: SETTINGS & BACKUP */}
        {tab === 'settings' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">ওয়েবসাইট সেটিংস ও ব্যাকআপ</h1>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await authedFetch('/api/admin/settings/branding', {
                    method: 'PUT',
                    body: JSON.stringify({ value: brandingForm }),
                  });
                  flash('ওয়েবসাইট সেটিংস সংরক্ষিত হয়েছে।');
                  refreshBootstrap();
                } catch (err: any) {
                  flash(err.message, true);
                }
              }}
              className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={brandingForm.siteNameBn} onChange={(e) => setBrandingForm({ ...brandingForm, siteNameBn: e.target.value })} placeholder="Site Name (Bangla)" className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
                <input value={brandingForm.siteNameEn} onChange={(e) => setBrandingForm({ ...brandingForm, siteNameEn: e.target.value })} placeholder="Site Name (English)" className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
              </div>
              <input value={brandingForm.taglineBn} onChange={(e) => setBrandingForm({ ...brandingForm, taglineBn: e.target.value })} placeholder="Tagline" className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]" />
              <div className="flex gap-3">
                <button type="submit" className="px-5 py-2 bg-[#14532D] text-white font-semibold rounded-lg cursor-pointer">সেটিংস সংরক্ষণ</button>
                <button type="button" onClick={handleExportBackup} className="px-5 py-2 border border-stone-300 dark:border-stone-700 font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer">
                  <Database className="w-3.5 h-3.5" />
                  সম্পূর্ণ ডেটাবেজ ব্যাকআপ (JSON)
                </button>
              </div>
            </form>
          </div>
        )}
        {/* TAB: MAP & GIS MANAGEMENT */}
        {tab === 'map' && (
          <AdminMapManager
            authedFetch={authedFetch}
            flash={flash}
            refreshBootstrap={refreshBootstrap}
          />
        )}
      </main>
    </div>
  );
};
