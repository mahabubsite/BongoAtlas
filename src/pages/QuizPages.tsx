import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Search,
  Share2,
  SkipForward,
  SlidersHorizontal,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QuizCategoryItem, QuizQuestionClientItem, UserQuizStatsItem } from '../types/encyclopedia';
import { Breadcrumbs } from '../components/SourcesSection';

interface QuizHubPayload {
  totalApprovedQuestions: number;
  dailyDate: string;
  categories: QuizCategoryItem[];
  modes: Array<{ id: string; nameBn: string; nameEn: string; count: number; timed: boolean }>;
  difficulties: string[];
  districtsWithQuestions: Array<{ id: number; slug: string; nameBn: string; nameEn: string }>;
  allDistricts: Array<{ id: number; slug: string; nameBn: string; nameEn: string }>;
  myStats: UserQuizStatsItem | null;
  dailyCompletedToday: boolean;
}

interface InstantCheckPayload {
  questionId: number;
  isCorrect: boolean;
  correctOptionId: string;
  explanationBn: string;
  explanationEn: string;
  sourceReference?: string | null;
  relatedRoute?: string | null;
}

export const QuizHubPage: React.FC<{ initialCategorySlug?: string }> = ({ initialCategorySlug }) => {
  const { lang, navigate, dbUser, getIdToken, loginWithGoogle, setPageSeo } = useApp();
  const [hub, setHub] = useState<QuizHubPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'play' | 'leaderboard' | 'progress'>('play');

  // Quiz setup selections
  const [selectedMode, setSelectedMode] = useState<string>('quick');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategorySlug || 'all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [guestName, setGuestName] = useState<string>('');
  const [starting, setStarting] = useState(false);
  const [showCustomSetup, setShowCustomSetup] = useState(Boolean(initialCategorySlug));
  const [topicSearch, setTopicSearch] = useState('');

  // Active gameplay state
  const [session, setSession] = useState<{
    attemptToken: string;
    mode: string;
    untimed: boolean;
    questions: QuizQuestionClientItem[];
  } | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [paused, setPaused] = useState(false);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [timelineOrder, setTimelineOrder] = useState<string[]>([]);
  const [answersRecord, setAnswersRecord] = useState<
    Array<{ questionId: number; selectedOptionId: string | null; timeSpentSec: number; isCorrect?: boolean }>
  >([]);
  const [instantFeedback, setInstantFeedback] = useState<InstantCheckPayload | null>(null);
  const [checking, setChecking] = useState(false);
  const [submittingFinal, setSubmittingFinal] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  // Leaderboard & progress
  const [lbScope, setLbScope] = useState<'all_time' | 'weekly' | 'monthly' | 'district'>('all_time');
  const [lbDistrict, setLbDistrict] = useState<string>('');
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [myProgress, setMyProgress] = useState<{ stats: UserQuizStatsItem; recentAttempts: any[] } | null>(null);

  useEffect(() => {
    setPageSeo(
      lang === 'bn' ? 'বাংলাদেশ ইতিহাস কুইজ ও শিক্ষণ প্ল্যাটফর্ম' : 'Bangladesh History Quiz & Learning Platform',
      lang === 'bn'
        ? '১৮টি ঐতিহাসিক বিষয়, দৈনিক কুইজ, প্র্যাকটিস মোড, লিডারবোর্ড ও প্রামাণ্য ব্যাখ্যাসহ বাংলাদেশের ইতিহাস শিখুন।'
        : 'Test and deepen your knowledge of Bangladesh history with daily challenges, untimed learning mode, verified explanations, and leaderboards.'
    );
  }, [lang, setPageSeo]);

  const loadHub = async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/quiz/hub', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) setHub(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHub();
  }, [dbUser]);

  useEffect(() => {
    if (initialCategorySlug) {
      setSelectedCategory(initialCategorySlug);
      setShowCustomSetup(true);
    }
  }, [initialCategorySlug]);

  // Load Leaderboard when tab is active
  useEffect(() => {
    if (tab !== 'leaderboard') return;
    const params = new URLSearchParams({ scope: lbScope });
    if (lbScope === 'district' && lbDistrict) params.set('district', lbDistrict);
    fetch(`/api/quiz/leaderboard?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setLeaderboard(d.entries || []))
      .catch(() => {});
  }, [tab, lbScope, lbDistrict]);

  // Load Personal Progress when tab is active
  useEffect(() => {
    if (tab !== 'progress' || !dbUser) return;
    getIdToken().then((token) => {
      if (!token) return;
      fetch('/api/quiz/my-progress', { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then(setMyProgress)
        .catch(() => {});
    });
  }, [tab, dbUser, getIdToken]);

  const currentQuestion = session?.questions[currentIdx] || null;

  // Initialize timeline order & timer when entering a question
  useEffect(() => {
    if (currentQuestion && currentQuestion.questionType === 'timeline') {
      setTimelineOrder(currentQuestion.options.map((o) => o.id));
    }
    if (currentQuestion && session && !session.untimed) {
      setSecondsLeft(currentQuestion.timeLimitSec || 30);
    }
    setPaused(false);
  }, [currentQuestion?.id]);

  // Countdown timer during active question
  useEffect(() => {
    if (!session || !currentQuestion || instantFeedback || result || paused) return;
    const interval = setInterval(() => {
      setTotalElapsed((t) => t + 1);
      if (!session.untimed) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            void handleSelectAnswer(null);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [session, currentQuestion?.id, instantFeedback, result, paused]);

  // Keyboard shortcuts during gameplay (1-4 to pick option, Enter for next)
  useEffect(() => {
    if (!session || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (instantFeedback) {
        if (e.key === 'Enter') {
          e.preventDefault();
          void handleNextOrFinish();
        }
        return;
      }
      if (currentQuestion.questionType !== 'timeline' && !checking && !paused) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentQuestion.options.length) {
          e.preventDefault();
          void handleSelectAnswer(currentQuestion.options[idx].id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session, currentQuestion, instantFeedback, checking, paused, answersRecord]);

  const startQuiz = async (overrideMode?: string, overrideCat?: string, overrideDistrict?: string) => {
    setStarting(true);
    setResult(null);
    setInstantFeedback(null);
    setAnswersRecord([]);
    setCurrentIdx(0);
    setTotalElapsed(0);
    setPaused(false);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/quiz/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          mode: overrideMode || selectedMode,
          categorySlug: overrideCat ?? selectedCategory,
          districtSlug: overrideDistrict ?? selectedDistrict,
          difficulty: selectedDifficulty,
          guestName: guestName.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start quiz');
      setSession(data);
    } catch (e: any) {
      console.error(e);
    } finally {
      setStarting(false);
    }
  };

  const handleSelectAnswer = async (selectedOptionId: string | null) => {
    if (!session || !currentQuestion || instantFeedback || checking) return;
    setChecking(true);
    const spent = session.untimed ? 0 : Math.max(1, (currentQuestion.timeLimitSec || 30) - secondsLeft);
    try {
      const res = await fetch('/api/quiz/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attemptToken: session.attemptToken,
          questionId: currentQuestion.id,
          selectedOptionId,
        }),
      });
      const fb: InstantCheckPayload = await res.json();
      setInstantFeedback(fb);
      setAnswersRecord((prev) => [
        ...prev.filter((a) => a.questionId !== currentQuestion.id),
        { questionId: currentQuestion.id, selectedOptionId, timeSpentSec: spent, isCorrect: fb.isCorrect },
      ]);
    } finally {
      setChecking(false);
    }
  };

  const handleNextOrFinish = async () => {
    if (!session) return;
    if (currentIdx + 1 < session.questions.length) {
      setInstantFeedback(null);
      setCurrentIdx((i) => i + 1);
      return;
    }

    if (submittingFinal) return;
    setSubmittingFinal(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          attemptToken: session.attemptToken,
          guestName: guestName.trim() || undefined,
          timeTakenSec: Math.max(1, totalElapsed),
          answers: answersRecord.map(({ questionId, selectedOptionId, timeSpentSec }) => ({
            questionId,
            selectedOptionId,
            timeSpentSec,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data);
        setSession(null);
        void loadHub();
      }
    } finally {
      setSubmittingFinal(false);
    }
  };

  const moveTimelineItem = (idx: number, dir: -1 | 1) => {
    const next = [...timelineOrder];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setTimelineOrder(next);
  };

  const difficultyLabels: Record<string, { bn: string; en: string }> = {
    all: { bn: 'সকল স্তর', en: 'All Levels' },
    beginner: { bn: 'প্রাথমিক', en: 'Beginner' },
    easy: { bn: 'সহজ', en: 'Easy' },
    intermediate: { bn: 'মধ্যম', en: 'Intermediate' },
    advanced: { bn: 'উচ্চতর', en: 'Advanced' },
    expert: { bn: 'গবেষক', en: 'Expert' },
  };

  const filteredCategories = useMemo(() => {
    if (!hub) return [];
    const q = topicSearch.trim().toLowerCase();
    if (!q) return hub.categories;
    return hub.categories.filter((c) =>
      `${c.nameBn} ${c.nameEn} ${c.descriptionBn || ''} ${c.descriptionEn || ''}`.toLowerCase().includes(q)
    );
  }, [hub, topicSearch]);

  const optionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

  // RENDER 1: ACTIVE QUIZ GAMEPLAY (Clean, Calm, Interactive)
  if (session && currentQuestion) {
    const correctSoFar = answersRecord.filter((a) => a.isCorrect).length;

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Top Gameplay Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSession(null);
              setInstantFeedback(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 dark:text-stone-400 hover:text-[#14532D] dark:hover:text-[#D4AF6A] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {lang === 'bn' ? 'কুইজ থেকে বের হন' : 'Exit Quiz'}
          </button>

          <div className="flex items-center gap-2.5 text-xs">
            <span className="font-semibold text-[#14532D] dark:text-[#D4AF6A] font-mono-num">
              {lang === 'bn'
                ? `প্রশ্ন ${currentIdx + 1} / ${session.questions.length}`
                : `Question ${currentIdx + 1} of ${session.questions.length}`}
            </span>
            <span className="text-stone-400">·</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold font-mono-num">
              {correctSoFar} {lang === 'bn' ? 'সঠিক' : 'correct'}
            </span>
            {!session.untimed && (
              <>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono-num font-bold ${
                    secondsLeft <= 8
                      ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                      : 'bg-[#14532D]/10 text-[#14532D] dark:text-[#D4AF6A]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  {secondsLeft}s
                </span>
                {!instantFeedback && (
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    className="p-1.5 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-[#14532D] cursor-pointer"
                    title={paused ? (lang === 'bn' ? 'চালু করুন' : 'Resume') : lang === 'bn' ? 'বিরতি দিন' : 'Pause'}
                  >
                    {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Visual Progress Dots */}
        <div className="flex items-center gap-1.5">
          {session.questions.map((q, idx) => {
            const rec = answersRecord.find((a) => a.questionId === q.id);
            let barClass = 'bg-stone-200 dark:bg-stone-800';
            if (rec) {
              barClass = rec.isCorrect ? 'bg-emerald-600' : 'bg-red-500';
            } else if (idx === currentIdx) {
              barClass = 'bg-[#C59B48]';
            }
            return <div key={q.id} className={`h-2 flex-1 rounded-full transition-colors ${barClass}`} />;
          })}
        </div>

        {/* Question Card */}
        <div className="p-6 sm:p-8 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-6">
          {paused && !instantFeedback ? (
            <div className="py-12 text-center space-y-4">
              <p className="text-lg font-bold">{lang === 'bn' ? 'কুইজ বিরতিতে আছে' : 'Quiz Paused'}</p>
              <p className="text-sm text-stone-500">
                {lang === 'bn' ? 'প্রস্তুত হলে আবার শুরু করুন।' : 'Take a breath and resume whenever you are ready.'}
              </p>
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="px-6 py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                {lang === 'bn' ? 'পুনরায় শুরু করুন' : 'Resume Quiz'}
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                <span className="capitalize font-semibold">
                  {lang === 'bn'
                    ? difficultyLabels[currentQuestion.difficulty]?.bn || currentQuestion.difficulty
                    : difficultyLabels[currentQuestion.difficulty]?.en || currentQuestion.difficulty}
                </span>
                {session.untimed && (
                  <span className="text-[#14532D] dark:text-[#D4AF6A] font-medium">
                    {lang === 'bn' ? 'সময়সীমাহীন অনুশীলন' : 'Untimed Learning Mode'}
                  </span>
                )}
              </div>

              {currentQuestion.imageUrl && (
                <div className="rounded-xl overflow-hidden aspect-[16/9] bg-stone-100 dark:bg-stone-900">
                  <img
                    src={currentQuestion.imageUrl}
                    alt="Historical Quiz Landmark"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <h2 className="text-xl sm:text-2xl font-bold leading-snug">
                {lang === 'bn' ? currentQuestion.questionBn : currentQuestion.questionEn}
              </h2>

              {/* Timeline Reorder UI vs MCQ / True-False */}
              {currentQuestion.questionType === 'timeline' ? (
                <div className="space-y-3">
                  <p className="text-xs text-stone-500">
                    {lang === 'bn'
                      ? 'প্রাচীনতম ঘটনাটি সবার উপরে রেখে ক্রমানুসারে সাজান:'
                      : 'Arrange from earliest (top) to latest (bottom):'}
                  </p>
                  {timelineOrder.map((optId, idx) => {
                    const opt = currentQuestion.options.find((o) => o.id === optId);
                    if (!opt) return null;
                    return (
                      <div
                        key={opt.id}
                        className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-full bg-[#14532D] text-white text-xs font-mono-num font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-sm font-medium">{lang === 'bn' ? opt.textBn : opt.textEn}</span>
                        </div>
                        {!instantFeedback && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveTimelineItem(idx, -1)}
                              className="p-1.5 rounded-lg border border-stone-300 dark:border-stone-700 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === timelineOrder.length - 1}
                              onClick={() => moveTimelineItem(idx, 1)}
                              className="p-1.5 rounded-lg border border-stone-300 dark:border-stone-700 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {!instantFeedback && (
                    <button
                      type="button"
                      disabled={checking}
                      onClick={() => handleSelectAnswer(timelineOrder.join(','))}
                      className="w-full py-3 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] cursor-pointer"
                    >
                      {lang === 'bn' ? 'কালক্রম যাচাই করুন' : 'Verify Chronological Order'}
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3">
                    {currentQuestion.options.map((opt, idx) => {
                      const isCorrectOpt = instantFeedback?.correctOptionId === opt.id;
                      const chosen =
                        answersRecord.find((a) => a.questionId === currentQuestion.id)?.selectedOptionId === opt.id;
                      let styleClass =
                        'border-stone-200 dark:border-stone-700 hover:border-[#14532D] hover:bg-stone-50 dark:hover:bg-[#1C2723] bg-[#FAF8F4] dark:bg-[#131B18]';
                      if (instantFeedback) {
                        if (isCorrectOpt) {
                          styleClass =
                            'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100';
                        } else if (chosen && !instantFeedback.isCorrect) {
                          styleClass =
                            'border-red-500 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-100';
                        } else {
                          styleClass = 'border-stone-200 dark:border-stone-800 opacity-55';
                        }
                      }
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(instantFeedback) || checking}
                          onClick={() => handleSelectAnswer(opt.id)}
                          className={`w-full text-start p-4 rounded-xl border-2 text-sm sm:text-base font-medium transition-colors flex items-center justify-between gap-3 cursor-pointer ${styleClass}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-white dark:bg-[#171F1C] border border-stone-300 dark:border-stone-700 text-xs font-mono-num font-bold flex items-center justify-center shrink-0">
                              {optionLetters[idx] || idx + 1}
                            </span>
                            <span>{lang === 'bn' ? opt.textBn : opt.textEn}</span>
                          </div>
                          {instantFeedback && isCorrectOpt && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                          )}
                          {instantFeedback && chosen && !instantFeedback.isCorrect && (
                            <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {!instantFeedback && (
                    <div className="flex items-center justify-between pt-2 text-xs text-stone-500">
                      <span className="hidden sm:inline">
                        {lang === 'bn'
                          ? 'কিবোর্ড শর্টকাট: ১–৪ চাপুন উত্তর দিতে'
                          : 'Tip: Press keys 1–4 to answer, Enter for next'}
                      </span>
                      <button
                        type="button"
                        disabled={checking}
                        onClick={() => handleSelectAnswer(null)}
                        className="inline-flex items-center gap-1 text-stone-500 hover:text-[#14532D] dark:hover:text-[#D4AF6A] font-semibold cursor-pointer ms-auto"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                        {lang === 'bn' ? 'জানি না — উত্তর দেখুন' : 'Skip & Learn Answer'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Verified Instant Historical Explanation */}
              {instantFeedback && (
                <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-700 bg-[#F7F4EE] dark:bg-[#131B18] space-y-3">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {instantFeedback.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        <span className="text-emerald-800 dark:text-emerald-300">
                          {lang === 'bn' ? 'চমৎকার! সঠিক উত্তর।' : 'Well done — Correct!'}
                        </span>
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-5 h-5 text-[#A17A2F]" />
                        <span className="text-stone-900 dark:text-stone-100">
                          {lang === 'bn' ? 'সঠিক ঐতিহাসিক তথ্যটি জেনে নিন' : 'Here is the verified history'}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                    {lang === 'bn' ? instantFeedback.explanationBn : instantFeedback.explanationEn}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-stone-500">
                    {instantFeedback.sourceReference && (
                      <span>
                        <strong>{lang === 'bn' ? 'সূত্র:' : 'Source:'}</strong> {instantFeedback.sourceReference}
                      </span>
                    )}
                    {instantFeedback.relatedRoute && (
                      <button
                        type="button"
                        onClick={() => navigate(instantFeedback.relatedRoute!)}
                        className="text-[#14532D] dark:text-[#D4AF6A] font-semibold hover:underline cursor-pointer"
                      >
                        {lang === 'bn' ? 'বিস্তারিত নিবন্ধ পড়ুন →' : 'Read Full Article →'}
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={submittingFinal}
                    onClick={handleNextOrFinish}
                    className="mt-2 w-full py-3 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold cursor-pointer"
                  >
                    {currentIdx + 1 < session.questions.length
                      ? lang === 'bn'
                        ? 'পরবর্তী প্রশ্ন →'
                        : 'Next Question →'
                      : submittingFinal
                      ? lang === 'bn'
                        ? 'ফলাফল তৈরি হচ্ছে...'
                        : 'Calculating Result...'
                      : lang === 'bn'
                      ? 'ফলাফল ও বিশ্লেষণ দেখুন'
                      : 'View Results & Review'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  // RENDER 2: QUIZ RESULTS & EDUCATIONAL REVIEW SCREEN
  if (result) {
    const s = result.summary;
    const headline =
      s.accuracyPct >= 80
        ? lang === 'bn'
          ? 'অসাধারণ ইতিহাস জ্ঞান!'
          : 'Outstanding History Mastery!'
        : s.accuracyPct >= 50
        ? lang === 'bn'
          ? 'দারুণ চেষ্টা! আপনি ভালো করেছেন।'
          : 'Great Progress — Well Played!'
        : lang === 'bn'
        ? 'অংশগ্রহণের জন্য ধন্যবাদ — প্রতিটি কুইজে নতুন ইতিহাস শেখা হয়!'
        : 'Every Quiz Builds History Knowledge!';

    const shareText =
      lang === 'bn'
        ? `বাংলার ইতিহাস কুইজে আমি ${s.score} পয়েন্ট (${s.accuracyPct}% সঠিক) অর্জন করেছি!`
        : `I scored ${s.score} points (${s.accuracyPct}% accuracy) on Bangladesh History Quiz!`;

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="p-6 sm:p-8 rounded-2xl border border-stone-200 dark:border-stone-800 bg-[#14532D] text-white text-center space-y-4">
          <Trophy className="w-12 h-12 text-[#E2C27D] mx-auto" />
          <h1 className="text-2xl sm:text-3xl font-bold">{headline}</h1>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-2xl mx-auto">
            <div className="p-3 rounded-xl bg-white/10">
              <div className="text-2xl font-mono-num font-bold text-[#E2C27D]">{s.score}</div>
              <div className="text-xs text-stone-200">{lang === 'bn' ? 'মোট স্কোর' : 'Score'}</div>
            </div>
            <div className="p-3 rounded-xl bg-white/10">
              <div className="text-2xl font-mono-num font-bold">{s.accuracyPct}%</div>
              <div className="text-xs text-stone-200">{lang === 'bn' ? 'সঠিকতার হার' : 'Accuracy'}</div>
            </div>
            <div className="p-3 rounded-xl bg-white/10">
              <div className="text-2xl font-mono-num font-bold">
                {s.correctCount}/{s.totalQuestions}
              </div>
              <div className="text-xs text-stone-200">{lang === 'bn' ? 'সঠিক উত্তর' : 'Correct'}</div>
            </div>
            <div className="p-3 rounded-xl bg-white/10">
              <div className="text-2xl font-mono-num font-bold">+{s.xpEarned} XP</div>
              <div className="text-xs text-stone-200">{lang === 'bn' ? 'অর্জিত XP' : 'XP Earned'}</div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-3">
            <button
              type="button"
              onClick={() => startQuiz(result.attempt.mode)}
              className="px-5 py-2.5 rounded-xl bg-white text-[#14532D] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {lang === 'bn' ? 'আবার খেলুন' : 'Play Again'}
            </button>
            <button
              type="button"
              onClick={() => startQuiz('learning', 'all')}
              className="px-5 py-2.5 rounded-xl bg-[#C59B48] text-[#0D1A12] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              {lang === 'bn' ? 'লার্নিং মোডে অনুশীলন' : 'Try Learning Mode'}
            </button>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(`${shareText} ${window.location.href}`).catch(() => {});
                setCopiedShare(true);
                setTimeout(() => setCopiedShare(false), 2500);
              }}
              className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              {copiedShare ? (lang === 'bn' ? 'কপি হয়েছে!' : 'Copied!') : lang === 'bn' ? 'শেয়ার করুন' : 'Share Score'}
            </button>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="px-5 py-2.5 rounded-xl border border-white/30 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {lang === 'bn' ? 'কুইজ হাবে ফিরুন' : 'Back to Quiz Hub'}
            </button>
          </div>
        </div>

        {/* Study Recommendations */}
        {result.studyRecommendations?.length > 0 && (
          <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-[#151E1B]">
            <h2 className="text-base font-bold mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#14532D] dark:text-[#D4AF6A]" />
              {lang === 'bn' ? 'আরও জানতে এই পাতাগুলো পড়ুন' : 'Recommended Encyclopedia Reading'}
            </h2>
            <div className="flex flex-wrap gap-2">
              {result.studyRecommendations.map((rec: any, i: number) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => navigate(rec.route)}
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1C2622] border border-stone-200 dark:border-stone-700 text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:border-[#14532D] cursor-pointer"
                >
                  {rec.route} →
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Full Question-by-Question Review */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">
            {lang === 'bn' ? 'প্রশ্নোত্তর ও ব্যাখ্যা পর্যালোচনা' : 'Answer Review & Explanations'}
          </h2>
          {(result.detailedReview || []).map((item: any, idx: number) => (
            <div
              key={item.questionId}
              className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="font-bold text-sm sm:text-base">
                  {idx + 1}. {lang === 'bn' ? item.questionBn : item.questionEn}
                </div>
                {item.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                )}
              </div>
              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                {lang === 'bn' ? item.explanationBn : item.explanationEn}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 pt-1">
                {item.sourceReference && <span>{item.sourceReference}</span>}
                {item.relatedRoute && (
                  <button
                    type="button"
                    onClick={() => navigate(item.relatedRoute)}
                    className="text-[#14532D] dark:text-[#D4AF6A] font-semibold hover:underline cursor-pointer"
                  >
                    {lang === 'bn' ? 'আরও পড়ুন →' : 'Read Article →'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // RENDER 3: CLEAN, WELCOMING QUIZ HUB
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'ইতিহাস কুইজ' : 'History Quiz' },
        ]}
      />

      {/* Clean Header + Compact Scholar Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-2xl bg-[#14532D] text-white flex flex-col justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#E2C27D] font-semibold mb-2">
              {lang === 'bn' ? 'সহজ ও আনন্দদায়ক ইতিহাস চর্চা' : 'Friendly Interactive History Quiz'}
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold mb-3">
              {lang === 'bn' ? 'বাংলাদেশ ইতিহাস কুইজ' : 'Bangladesh History Quiz'}
            </h1>
            <p className="text-sm text-stone-200 max-w-2xl leading-relaxed">
              {lang === 'bn'
                ? 'কোনো জটিল সেটআপ ছাড়াই এক ক্লিকে কুইজ শুরু করুন। প্রতিটি প্রশ্নের পর থাকছে প্রামাণ্য ঐতিহাসিক ব্যাখ্যা ও শেখার সুযোগ।'
                : 'Jump right in with one click — no complex setup needed. Every question includes a verified historical explanation so you learn as you play.'}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-stone-200">
            <span className="font-mono-num font-bold text-[#E2C27D]">
              {hub?.totalApprovedQuestions || 0}+ {lang === 'bn' ? 'যাচাইকৃত প্রশ্ন' : 'Verified Questions'}
            </span>
            <span>·</span>
            <span>{lang === 'bn' ? '১৮টি ঐতিহাসিক বিষয়' : '18 History Topics'}</span>
            <span>·</span>
            <span>{lang === 'bn' ? 'লগইন ছাড়াই খেলতে পারবেন' : 'Play Instantly as Guest'}</span>
          </div>
        </div>

        {/* User Gamification Stats Card */}
        <div className="lg:col-span-4 p-6 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] flex flex-col justify-between">
          <div>
            <div className="text-xs uppercase tracking-widest text-[#A17A2F] font-semibold mb-2 flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              {lang === 'bn' ? 'আমার অর্জন' : 'Your Progress'}
            </div>
            {hub?.myStats ? (
              <div className="grid grid-cols-2 gap-2.5 mt-3">
                <div className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-[#131B18]">
                  <div className="text-lg font-mono-num font-bold text-[#14532D] dark:text-[#D4AF6A]">
                    Lv.{hub.myStats.level}
                  </div>
                  <div className="text-[11px] text-stone-500">{hub.myStats.totalXp} XP</div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-[#131B18]">
                  <div className="text-lg font-mono-num font-bold text-amber-600">
                    {hub.myStats.currentStreak}
                  </div>
                  <div className="text-[11px] text-stone-500">{lang === 'bn' ? 'দৈনিক ধারা' : 'Day Streak'}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-[#131B18]">
                  <div className="text-lg font-mono-num font-bold">{hub.myStats.totalQuizzes}</div>
                  <div className="text-[11px] text-stone-500">{lang === 'bn' ? 'সম্পন্ন কুইজ' : 'Quizzes'}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-[#131B18]">
                  <div className="text-lg font-mono-num font-bold">{hub.myStats.badgesJson?.length || 0}</div>
                  <div className="text-[11px] text-stone-500">{lang === 'bn' ? 'ব্যাজ' : 'Badges'}</div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 mt-2">
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                  {lang === 'bn'
                    ? 'অতিথি হিসেবে এখনই শুরু করতে পারেন। XP ও ব্যাজ সংরক্ষণ করতে গুগল দিয়ে লগইন করুন।'
                    : 'Start playing immediately as a guest, or sign in with Google to save your XP, streaks, and badges.'}
                </p>
                {!dbUser && (
                  <button
                    type="button"
                    onClick={loginWithGoogle}
                    className="px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-semibold cursor-pointer"
                  >
                    {lang === 'bn' ? 'লগইন করুন' : 'Sign In with Google'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex gap-2 border-b border-stone-200 dark:border-stone-800 pb-3">
        {[
          { id: 'play', bn: 'কুইজ খেলুন', en: 'Play Quiz' },
          { id: 'leaderboard', bn: 'লিডারবোর্ড', en: 'Leaderboards' },
          { id: 'progress', bn: 'আমার অগ্রগতি ও ব্যাজ', en: 'My Progress & Badges' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as any)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${
              tab === item.id
                ? 'bg-[#14532D] text-white'
                : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
            }`}
          >
            {lang === 'bn' ? item.bn : item.en}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-36 rounded-2xl bg-stone-200 dark:bg-stone-800" />
          ))}
        </div>
      ) : tab === 'play' && hub ? (
        <div className="space-y-8">
          {/* 4 Friendly 1-Click Quick-Start Cards */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold">
              {lang === 'bn' ? 'এক ক্লিকে শুরু করুন' : 'Quick Start — Pick a Way to Play'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                disabled={starting}
                onClick={() => startQuiz('daily', 'all', 'all')}
                className="text-start p-5 rounded-2xl border border-[#C59B48]/50 bg-[#FAF7F0] dark:bg-[#191F1B] hover:border-[#14532D] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2">
                  <Flame className="w-6 h-6 text-[#A17A2F]" />
                  <h3 className="font-bold text-base">
                    {lang === 'bn' ? 'আজকের দৈনিক কুইজ' : 'Daily Challenge'}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    {lang === 'bn'
                      ? 'প্রতিদিনের বাছাইকৃত ৫টি ঐতিহাসিক প্রশ্ন। দৈনিক ধারা বজায় রাখুন।'
                      : 'Today’s 5 curated history questions to build your daily streak.'}
                  </p>
                </div>
                <span className="text-xs font-bold text-[#14532D] dark:text-[#D4AF6A]">
                  {lang === 'bn' ? 'এখনই খেলুন →' : 'Play Daily →'}
                </span>
              </button>

              <button
                type="button"
                disabled={starting}
                onClick={() => startQuiz('quick', 'all', 'all')}
                className="text-start p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2">
                  <Play className="w-6 h-6 text-[#14532D] dark:text-[#D4AF6A]" />
                  <h3 className="font-bold text-base">
                    {lang === 'bn' ? 'কুইক কুইজ (৫ প্রশ্ন)' : 'Quick 5-Question Quiz'}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    {lang === 'bn'
                      ? 'মাত্র ২ মিনিটে ঝটপট ৫টি প্রশ্নের উত্তর দিয়ে নিজের জ্ঞান যাচাই করুন।'
                      : 'A fast 2-minute round mixing iconic landmarks, eras, and culture.'}
                  </p>
                </div>
                <span className="text-xs font-bold text-[#14532D] dark:text-[#D4AF6A]">
                  {lang === 'bn' ? 'শুরু করুন →' : 'Start Quick →'}
                </span>
              </button>

              <button
                type="button"
                disabled={starting}
                onClick={() => startQuiz('learning', 'all', 'all')}
                className="text-start p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2">
                  <BookOpen className="w-6 h-6 text-[#14532D] dark:text-[#D4AF6A]" />
                  <h3 className="font-bold text-base">
                    {lang === 'bn' ? 'সময়সীমাহীন লার্নিং মোড' : 'Relaxed Learning Mode'}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    {lang === 'bn'
                      ? 'কোনো টাইমারের চাপ ছাড়াই ধীরস্থিরভাবে ইতিহাস পড়ুন ও শিখুন।'
                      : 'No countdown timer — take your time and read every historical note.'}
                  </p>
                </div>
                <span className="text-xs font-bold text-[#14532D] dark:text-[#D4AF6A]">
                  {lang === 'bn' ? 'শিখতে শুরু করুন →' : 'Start Learning →'}
                </span>
              </button>

              <button
                type="button"
                disabled={starting}
                onClick={() => startQuiz('district', 'all', 'all')}
                className="text-start p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2">
                  <MapPin className="w-6 h-6 text-[#991B1B]" />
                  <h3 className="font-bold text-base">
                    {lang === 'bn' ? '৬৪ জেলা চ্যালেঞ্জ' : 'District Challenge'}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    {lang === 'bn'
                      ? 'বাংলাদেশের বিভিন্ন জেলার ইতিহাস, ঐতিহ্য ও নামকরণ নিয়ে প্রশ্নোত্তর।'
                      : 'Test your knowledge of Bangladesh’s districts, heritage, and origins.'}
                  </p>
                </div>
                <span className="text-xs font-bold text-[#14532D] dark:text-[#D4AF6A]">
                  {lang === 'bn' ? 'চ্যালেঞ্জ নিন →' : 'Play Districts →'}
                </span>
              </button>
            </div>
          </section>

          {/* Collapsible Custom Quiz Settings */}
          <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowCustomSetup((v) => !v)}
              className="w-full px-5 py-4 flex items-center justify-between gap-3 text-start hover:bg-stone-50 dark:hover:bg-stone-800/40 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="w-4 h-4 text-[#A17A2F]" />
                <div>
                  <div className="font-bold text-sm sm:text-base">
                    {lang === 'bn' ? 'নিজের মতো কুইজ সাজান (কাস্টম সেটিংস)' : 'Customize Quiz (Mode, Difficulty & District)'}
                  </div>
                  <div className="text-xs text-stone-500">
                    {lang === 'bn'
                      ? 'নির্দিষ্ট জেলা, কঠিন্যের স্তর বা ৯টি গেম মোডের যেকোনোটি বেছে নিন'
                      : 'Choose a specific district, difficulty level, or any of the 9 game modes'}
                  </div>
                </div>
              </div>
              {showCustomSetup ? (
                <ChevronUp className="w-5 h-5 text-stone-400 shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-stone-400 shrink-0" />
              )}
            </button>

            {showCustomSetup && (
              <div className="p-5 sm:p-6 border-t border-stone-200 dark:border-stone-800 space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                  {hub.modes.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMode(m.id)}
                      className={`p-3 rounded-xl border text-start transition-colors cursor-pointer ${
                        selectedMode === m.id
                          ? 'border-[#14532D] bg-[#14532D]/10 dark:bg-[#14532D]/30'
                          : 'border-stone-200 dark:border-stone-800 hover:border-[#14532D]'
                      }`}
                    >
                      <div className="text-xs font-bold">{lang === 'bn' ? m.nameBn : m.nameEn}</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        {m.timed ? (lang === 'bn' ? 'সময়সীমাযুক্ত' : 'Timed') : lang === 'bn' ? 'সময়সীমাহীন' : 'Untimed'}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1 text-stone-600 dark:text-stone-400">
                      {lang === 'bn' ? 'বিষয়' : 'Topic'}
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18]"
                    >
                      <option value="all">{lang === 'bn' ? 'সকল ১৮টি বিষয়' : 'All 18 Topics'}</option>
                      {hub.categories.map((c) => (
                        <option key={c.id} value={c.slug}>
                          {lang === 'bn' ? c.nameBn : c.nameEn} ({c.questionCount || 0})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1 text-stone-600 dark:text-stone-400">
                      {lang === 'bn' ? 'কঠিন্যের স্তর' : 'Difficulty'}
                    </label>
                    <select
                      value={selectedDifficulty}
                      onChange={(e) => setSelectedDifficulty(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18]"
                    >
                      {hub.difficulties.map((d) => (
                        <option key={d} value={d}>
                          {lang === 'bn' ? difficultyLabels[d]?.bn || d : difficultyLabels[d]?.en || d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1 text-stone-600 dark:text-stone-400">
                      {lang === 'bn' ? 'নির্দিষ্ট জেলা (ঐচ্ছিক)' : 'District (Optional)'}
                    </label>
                    <select
                      value={selectedDistrict}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18]"
                    >
                      <option value="all">{lang === 'bn' ? 'সকল জেলা' : 'All Districts'}</option>
                      {hub.districtsWithQuestions.map((d) => (
                        <option key={d.id} value={d.slug}>
                          {lang === 'bn' ? d.nameBn : d.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  {!dbUser && (
                    <div>
                      <label className="block text-xs font-semibold mb-1 text-stone-600 dark:text-stone-400">
                        {lang === 'bn' ? 'আপনার নাম (ঐচ্ছিক)' : 'Your Name (Optional)'}
                      </label>
                      <input
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder={lang === 'bn' ? 'লিডারবোর্ডের জন্য নাম' : 'Name for leaderboard'}
                        className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18]"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={starting}
                  onClick={() => startQuiz()}
                  className="px-6 py-3 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  {starting
                    ? lang === 'bn'
                      ? 'কুইজ প্রস্তুত হচ্ছে...'
                      : 'Preparing Quiz...'
                    : lang === 'bn'
                    ? 'কাস্টম কুইজ শুরু করুন'
                    : 'Start Custom Quiz'}
                </button>
              </div>
            )}
          </div>

          {/* Searchable 18 Topics Grid */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-xl font-bold">
                {lang === 'bn' ? 'পছন্দের বিষয় বেছে খেলুন (১৮টি বিষয়)' : 'Play by History Topic (18 Categories)'}
              </h2>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute start-3 top-2.5 text-stone-400" />
                <input
                  type="text"
                  value={topicSearch}
                  onChange={(e) => setTopicSearch(e.target.value)}
                  placeholder={lang === 'bn' ? 'বিষয় খুঁজুন...' : 'Filter topics...'}
                  className="w-full ps-9 pe-3 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  disabled={starting}
                  onClick={() => {
                    setSelectedCategory(cat.slug);
                    void startQuiz('quick', cat.slug, 'all');
                  }}
                  className="text-start p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <h3 className="font-bold text-sm sm:text-base">{lang === 'bn' ? cat.nameBn : cat.nameEn}</h3>
                      <span className="text-xs font-mono-num text-stone-500 shrink-0">
                        {cat.questionCount || 0} Qs
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                      {lang === 'bn' ? cat.descriptionBn : cat.descriptionEn}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A]">
                    {lang === 'bn' ? 'এই বিষয়ে খেলুন →' : 'Play Topic →'}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : tab === 'leaderboard' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all_time', bn: 'সর্বকালীন (XP)', en: 'All-Time (XP)' },
                { id: 'weekly', bn: 'সাপ্তাহিক', en: 'Weekly' },
                { id: 'monthly', bn: 'মাসিক', en: 'Monthly' },
                { id: 'district', bn: 'জেলাভিত্তিক', en: 'By District' },
              ] as const
            ).map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setLbScope(sc.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  lbScope === sc.id ? 'bg-[#14532D] text-white' : 'bg-stone-200/70 dark:bg-stone-800'
                }`}
              >
                {lang === 'bn' ? sc.bn : sc.en}
              </button>
            ))}
            {lbScope === 'district' && hub && (
              <select
                value={lbDistrict}
                onChange={(e) => setLbDistrict(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
              >
                <option value="">{lang === 'bn' ? 'জেলা নির্বাচন করুন' : 'Select District'}</option>
                {hub.allDistricts.map((d) => (
                  <option key={d.id} value={d.slug}>
                    {lang === 'bn' ? d.nameBn : d.nameEn}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] overflow-hidden">
            {leaderboard.length === 0 ? (
              <div className="p-10 text-center text-sm text-stone-500">
                {lang === 'bn'
                  ? 'এই বিভাগে এখনো কোনো স্কোর নথিভুক্ত হয়নি। প্রথম অংশগ্রহণকারী হোন!'
                  : 'No scores recorded in this leaderboard scope yet. Be the first!'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-stone-50 dark:bg-[#131B18] text-xs text-stone-500">
                    <tr>
                      <th className="py-3 px-4 text-start">#</th>
                      <th className="py-3 px-4 text-start">{lang === 'bn' ? 'অংশগ্রহণকারী' : 'Scholar'}</th>
                      <th className="py-3 px-4 text-end">{lang === 'bn' ? 'স্কোর / XP' : 'Score / XP'}</th>
                      <th className="py-3 px-4 text-end">{lang === 'bn' ? 'সঠিকতা' : 'Accuracy'}</th>
                      <th className="py-3 px-4 text-end">{lang === 'bn' ? 'কুইজ' : 'Quizzes'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                    {leaderboard.map((row) => (
                      <tr key={row.rank}>
                        <td className="py-3 px-4 font-mono-num font-bold text-[#A17A2F]">#{row.rank}</td>
                        <td className="py-3 px-4 font-semibold">{row.name}</td>
                        <td className="py-3 px-4 text-end font-mono-num font-bold text-[#14532D] dark:text-[#D4AF6A]">
                          {row.score}
                        </td>
                        <td className="py-3 px-4 text-end font-mono-num">{row.accuracyPct}%</td>
                        <td className="py-3 px-4 text-end font-mono-num">{row.quizzes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {!dbUser ? (
            <div className="p-10 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] text-center space-y-3">
              <p className="text-sm text-stone-600 dark:text-stone-400">
                {lang === 'bn'
                  ? 'আপনার কুইজের ইতিহাস, XP এবং ব্যাজ দেখতে গুগল দিয়ে লগইন করুন।'
                  : 'Sign in with Google to view your personal history quiz statistics and unlocked badges.'}
              </p>
              <button
                type="button"
                onClick={loginWithGoogle}
                className="px-5 py-2.5 bg-[#14532D] text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                {lang === 'bn' ? 'লগইন করুন' : 'Sign In'}
              </button>
            </div>
          ) : (
            <>
              <div className="p-6 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                <h3 className="text-base font-bold mb-3">{lang === 'bn' ? 'অর্জিত ব্যাজসমূহ' : 'Earned Achievement Badges'}</h3>
                {myProgress?.stats?.badgesJson?.length ? (
                  <div className="flex flex-wrap gap-2.5">
                    {myProgress.stats.badgesJson.map((b) => (
                      <div
                        key={b.id}
                        className="px-3.5 py-2 rounded-xl bg-[#F3EFE6] dark:bg-[#131B18] border border-[#C59B48]/40 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Award className="w-4 h-4 text-[#A17A2F]" />
                        {lang === 'bn' ? b.nameBn : b.nameEn}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-stone-500">
                    {lang === 'bn'
                      ? 'প্রথম কুইজ সম্পন্ন করে আপনার প্রথম ব্যাজ অর্জন করুন!'
                      : 'Complete your first quiz to unlock your first scholar badge!'}
                  </p>
                )}
              </div>

              <div className="p-6 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                <h3 className="text-base font-bold mb-3">{lang === 'bn' ? 'সাম্প্রতিক কুইজ ইতিহাস' : 'Recent Quiz Attempts'}</h3>
                {myProgress?.recentAttempts?.length ? (
                  <div className="divide-y divide-stone-100 dark:divide-stone-800 text-sm">
                    {myProgress.recentAttempts.map((a) => (
                      <div key={a.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-semibold capitalize">{a.mode}</span>
                          <span className="text-xs text-stone-500 ms-2">
                            {new Date(a.completedAt || a.startedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-mono-num">
                          <span>
                            {a.correctCount}/{a.totalQuestions} ({a.accuracyPct}%)
                          </span>
                          <span className="font-bold text-[#14532D] dark:text-[#D4AF6A]">+{a.xpEarned} XP</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-stone-500">
                    {lang === 'bn' ? 'এখনো কোনো কুইজ সম্পন্ন করা হয়নি।' : 'No completed quizzes yet.'}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
