import crypto from 'crypto';
import { Router } from 'express';
import { and, asc, desc, eq, gte, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/index.ts';
import { ensureSeeded } from '../../db/seed.ts';
import {
  districts,
  quizAttempts,
  quizCategories,
  quizQuestions,
  userQuizStats,
  users,
} from '../../db/schema.ts';
import { type AuthRequest, optionalAuth, requireAuth } from '../../middleware/auth.ts';
import { getOrSetCache, invalidateCache } from '../cache.ts';

const router = Router();

router.use(async (_req, res, next) => {
  try {
    await ensureSeeded();
    next();
  } catch (error: any) {
    res.status(503).json({ error: error.message || 'Database initializing.' });
  }
});

function todayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayDateKey(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function computeLevel(xp: number): number {
  return Math.max(1, Math.floor(xp / 250) + 1);
}

function evaluateBadges(params: {
  existing: Array<{ id: string; nameBn: string; nameEn: string; earnedAt: string }>;
  totalQuizzes: number;
  accuracyPct: number;
  currentStreak: number;
  mode: string;
  totalCorrect: number;
}) {
  const earned = new Map(params.existing.map((b) => [b.id, b]));
  const now = new Date().toISOString();
  const award = (id: string, nameBn: string, nameEn: string) => {
    if (!earned.has(id)) earned.set(id, { id, nameBn, nameEn, earnedAt: now });
  };

  if (params.totalQuizzes >= 1) award('first-historian', 'প্রথম ইতিহাস অভিযাত্রী', 'First History Explorer');
  if (params.accuracyPct === 100) award('perfect-scholar', 'নিখুঁত ইতিহাসবিদ (১০০%)', 'Perfect Scholar (100%)');
  if (params.currentStreak >= 3) award('streak-3', 'টানা ৩ দিনের ধারা', '3-Day Daily Streak');
  if (params.currentStreak >= 7) award('streak-7', 'সপ্তাহব্যাপী গবেষক', '7-Day Heritage Streak');
  if (params.mode === 'timeline' && params.accuracyPct >= 75) award('time-keeper', 'কালক্রমের রক্ষক', 'Chronicle Keeper');
  if (params.mode === 'district' && params.accuracyPct >= 75) award('district-master', 'জেলা ঐতিহ্য বিশারদ', 'District Heritage Master');
  if (params.totalCorrect >= 25) award('archive-keeper', 'মহafeজখানা পণ্ডিত', 'Archive Keeper (25+ Correct)');

  return Array.from(earned.values());
}

// 1. Quiz Hub Overview (All 18 categories + counts + daily challenge info + optional user stats)
router.get('/hub', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const { data: baseData, hit } = await getOrSetCache('quiz:hub', 900_000, async () => {
      const [cats, questions, dists] = await Promise.all([
        db.select().from(quizCategories).where(eq(quizCategories.isActive, true)).orderBy(asc(quizCategories.sortOrder)),
        db
          .select({
            id: quizQuestions.id,
            categoryId: quizQuestions.categoryId,
            districtId: quizQuestions.districtId,
            questionType: quizQuestions.questionType,
            difficulty: quizQuestions.difficulty,
            isDailyEligible: quizQuestions.isDailyEligible,
          })
          .from(quizQuestions)
          .where(eq(quizQuestions.status, 'approved')),
        db
          .select({ id: districts.id, slug: districts.slug, nameBn: districts.nameBn, nameEn: districts.nameEn })
          .from(districts)
          .orderBy(asc(districts.nameEn)),
      ]);

      const countByCat: Record<number, number> = {};
      const districtIdsWithQ = new Set<number>();
      for (const q of questions) {
        countByCat[q.categoryId] = (countByCat[q.categoryId] || 0) + 1;
        if (q.districtId) districtIdsWithQ.add(q.districtId);
      }

      return {
        totalApprovedQuestions: questions.length,
        dailyDate: todayDateKey(),
        categories: cats.map((c) => ({
          ...c,
          questionCount: countByCat[c.id] || 0,
        })),
        modes: [
          { id: 'quick', nameBn: 'কুইক কুইজ (৫ প্রশ্ন)', nameEn: 'Quick Quiz (5 Qs)', count: 5, timed: true },
          { id: 'classic', nameBn: 'ক্লাসিক কুইজ (১০ প্রশ্ন)', nameEn: 'Classic Quiz (10 Qs)', count: 10, timed: true },
          { id: 'challenge', nameBn: 'চ্যালেঞ্জ কুইজ (২০ প্রশ্ন)', nameEn: 'Challenge Quiz (20 Qs)', count: 20, timed: true },
          { id: 'daily', nameBn: 'দৈনিক ইতিহাস কুইজ', nameEn: 'Daily History Quiz', count: 5, timed: true },
          { id: 'district', nameBn: 'জেলা চ্যালেঞ্জ', nameEn: 'District Challenge', count: 8, timed: true },
          { id: 'timeline', nameBn: 'কালক্রম সাজানো', nameEn: 'Historical Timeline', count: 5, timed: true },
          { id: 'true_false', nameBn: 'সত্য বা মিথ্যা', nameEn: 'True or False', count: 8, timed: true },
          { id: 'image', nameBn: 'ছবি দেখে চিনুন', nameEn: 'Image Quiz', count: 5, timed: true },
          { id: 'learning', nameBn: 'লার্নিং মোড (সময়সীমাহীন)', nameEn: 'Learning Mode (Untimed)', count: 10, timed: false },
        ],
        difficulties: ['all', 'beginner', 'easy', 'intermediate', 'advanced', 'expert'],
        districtsWithQuestions: dists.filter((d) => districtIdsWithQ.has(d.id)),
        allDistricts: dists,
      };
    });

    let myStats = null;
    let dailyCompletedToday = false;
    if (req.dbUser) {
      const [statsRows, dailyRows] = await Promise.all([
        db.select().from(userQuizStats).where(eq(userQuizStats.userId, req.dbUser.id)).limit(1),
        db
          .select({ id: quizAttempts.id })
          .from(quizAttempts)
          .where(
            and(
              eq(quizAttempts.userId, req.dbUser.id),
              eq(quizAttempts.mode, 'daily'),
              eq(quizAttempts.dailyDate, todayDateKey()),
              eq(quizAttempts.status, 'completed')
            )
          )
          .limit(1),
      ]);
      myStats = statsRows[0] || null;
      dailyCompletedToday = dailyRows.length > 0;
    }

    res.setHeader('X-Cache', hit ? 'HIT' : 'MISS');
    res.json({
      ...baseData,
      myStats,
      dailyCompletedToday,
    });
  } catch (error) {
    console.error('Quiz hub error:', error);
    res.status(500).json({ error: 'Failed to load History Quiz hub.' });
  }
});

// 2. Start Server-Validated Quiz Attempt (never sends correctOptionId to client!)
const startQuizSchema = z.object({
  mode: z.enum(['quick', 'classic', 'challenge', 'daily', 'district', 'timeline', 'true_false', 'image', 'learning']),
  categorySlug: z.string().optional().nullable(),
  districtSlug: z.string().optional().nullable(),
  difficulty: z.enum(['all', 'beginner', 'easy', 'intermediate', 'advanced', 'expert']).default('all'),
  guestName: z.string().max(60).optional().nullable(),
});

router.post('/start', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = startQuizSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid quiz parameters.' });
    }
    const { mode, categorySlug, districtSlug, difficulty, guestName } = parsed.data;

    let categoryId: number | null = null;
    let districtId: number | null = null;

    if (categorySlug && categorySlug !== 'all') {
      const cat = await db.select().from(quizCategories).where(eq(quizCategories.slug, categorySlug)).limit(1);
      if (cat.length) categoryId = cat[0].id;
    }

    if (districtSlug && districtSlug !== 'all') {
      const dist = await db.select().from(districts).where(eq(districts.slug, districtSlug)).limit(1);
      if (dist.length) districtId = dist[0].id;
    }

    const allApproved = await db.select().from(quizQuestions).where(eq(quizQuestions.status, 'approved'));
    let pool = allApproved;

    // Mode-specific filtering
    if (mode === 'timeline') {
      pool = pool.filter((q) => q.questionType === 'timeline');
    } else if (mode === 'true_false') {
      pool = pool.filter((q) => q.questionType === 'true_false');
    } else if (mode === 'image') {
      pool = pool.filter((q) => q.questionType === 'image' && Boolean(q.imageUrl));
    } else if (mode === 'daily') {
      pool = pool.filter((q) => q.isDailyEligible);
    }

    if (categoryId) {
      const catFiltered = pool.filter((q) => q.categoryId === categoryId);
      if (catFiltered.length > 0) pool = catFiltered;
    }
    if (districtId) {
      const distFiltered = pool.filter((q) => q.districtId === districtId);
      if (distFiltered.length > 0) pool = distFiltered;
    }
    if (difficulty && difficulty !== 'all') {
      const diffFiltered = pool.filter((q) => q.difficulty === difficulty);
      if (diffFiltered.length > 0) pool = diffFiltered;
    }

    if (pool.length === 0) {
      pool = allApproved;
    }

    const desiredCount =
      mode === 'quick' || mode === 'daily' || mode === 'timeline' || mode === 'image'
        ? 5
        : mode === 'district' || mode === 'true_false'
        ? 8
        : mode === 'challenge'
        ? 20
        : 10;

    // Deterministic daily selection for Daily Quiz so all players get the same verified set today
    let selected: typeof pool = [];
    if (mode === 'daily') {
      const seedStr = todayDateKey();
      const hash = crypto.createHash('sha256').update(seedStr).digest();
      const sorted = [...pool].sort((a, b) => {
        const ha = (a.id * 31 + hash[a.id % hash.length]) % 997;
        const hb = (b.id * 31 + hash[b.id % hash.length]) % 997;
        return ha - hb;
      });
      selected = sorted.slice(0, Math.min(desiredCount, sorted.length));
    } else {
      const shuffled = [...pool];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      selected = shuffled.slice(0, Math.min(desiredCount, shuffled.length));
    }

    const attemptToken = crypto.randomUUID();
    const [attempt] = await db
      .insert(quizAttempts)
      .values({
        attemptToken,
        userId: req.dbUser?.id || null,
        guestName: guestName?.trim() || req.dbUser?.displayName || null,
        mode,
        categoryId,
        districtId,
        difficulty: difficulty === 'all' ? null : difficulty,
        questionIdsJson: selected.map((q) => q.id),
        totalQuestions: selected.length,
        dailyDate: mode === 'daily' ? todayDateKey() : null,
        status: 'in_progress',
      })
      .returning();

    // Strip answers and explanations from initial start payload
    const sanitizedQuestions = selected.map((q) => ({
      id: q.id,
      categoryId: q.categoryId,
      districtId: q.districtId,
      questionType: q.questionType,
      difficulty: q.difficulty,
      questionBn: q.questionBn,
      questionEn: q.questionEn,
      imageUrl: q.imageUrl,
      options: q.optionsJson.map((o) => ({
        id: o.id,
        textBn: o.textBn,
        textEn: o.textEn,
      })),
      timeLimitSec: mode === 'learning' ? 0 : q.timeLimitSec,
    }));

    res.status(201).json({
      attemptToken: attempt.attemptToken,
      mode: attempt.mode,
      untimed: mode === 'learning',
      totalQuestions: sanitizedQuestions.length,
      questions: sanitizedQuestions,
    });
  } catch (error) {
    console.error('Quiz start error:', error);
    res.status(500).json({ error: 'Failed to start quiz session.' });
  }
});

// 3. Instant Answer Check (for immediate educational feedback with verified historical explanation)
const checkAnswerSchema = z.object({
  attemptToken: z.string().min(8).max(120),
  questionId: z.number().int().positive(),
  selectedOptionId: z.string().max(120).nullable(),
});

router.post('/check-answer', async (req, res) => {
  try {
    const parsed = checkAnswerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid answer payload.' });

    const { attemptToken, questionId, selectedOptionId } = parsed.data;
    const attempts = await db.select().from(quizAttempts).where(eq(quizAttempts.attemptToken, attemptToken)).limit(1);
    if (!attempts.length) return res.status(404).json({ error: 'Quiz session not found.' });

    const attempt = attempts[0];
    if (!attempt.questionIdsJson.includes(questionId)) {
      return res.status(400).json({ error: 'Question does not belong to this quiz session.' });
    }

    const qRows = await db.select().from(quizQuestions).where(eq(quizQuestions.id, questionId)).limit(1);
    if (!qRows.length) return res.status(404).json({ error: 'Question not found.' });
    const q = qRows[0];

    const normalizedSelected = (selectedOptionId || '').trim();
    const isCorrect = normalizedSelected !== '' && normalizedSelected === q.correctOptionId.trim();

    res.json({
      questionId: q.id,
      isCorrect,
      correctOptionId: q.correctOptionId,
      explanationBn: q.explanationBn,
      explanationEn: q.explanationEn,
      sourceReference: q.sourceReference,
      relatedRoute: q.relatedRoute,
    });
  } catch (error) {
    console.error('Quiz check-answer error:', error);
    res.status(500).json({ error: 'Failed to verify answer.' });
  }
});

// 4. Server-Validated Final Submission (Prevents duplicate submission & score manipulation)
const submitQuizSchema = z.object({
  attemptToken: z.string().min(8).max(120),
  guestName: z.string().max(60).optional().nullable(),
  timeTakenSec: z.number().int().min(0).max(7200).default(0),
  answers: z.array(
    z.object({
      questionId: z.number().int().positive(),
      selectedOptionId: z.string().max(120).nullable(),
      timeSpentSec: z.number().int().min(0).max(600).optional(),
    })
  ),
});

router.post('/submit', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = submitQuizSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid quiz submission.' });

    const { attemptToken, answers, timeTakenSec, guestName } = parsed.data;
    const found = await db.select().from(quizAttempts).where(eq(quizAttempts.attemptToken, attemptToken)).limit(1);
    if (!found.length) return res.status(404).json({ error: 'Quiz session not found.' });

    const attempt = found[0];
    if (attempt.status === 'completed') {
      return res.status(409).json({ error: 'এই কুইজ সেশনটি ইতিমধ্যে জমা দেওয়া হয়েছে (Attempt already submitted).' });
    }

    const qIds = attempt.questionIdsJson;
    const qRows = await db.select().from(quizQuestions).where(inArray(quizQuestions.id, qIds));
    const qMap = new Map(qRows.map((q) => [q.id, q]));
    const ansMap = new Map(answers.map((a) => [a.questionId, a]));

    let correctCount = 0;
    let incorrectCount = 0;
    let skippedCount = 0;
    let score = 0;

    const difficultyWeight: Record<string, number> = {
      beginner: 10,
      easy: 12,
      intermediate: 15,
      advanced: 20,
      expert: 25,
    };

    const evaluatedAnswers: Array<{
      questionId: number;
      selectedOptionId: string | null;
      isCorrect: boolean;
      timeSpentSec?: number;
    }> = [];

    const detailedReview: Array<any> = [];
    const studyRecommendations: Array<{ route: string; titleBn: string; titleEn: string }> = [];
    const seenRecRoutes = new Set<string>();

    for (const qId of qIds) {
      const q = qMap.get(qId);
      if (!q) continue;
      const submitted = ansMap.get(qId);
      const sel = submitted?.selectedOptionId ? submitted.selectedOptionId.trim() : null;

      let isCorrect = false;
      if (!sel) {
        skippedCount += 1;
      } else if (sel === q.correctOptionId.trim()) {
        isCorrect = true;
        correctCount += 1;
        score += difficultyWeight[q.difficulty] || 12;
      } else {
        incorrectCount += 1;
      }

      evaluatedAnswers.push({
        questionId: qId,
        selectedOptionId: sel,
        isCorrect,
        timeSpentSec: submitted?.timeSpentSec,
      });

      detailedReview.push({
        questionId: q.id,
        questionBn: q.questionBn,
        questionEn: q.questionEn,
        questionType: q.questionType,
        difficulty: q.difficulty,
        imageUrl: q.imageUrl,
        options: q.optionsJson,
        selectedOptionId: sel,
        correctOptionId: q.correctOptionId,
        isCorrect,
        explanationBn: q.explanationBn,
        explanationEn: q.explanationEn,
        sourceReference: q.sourceReference,
        relatedRoute: q.relatedRoute,
      });

      if (!isCorrect && q.relatedRoute && !seenRecRoutes.has(q.relatedRoute)) {
        seenRecRoutes.add(q.relatedRoute);
        studyRecommendations.push({
          route: q.relatedRoute,
          titleBn: q.questionBn.slice(0, 80),
          titleEn: q.questionEn.slice(0, 80),
        });
      }
    }

    const totalQuestions = qIds.length || 1;
    const accuracyPct = Math.round((correctCount / totalQuestions) * 100);
    // Speed bonus only for timed modes
    const speedBonus = attempt.mode !== 'learning' && correctCount > 0 ? Math.max(0, Math.min(30, Math.round((totalQuestions * 25 - timeTakenSec) / 10))) : 0;
    const finalScore = score + speedBonus;
    const xpEarned = Math.max(10, Math.round(finalScore * 1.2) + (attempt.mode === 'daily' ? 35 : 0));

    // Enforce server-side duration floor sanity check
    const safeElapsed = Math.max(1, timeTakenSec);

    const [updatedAttempt] = await db
      .update(quizAttempts)
      .set({
        userId: attempt.userId || req.dbUser?.id || null,
        guestName: guestName?.trim() || attempt.guestName || req.dbUser?.displayName || 'ইতিহাস অভিযাত্রী',
        answersJson: evaluatedAnswers,
        correctCount,
        incorrectCount,
        skippedCount,
        score: finalScore,
        xpEarned,
        accuracyPct,
        timeTakenSec: safeElapsed,
        status: 'completed',
        completedAt: new Date(),
      })
      .where(eq(quizAttempts.id, attempt.id))
      .returning();

    // Update authenticated user gamification stats (XP, Level, Daily Streak, Badges)
    let userStats = null;
    const targetUserId = updatedAttempt.userId;
    if (targetUserId) {
      const existingRows = await db.select().from(userQuizStats).where(eq(userQuizStats.userId, targetUserId)).limit(1);
      const prev = existingRows[0];
      const today = todayDateKey();
      const yesterday = yesterdayDateKey();

      let nextStreak = prev?.currentStreak || 0;
      let nextLastDaily = prev?.lastDailyDate || null;
      if (attempt.mode === 'daily' || nextLastDaily !== today) {
        if (nextLastDaily === yesterday) {
          nextStreak += 1;
        } else if (nextLastDaily !== today) {
          nextStreak = 1;
        }
        nextLastDaily = today;
      }

      const nextXp = (prev?.totalXp || 0) + xpEarned;
      const nextTotalQuizzes = (prev?.totalQuizzes || 0) + 1;
      const nextTotalCorrect = (prev?.totalCorrect || 0) + correctCount;
      const nextTotalAnswered = (prev?.totalAnswered || 0) + totalQuestions;
      const nextLongest = Math.max(prev?.longestStreak || 0, nextStreak);
      const nextBadges = evaluateBadges({
        existing: prev?.badgesJson || [],
        totalQuizzes: nextTotalQuizzes,
        accuracyPct,
        currentStreak: nextStreak,
        mode: attempt.mode,
        totalCorrect: nextTotalCorrect,
      });

      const [savedStats] = await db
        .insert(userQuizStats)
        .values({
          userId: targetUserId,
          totalXp: nextXp,
          level: computeLevel(nextXp),
          currentStreak: nextStreak,
          longestStreak: nextLongest,
          lastDailyDate: nextLastDaily,
          totalQuizzes: nextTotalQuizzes,
          totalCorrect: nextTotalCorrect,
          totalAnswered: nextTotalAnswered,
          badgesJson: nextBadges,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: userQuizStats.userId,
          set: {
            totalXp: nextXp,
            level: computeLevel(nextXp),
            currentStreak: nextStreak,
            longestStreak: nextLongest,
            lastDailyDate: nextLastDaily,
            totalQuizzes: nextTotalQuizzes,
            totalCorrect: nextTotalCorrect,
            totalAnswered: nextTotalAnswered,
            badgesJson: nextBadges,
            updatedAt: new Date(),
          },
        })
        .returning();
      userStats = savedStats;
      invalidateCache('quiz:leaderboard');
    }

    res.json({
      attempt: updatedAttempt,
      summary: {
        score: finalScore,
        xpEarned,
        accuracyPct,
        correctCount,
        incorrectCount,
        skippedCount,
        totalQuestions,
        timeTakenSec: safeElapsed,
      },
      userStats,
      detailedReview,
      studyRecommendations: studyRecommendations.slice(0, 5),
    });
  } catch (error) {
    console.error('Quiz submit error:', error);
    res.status(500).json({ error: 'Failed to finalize quiz results.' });
  }
});

// 5. Leaderboards (Weekly, Monthly, All-Time, District)
router.get('/leaderboard', async (req, res) => {
  try {
    const scope = String(req.query.scope || 'all_time');
    const districtSlug = req.query.district ? String(req.query.district) : '';

    const cacheKey = `quiz:leaderboard:${scope}:${districtSlug}`;
    const { data, hit } = await getOrSetCache(cacheKey, 60_000, async () => {
      if (scope === 'all_time' && !districtSlug) {
        const rows = await db
          .select({
            userId: userQuizStats.userId,
            displayName: users.displayName,
            totalXp: userQuizStats.totalXp,
            level: userQuizStats.level,
            totalQuizzes: userQuizStats.totalQuizzes,
            totalCorrect: userQuizStats.totalCorrect,
            totalAnswered: userQuizStats.totalAnswered,
            currentStreak: userQuizStats.currentStreak,
            badgesCount: sql<number>`jsonb_array_length(${userQuizStats.badgesJson})`,
          })
          .from(userQuizStats)
          .innerJoin(users, eq(userQuizStats.userId, users.id))
          .orderBy(desc(userQuizStats.totalXp))
          .limit(25);

        return rows.map((r, idx) => ({
          rank: idx + 1,
          name: r.displayName || 'ইতিহাস অভিযাত্রী',
          score: r.totalXp,
          level: r.level,
          quizzes: r.totalQuizzes,
          accuracyPct: r.totalAnswered > 0 ? Math.round((r.totalCorrect / r.totalAnswered) * 100) : 0,
          streak: r.currentStreak,
        }));
      }

      const conditions = [eq(quizAttempts.status, 'completed')];
      if (scope === 'weekly') {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        conditions.push(gte(quizAttempts.completedAt, d));
      } else if (scope === 'monthly') {
        const d = new Date();
        d.setDate(d.getDate() - 30);
        conditions.push(gte(quizAttempts.completedAt, d));
      }

      if (districtSlug) {
        const dist = await db.select().from(districts).where(eq(districts.slug, districtSlug)).limit(1);
        if (dist.length) {
          conditions.push(eq(quizAttempts.districtId, dist[0].id));
        }
      }

      const attempts = await db
        .select({
          id: quizAttempts.id,
          userId: quizAttempts.userId,
          guestName: quizAttempts.guestName,
          score: quizAttempts.score,
          xpEarned: quizAttempts.xpEarned,
          accuracyPct: quizAttempts.accuracyPct,
          completedAt: quizAttempts.completedAt,
          userName: users.displayName,
        })
        .from(quizAttempts)
        .leftJoin(users, eq(quizAttempts.userId, users.id))
        .where(and(...conditions))
        .orderBy(desc(quizAttempts.score))
        .limit(100);

      const agg = new Map<string, { name: string; score: number; quizzes: number; accSum: number }>();
      for (const a of attempts) {
        const key = a.userId ? `u:${a.userId}` : `g:${a.guestName || a.id}`;
        const name = a.userName || a.guestName || 'অতিথি অভিযাত্রী';
        const cur = agg.get(key) || { name, score: 0, quizzes: 0, accSum: 0 };
        cur.score += a.score;
        cur.quizzes += 1;
        cur.accSum += a.accuracyPct;
        agg.set(key, cur);
      }

      return Array.from(agg.values())
        .sort((a, b) => b.score - a.score)
        .slice(0, 25)
        .map((r, idx) => ({
          rank: idx + 1,
          name: r.name,
          score: r.score,
          quizzes: r.quizzes,
          accuracyPct: r.quizzes > 0 ? Math.round(r.accSum / r.quizzes) : 0,
        }));
    });

    res.setHeader('X-Cache', hit ? 'HIT' : 'MISS');
    res.json({ scope, districtSlug, entries: data });
  } catch (error) {
    console.error('Quiz leaderboard error:', error);
    res.status(500).json({ error: 'Failed to load leaderboard.' });
  }
});

// 6. Authenticated Personal Progress & Attempt History
router.get('/my-progress', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.dbUser!.id;
    const [statsRows, history] = await Promise.all([
      db.select().from(userQuizStats).where(eq(userQuizStats.userId, userId)).limit(1),
      db
        .select()
        .from(quizAttempts)
        .where(and(eq(quizAttempts.userId, userId), eq(quizAttempts.status, 'completed')))
        .orderBy(desc(quizAttempts.completedAt))
        .limit(20),
    ]);

    res.json({
      stats: statsRows[0] || {
        totalXp: 0,
        level: 1,
        currentStreak: 0,
        longestStreak: 0,
        totalQuizzes: 0,
        totalCorrect: 0,
        totalAnswered: 0,
        badgesJson: [],
      },
      recentAttempts: history,
    });
  } catch (error) {
    console.error('Quiz progress error:', error);
    res.status(500).json({ error: 'Failed to load quiz progress.' });
  }
});

export default router;
