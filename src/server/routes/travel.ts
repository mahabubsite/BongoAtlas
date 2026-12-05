import crypto from 'crypto';
import { Router } from 'express';
import { and, asc, desc, eq, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/index.ts';
import { ensureSeeded } from '../../db/seed.ts';
import {
  districts,
  divisions,
  historicalPlaces,
  travelItineraries,
  travelReviews,
} from '../../db/schema.ts';
import { type AuthRequest, optionalAuth, requireAuth } from '../../middleware/auth.ts';
import { getOrSetCache, invalidateCache } from '../cache.ts';
import { haversineKm } from './public.ts';

const router = Router();

router.use(async (_req, res, next) => {
  try {
    await ensureSeeded();
    next();
  } catch (error: any) {
    res.status(503).json({ error: error.message || 'Database initializing.' });
  }
});

// 1. Travel Destination Discovery (15 categories, seasonal, division, district, search)
router.get('/destinations', async (req, res) => {
  try {
    const travelCategory = req.query.category ? String(req.query.category) : 'all';
    const season = req.query.season ? String(req.query.season) : 'all';
    const divisionSlug = req.query.division ? String(req.query.division) : 'all';
    const districtSlug = req.query.district ? String(req.query.district) : 'all';
    const q = req.query.q ? String(req.query.q).trim().toLowerCase() : '';

    const cacheKey = `travel:destinations:${travelCategory}:${season}:${divisionSlug}:${districtSlug}:${q}`;
    const { data, hit } = await getOrSetCache(cacheKey, 900_000, async () => {
      const [allPlaces, allDists, allDivs] = await Promise.all([
        db
          .select({
            id: historicalPlaces.id,
            slug: historicalPlaces.slug,
            districtId: historicalPlaces.districtId,
            category: historicalPlaces.category,
            travelCategory: historicalPlaces.travelCategory,
            bestSeason: historicalPlaces.bestSeason,
            nameBn: historicalPlaces.nameBn,
            nameEn: historicalPlaces.nameEn,
            coverImage: historicalPlaces.coverImage,
            exactLocationBn: historicalPlaces.exactLocationBn,
            exactLocationEn: historicalPlaces.exactLocationEn,
            latitude: historicalPlaces.latitude,
            longitude: historicalPlaces.longitude,
            establishedPeriodBn: historicalPlaces.establishedPeriodBn,
            summaryBn: historicalPlaces.summaryBn,
            summaryEn: historicalPlaces.summaryEn,
            travelInfoJson: historicalPlaces.travelInfoJson,
            isFeatured: historicalPlaces.isFeatured,
            viewCount: historicalPlaces.viewCount,
          })
          .from(historicalPlaces)
          .where(and(eq(historicalPlaces.isPublished, true), isNull(historicalPlaces.deletedAt)))
          .orderBy(desc(historicalPlaces.isFeatured), desc(historicalPlaces.viewCount), asc(historicalPlaces.id)),
        db
          .select({
            id: districts.id,
            divisionId: districts.divisionId,
            slug: districts.slug,
            nameBn: districts.nameBn,
            nameEn: districts.nameEn,
          })
          .from(districts),
        db
          .select({
            id: divisions.id,
            slug: divisions.slug,
            nameBn: divisions.nameBn,
            nameEn: divisions.nameEn,
          })
          .from(divisions),
      ]);

      const distById = new Map(allDists.map((d) => [d.id, d]));
      const divById = new Map(allDivs.map((d) => [d.id, d]));

      let enriched = allPlaces.map((p) => {
        const dist = distById.get(p.districtId) || null;
        const div = dist ? divById.get(dist.divisionId) || null : null;
        return {
          ...p,
          district: dist,
          division: div,
        };
      });

      if (travelCategory !== 'all') {
        enriched = enriched.filter((p) => p.travelCategory === travelCategory || p.category === travelCategory);
      }
      if (season !== 'all') {
        enriched = enriched.filter((p) => p.bestSeason === season || p.bestSeason === 'all_year');
      }
      if (divisionSlug !== 'all') {
        enriched = enriched.filter((p) => p.division?.slug === divisionSlug);
      }
      if (districtSlug !== 'all') {
        enriched = enriched.filter((p) => p.district?.slug === districtSlug);
      }
      if (q) {
        enriched = enriched.filter((p) =>
          `${p.nameBn} ${p.nameEn} ${p.summaryBn} ${p.summaryEn} ${p.district?.nameBn || ''} ${p.district?.nameEn || ''}`
            .toLowerCase()
            .includes(q)
        );
      }

      return {
        destinations: enriched,
        divisions: allDivs,
        districts: allDists,
      };
    });

    res.setHeader('X-Cache', hit ? 'HIT' : 'MISS');
    res.json(data);
  } catch (error) {
    console.error('Travel destinations error:', error);
    res.status(500).json({ error: 'Failed to load travel destinations.' });
  }
});

// 2. International Visitor Support Center Guide (Honest official-reference data with explicit verification date)
router.get('/foreign-visitor-guide', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=600');
  res.json({
    lastVerifiedDate: '2026-11-30',
    advisoryNoticeBn:
      'ভিসা নীতি, ভ্রমণ ফি ও প্রবেশানুমতি সরকারি নির্দেশনা অনুযায়ী পরিবর্তিত হতে পারে। ভ্রমণের আগে অবশ্যই বাংলাদেশ ইমিগ্রেশন ও সংশ্লিষ্ট দূতাবাসের অফিসিয়াল পোর্টাল থেকে সর্বশেষ তথ্য যাচাই করুন।',
    advisoryNoticeEn:
      'Visa eligibility, entry fees, and travel permits are governed by official regulations and may change. Always confirm current requirements directly with the Bangladesh Department of Immigration & Passports or your nearest Bangladesh Embassy before traveling.',
    visaAndEntry: {
      officialPortal: 'https://www.visa.gov.bd/',
      passportValidityEn: 'Minimum 6 months remaining passport validity and at least 2 blank pages recommended.',
      passportValidityBn: 'পাসপোর্টের কমপক্ষে ৬ মাসের মেয়াদ ও ২টি খালি পাতা থাকা প্রয়োজন।',
      visaTypes: [
        {
          nameEn: 'Tourist Visa (Embassy / High Commission)',
          nameBn: 'ট্যুরিস্ট ভিসা (দূতাবাস / হাইকমিশন)',
          detailsEn: 'Standard advance visa via online application at visa.gov.bd followed by submission to your local Bangladesh mission.',
          detailsBn: 'visa.gov.bd-এ অনলাইন আবেদন করে নিকটস্থ বাংলাদেশ দূতাবাস বা হাইকমিশনে জমা দিয়ে সংগ্রহ করতে হয়।',
        },
        {
          nameEn: 'Visa on Arrival (VoA — Eligible Nationalities Only)',
          nameBn: 'ভিসা অন অ্যারাইভাল (নির্দিষ্ট দেশের নাগরিকদের জন্য)',
          detailsEn: 'Available at Hazrat Shahjalal International Airport (DAC) for eligible countries with return ticket, hotel booking, and USD cash fee. Eligibility lists change—confirm officially before flying.',
          detailsBn: 'হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দরে নির্দিষ্ট দেশের নাগরিকরা রিটার্ন টিকিট, হোটেল বুকিং ও নির্ধারিত ফি সাপেক্ষে পেতে পারেন। ভ্রমণের আগে অফিসিয়াল তালিকা যাচাই করুন।',
        },
        {
          nameEn: 'Chattogram Hill Tracts Special Permit',
          nameBn: 'পার্বত্য চট্টগ্রাম বিশেষ অনুমতি',
          detailsEn: 'Foreign nationals visiting Rangamati, Bandarban, or Khagrachhari must obtain advance clearance through the Deputy Commissioner office or Ministry of Home Affairs procedures.',
          detailsBn: 'রাঙ্গামাটি, বান্দরবান বা খাগড়াছড়ি ভ্রমণে বিদেশি নাগরিকদের জেলা প্রশাসকের কার্যালয় বা স্বরাষ্ট্র মন্ত্রণালয়ের পূর্বানুমতি প্রয়োজন হয়।',
        },
      ],
    },
    currencyAndPayments: {
      currencyName: 'Bangladeshi Taka (BDT / ৳)',
      cashAdviceEn: 'Carry BDT cash for heritage tickets, local transport, tea stalls, and rural districts. Major hotels and city restaurants accept Visa/Mastercard; ATMs are widely available in division and district towns.',
      cashAdviceBn: 'ঐতিহাসিক স্থাপনার টিকিট, স্থানীয় যানবাহন ও জেলা শহরে নগদ টাকা (BDT) সাথে রাখুন। বড় শহর ও হোটেলে ভিসা/মাস্টারকার্ড ও এটিএম সুবিধা পাওয়া যায়।',
      mobileFinanceNoteEn: 'Local digital wallets (bKash, Nagad) require a registered local Bangladeshi SIM and NID/passport KYC.',
      mobileFinanceNoteBn: 'স্থানীয় মোবাইল ফাইন্যান্স (বিকাশ, নগদ) ব্যবহারে নিবন্ধিত সিম ও পরিচয়পত্র যাচাইকরণ প্রয়োজন।',
    },
    connectivityAndSim: {
      operators: ['Grameenphone', 'Robi', 'Banglalink', 'Teletalk'],
      airportAdviceEn: 'Tourist SIM cards can be registered at Dhaka (DAC) arrivals counter using your passport and visa copy. Carry a power bank for long inter-district journeys.',
      airportAdviceBn: 'হযরত শাহজালাল বিমানবন্দরের অ্যারাইভাল কাউন্টারে পাসপোর্ট ও ভিসার কপি দিয়ে ট্যুরিস্ট সিম নিবন্ধন করা যায়।',
    },
    airportsAndTransport: [
      { code: 'DAC', nameEn: 'Hazrat Shahjalal International Airport, Dhaka', nameBn: 'হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দর, ঢাকা' },
      { code: 'CGP', nameEn: 'Shah Amanat International Airport, Chattogram', nameBn: 'শাহ আমানত আন্তর্জাতিক বিমানবন্দর, চট্টগ্রাম' },
      { code: 'ZYL', nameEn: 'Osmani International Airport, Sylhet', nameBn: 'ওসমানী আন্তর্জাতিক বিমানবন্দর, সিলেট' },
    ],
    intercityOverviewEn:
      'Bangladesh connects districts via Bangladesh Railway (eticket.railway.gov.bd), domestic flights (Biman, US-Bangla, Novoair), AC intercity buses, and iconic southern river launches from Dhaka Sadarghat.',
    intercityOverviewBn:
      'বাংলাদেশ রেলওয়ে (eticket.railway.gov.bd), অভ্যন্তরীণ ফ্লাইট, এসি আন্তঃজেলা বাস এবং ঢাকা সদরঘাট থেকে দক্ষিণাঞ্চলের ঐতিহ্যবাহী লঞ্চযোগে দেশের সব জেলায় যাতায়াত করা যায়।',
    emergencyContacts: [
      { number: '999', labelEn: 'National Emergency Service (Police, Fire, Ambulance)', labelBn: 'জাতীয় জরুরি সেবা (পুলিশ, ফায়ার, অ্যাম্বুলেন্স)' },
      { number: '16263', labelEn: 'National Health Call Center (Shastho Batayon)', labelBn: 'জাতীয় স্বাস্থ্য বাতায়ন' },
      { number: '109', labelEn: 'Women & Children Helpline', labelBn: 'নারী ও শিশু সহায়তা হেল্পলাইন' },
      { number: '+880 1320-222222', labelEn: 'Tourist Police Bangladesh Helpline (verify locally)', labelBn: 'ট্যুরিস্ট পুলিশ বাংলাদেশ হেল্পলাইন' },
    ],
    arrivalFirst48Hours: [
      {
        step: 1,
        titleEn: 'Immigration & Visa Check (DAC / CGP / ZYL)',
        titleBn: 'ইমিগ্রেশন ও ভিসা যাচাইকরণ',
        bodyEn: 'Keep printed copies of your hotel booking, return flight ticket, and e-visa/embassy visa ready. If eligible for Visa on Arrival, head to the dedicated VoA desk before the main immigration queues with exact USD cash.',
        bodyBn: 'হোটেল বুকিং, রিটার্ন টিকিট ও ভিসার প্রিন্ট কপি হাতে রাখুন। ভিসা অন অ্যারাইভাল প্রযোজ্য হলে মূল লাইনের আগে নির্ধারিত কাউন্টারে যোগাযোগ করুন।',
      },
      {
        step: 2,
        titleEn: 'Get Local BDT Cash at Airport ATMs / Bank Booths',
        titleBn: 'বিমানবন্দরে টাকা (BDT) সংগ্রহ করুন',
        bodyEn: 'Withdraw initial Bangladeshi Taka (BDT) from official bank ATMs (DBBL, BRAC Bank, City Bank, Standard Chartered) or licensed bank booths inside arrivals. Keep smaller 100/500 BDT notes for taxis, snacks, and monument tickets.',
        bodyBn: 'বিমানবন্দরের অনুমোদিত ব্যাংক এটিএম বা মানি এক্সচেঞ্জ বুথ থেকে প্রাথমিক নগদ টাকা (১০০/৫০০ টাকার নোটসহ) সংগ্রহ করুন।',
      },
      {
        step: 3,
        titleEn: 'Register a Local Tourist SIM Card Before Leaving Arrivals',
        titleBn: 'অ্যারাইভাল হল থেকেই ট্যুরিস্ট সিম নিন',
        bodyEn: 'Grameenphone, Robi, and Banglalink counters in the arrivals hall register tourist SIMs in ~10 minutes using your passport and visa page. Having instant 4G data lets you use Google Maps, ride-hailing apps, and offline Bangla translation immediately.',
        bodyBn: 'গ্রামীণফোন, রবি বা বাংলালিংক কাউন্টার থেকে পাসপোর্ট ও ভিসা দেখিয়ে ১০ মিনিটে ট্যুরিস্ট সিম নিবন্ধন করে নিন। এতে গুগল ম্যাপ ও রাইড অ্যাপ ব্যবহার সহজ হবে।',
      },
      {
        step: 4,
        titleEn: 'Safe Airport-to-Hotel Transfer',
        titleBn: 'নিরাপদভাবে হোটেলে পৌঁছানো',
        bodyEn: 'Book an Uber/Pathao car directly from the designated pickup zone, or pre-arrange a hotel pickup. Avoid unverified touts outside the terminal gate; always confirm the license plate before boarding.',
        bodyBn: 'উবার/পাঠাও অথবা হোটেলের পূর্বনির্ধারিত গাড়ি ব্যবহার করুন। টার্মিনালের বাইরে অপরিচিত দালাল এড়িয়ে চলুন এবং গাড়ির নম্বর মিলিয়ে নিন।',
      },
    ],
    localTransportGuide: [
      {
        modeEn: 'Ride-Hailing Apps (Uber & Pathao)',
        modeBn: 'রাইড-শেয়ারিং অ্যাপ (Uber ও Pathao)',
        tipEn: 'Most reliable and transparent-fare way for foreigners to travel inside Dhaka, Chattogram, and Sylhet. Cash payment is widely preferred by drivers.',
        tipBn: 'ঢাকা, চট্টগ্রাম ও সিলেটে নির্ধারিত ভাড়ায় ভ্রমণের সবচেয়ে সহজ ও নিরাপদ মাধ্যম। নগদ টাকায় ভাড়া পরিশোধ সবচেয়ে প্রচলিত।',
      },
      {
        modeEn: 'Dhaka Metro Rail (MRT Line-6)',
        modeBn: 'ঢাকা মেট্রোরেল (এমআরটি-৬)',
        tipEn: 'Clean, air-conditioned elevated rail linking Uttara, Farmgate, Dhaka University, and Motijheel — bypasses heavy Dhaka traffic in minutes. Buy single-journey tickets or a Rapid/MRT Pass at stations.',
        tipBn: 'উত্তরা থেকে ফার্মগেট, ঢাকা বিশ্ববিদ্যালয় ও মতিঝিল পর্যন্ত যানজটমুক্ত শীতাতপ নিয়ন্ত্রিত দ্রুতগতির ট্রেন। স্টেশন থেকে সিঙ্গেল টিকিট বা এমআরটি পাস পাওয়া যায়।',
      },
      {
        modeEn: 'CNG Auto-Rickshaws & Cycle Rickshaws',
        modeBn: 'সিএনজি ও রিকশা',
        tipEn: 'Iconic for short neighborhood hops (like Old Dhaka to Lalbagh or Panam Nagar). Always agree on the total fare clearly before sitting down.',
        tipBn: 'পুরান ঢাকা বা স্বল্প দূরত্বের ভ্রমণে জনপ্রিয়। ওঠার আগেই মোট ভাড়া স্পষ্টভাবে ঠিক করে নিন।',
      },
      {
        modeEn: 'Intercity Trains, AC Coaches & River Launches',
        modeBn: 'আন্তঃনগর ট্রেন, এসি বাস ও লঞ্চ',
        tipEn: 'Book official Bangladesh Railway e-tickets at eticket.railway.gov.bd (foreign passport registration supported) for scenic routes like Dhaka–Srimangal, Dhaka–Rajshahi, and Dhaka–Cox’s Bazar.',
        tipBn: 'ঢাকা-শ্রীমঙ্গল, রাজশাহী বা কক্সবাজার রুটে eticket.railway.gov.bd থেকে আগে থেকেই ট্রেনের টিকিট বুক করা ভালো।',
      },
    ],
    practicalEssentials: [
      {
        labelEn: 'Electricity & Plugs',
        labelBn: 'বিদ্যুৎ ও প্লাগ অ্যাডাপ্টার',
        valueEn: '220V / 50Hz. Sockets are mainly Type C (two round pins), Type D (three round), and Type G (UK 3-pin). Bring a universal travel adapter and a 10,000+ mAh power bank.',
        valueBn: '২২০ ভোল্ট / ৫০ হার্জ। সাধারণত টাইপ সি, ডি ও জি (ইউকে থ্রি-পিন) সকেট ব্যবহৃত হয়। ইউনিভার্সাল অ্যাডাপ্টার ও পাওয়ার ব্যাংক সাথে রাখুন।',
      },
      {
        labelEn: 'Weather & Smart Packing',
        labelBn: 'আবহাওয়া ও পোশাক প্রস্তুতি',
        valueEn: 'Nov–Feb (Winter, 12–25°C): Light layers + morning jacket. Mar–May (Summer, 28–38°C): Breathable cotton, sunscreen, electrolyte salts (ORS). Jun–Sep (Monsoon): Quick-dry shoes, compact umbrella, waterproof daypack cover.',
        valueBn: 'নভেম্বর–ফেব্রুয়ারি: হালকা শীতের পোশাক; মার্চ–মে: সুতি কাপড় ও সানস্ক্রিন; জুন–সেপ্টেম্বর: ছাতা ও পানিরোধী ব্যাগ।',
      },
      {
        labelEn: 'Tipping & Bargaining Etiquette',
        labelBn: 'বকশিশ ও দরদাম শিষ্টাচার',
        valueEn: 'Fixed-price stores, museums, and malls do not bargain. In craft bazaars and rickshaws, friendly, smiling negotiation is normal. Tipping 5–10% at sit-down restaurants or 100–300 BDT to local heritage guides is appreciated but never mandatory.',
        valueBn: 'ফিক্সড-প্রাইস দোকান ও জাদুঘরে দরদাম হয় না। স্থানীয় বাজার ও রিকশায় হাসিমুখে দরদাম স্বাভাবিক। রেস্তোরাঁ বা গাইডকে সামর্থ্য অনুযায়ী বকশিশ প্রশংসিত।',
      },
      {
        labelEn: 'Daily Orientation & Food Safety',
        labelBn: 'খাবার ও স্বাস্থ্য সুরক্ষা',
        valueEn: 'Stick to sealed bottled water (check cap seal), freshly cooked hot meals, and busy well-reviewed eateries. Tell servers “Jhal kom” (less spicy) if sensitive to chilies. Pharmacies (“Medicine Corner”) are easy to find across every town.',
        valueBn: 'সিলযুক্ত বোতলজাত পানি পান করুন এবং গরম ও টাটকা খাবার বেছে নিন। ঝাল কম চাইলে “ঝাল কম” বলুন। প্রতিটি শহরেই ফার্মেসি সহজলভ্য।',
      },
    ],
    culturalDosAndDonts: {
      dos: [
        { en: 'Greet elders and hosts with “Assalamu Alaikum” or “Nomoshkar” and a warm smile.', bn: 'বড়দের ও স্থানীয়দের হাসিমুখে “আসসালামু আলাইকুম” বা “নমস্কার” বলে সম্ভাষণ জানান।' },
        { en: 'Use your right hand when eating, handing over money, or receiving items.', bn: 'খাবার গ্রহণ, টাকা লেনদেন বা কোনো কিছু আদান-প্রদানে ডান হাত ব্যবহার করুন।' },
        { en: 'Carry a light scarf/shawl when visiting mosques, shrines, or conservative rural areas.', bn: 'মসজিদ, মাজার বা ঐতিহ্যবাহী স্থানে যাওয়ার সময় হালকা ওড়না বা শালীন পোশাক সাথে রাখুন।' },
        { en: 'Ask kindly before taking close-up portraits of local people or artisans.', bn: 'স্থানীয় মানুষ বা কারুশিল্পীদের কাছ থেকে ছবি তোলার আগে বিনয়ের সাথে অনুমতি নিন।' },
      ],
      donts: [
        { en: 'Avoid wearing shoes inside mosques, temples, or private Bangladeshi homes.', bn: 'মসজিদ, মন্দির বা কোনো বাঙালি বাড়ির ভেতরে জুতা পরে প্রবেশ করবেন না।' },
        { en: 'Do not drink tap water directly; always verify bottled water seals.', bn: 'সরাসরি ট্যাপের পানি পান করবেন না; সর্বদা বোতলের সিল যাচাই করে নিন।' },
        { en: 'Avoid touching fragile ancient terracotta plaques or climbing on protected ruins.', bn: 'প্রাচীন পোড়ামাটির ফলক স্পর্শ করবেন না বা সংরক্ষিত পুরাকীর্তির ওপর উঠবেন না।' },
        { en: 'Avoid public displays of frustration — calm patience opens every door in Bangladesh.', bn: 'জনসম্মুখে রাগ বা অস্থিরতা এড়িয়ে চলুন; শান্ত ও হাসিমুখ আচরণেই সর্বোচ্চ সহায়তা মেলে।' },
      ],
    },
    etiquetteAndSafety: [
      {
        titleEn: 'Mosques, Temples & Heritage Respect',
        titleBn: 'মসজিদ, মন্দির ও ঐতিহ্যবাহী স্থানে শিষ্টাচার',
        bodyEn: 'Dress modestly (shoulders and knees covered), remove footwear where requested, avoid flash photography on fragile terracotta, and speak quietly inside active prayer halls.',
        bodyBn: 'শালীন পোশাক পরিধান করুন, নির্ধারিত স্থানে জুতা খুলে প্রবেশ করুন, প্রাচীন টেরাকোটায় ফ্ল্যাশ ফটোগ্রাফি এড়িয়ে চলুন এবং উপাসনালয়ে নীরবতা বজায় রাখুন।',
      },
      {
        titleEn: 'Water, Food & Climate Care',
        titleBn: 'পানি, খাবার ও আবহাওয়া সতর্কতা',
        bodyEn: 'Drink sealed bottled or filtered water. Carry light breathable cotton from March–October, rain protection in June–September, and a light layer for northern winter mornings (Nov–Feb).',
        bodyBn: 'নিরাপদ বোতলজাত বা ফিল্টার করা পানি পান করুন। গ্রীষ্মে হালকা সুতি পোশাক, বর্ষায় ছাতা/রেইনকোট এবং শীতের ভোরে হালকা গরম কাপড় সাথে রাখুন।',
      },
      {
        titleEn: 'Photography & Local Hospitality',
        titleBn: 'ফটোগ্রাফি ও স্থানীয় আতিথেয়তা',
        bodyEn: 'Bangladeshis are famously welcoming ("Atithi Narayana"). Always ask permission before photographing individuals, especially in villages and indigenous communities.',
        bodyBn: 'বাংলাদেশের মানুষ অত্যন্ত অতিথিপরায়ণ। তবে গ্রামীণ বা ক্ষুদ্র নৃগোষ্ঠীর কারো ছবি তোলার আগে অবশ্যই অনুমতি নিন।',
      },
    ],
    phrasebook: [
      { category: 'greetings', en: 'Hello / Peace be upon you', bn: 'আসসালামু আলাইকুম / নমস্কার', phonetic: 'Assalamu Alaikum / Nomoshkar' },
      { category: 'greetings', en: 'Thank you very much', bn: 'অনেক ধন্যবাদ', phonetic: 'Onek dhonnobad' },
      { category: 'greetings', en: 'How are you?', bn: 'আপনি কেমন আছেন?', phonetic: 'Apni kemon achen?' },
      { category: 'greetings', en: 'I am fine, thank you', bn: 'আমি ভালো আছি, ধন্যবাদ', phonetic: 'Ami bhalo achi, dhonnobad' },
      { category: 'navigation', en: 'Where is the museum / station?', bn: 'জাদুঘর / স্টেশন কোথায়?', phonetic: 'Jadughor / Station kothay?' },
      { category: 'navigation', en: 'Please stop here', bn: 'দয়া করে এখানে থামুন', phonetic: 'Doya kore ekhane thamun' },
      { category: 'navigation', en: 'How far is it from here?', bn: 'এখান থেকে কত দূর?', phonetic: 'Ekhan theke koto door?' },
      { category: 'navigation', en: 'Please take me to this address', bn: 'আমাকে এই ঠিকানায় নিয়ে চলুন', phonetic: 'Amake ei thikanay niye cholun' },
      { category: 'food', en: 'Drinking water, please', bn: 'খাওয়ার পানি দিন', phonetic: 'Khawar pani din' },
      { category: 'food', en: 'Not too spicy, please', bn: 'ঝাল কম দেবেন', phonetic: 'Jhal kom deben' },
      { category: 'food', en: 'The food is delicious!', bn: 'খাবারটা খুব মজা হয়েছে!', phonetic: 'Khabarta khub moja hoyeche!' },
      { category: 'food', en: 'Do you have vegetarian food?', bn: 'নিরামিষ / সবজি খাবার আছে?', phonetic: 'Niramish / shobji khabar ache?' },
      { category: 'shopping', en: 'How much is this?', bn: 'এটার দাম কত?', phonetic: 'Etar dam koto?' },
      { category: 'shopping', en: 'Can you lower the price a bit?', bn: 'দামটা একটু কম রাখা যাবে?', phonetic: 'Damta ektu kom rakha jabe?' },
      { category: 'emergency', en: 'Please help me', bn: 'দয়া করে আমাকে সাহায্য করুন', phonetic: 'Doya kore amake shahajjo korun' },
      { category: 'emergency', en: 'I need a doctor / pharmacy', bn: 'আমার ডাক্তার / ফার্মেসি প্রয়োজন', phonetic: 'Amar daktar / pharmacy proyojon' },
    ],
    faqs: [
      {
        qEn: 'What is the best time of year to visit Bangladesh?',
        aEn: 'November to February (Winter) offers cool, dry weather (12°C–25°C) ideal for archaeological circuits, the Sundarbans, Cox’s Bazar, and tea gardens. Monsoon (June–September) brings lush green rivers and waterfalls.',
        qBn: 'বাংলাদেশ ভ্রমণের সেরা সময় কোনটি?',
        aBn: 'নভেম্বর থেকে ফেব্রুয়ারি (শীতকাল) প্রত্নতাত্ত্বিক নিদর্শন, সুন্দরবন, কক্সবাজার ও চা-বাগান ভ্রমণের জন্য সবচেয়ে আরামদায়ক। বর্ষায় নদী, হাওর ও ঝরনা অপরূপ রূপ নেয়।',
      },
      {
        qEn: 'Is English widely understood in Bangladesh?',
        aEn: 'Yes, English is commonly spoken in hotels, airports, major museums, universities, and among younger urban Bangladeshis. Learning 5–6 basic Bangla greetings and using Google Translate offline makes rural travel effortless and joyful.',
        qBn: 'বাংলাদেশে কি ইংরেজিতে যোগাযোগ করা সহজ?',
        aBn: 'হ্যাঁ, হোটেল, বিমানবন্দর, বড় জাদুঘর ও শহরাঞ্চলে ইংরেজি ব্যাপকভাবে প্রচলিত। পাশাপাশি কয়েকটি বাংলা সম্ভাষণ শিখে নিলে গ্রামীণ ভ্রমণ আরও আনন্দদায়ক হয়।',
      },
      {
        qEn: 'Can foreign travelers visit historical monuments independently?',
        aEn: 'Yes. Major UNESCO sites like Shat Gombuj Mosque and Paharpur Vihara as well as Lalbagh Fort and Ahsan Manzil are open to international visitors with standard Department of Archaeology foreign visitor tickets.',
        qBn: 'বিদেশি পর্যটকরা কি স্বাধীনভাবে ঐতিহাসিক স্থান ভ্রমণ করতে পারেন?',
        aBn: 'হ্যাঁ। ষাটগম্বুজ মসজিদ, পাহাড়পুর, লালবাগ কেল্লা ও আহসান মঞ্জিলসহ সকল প্রধান ঐতিহাসিক স্থান বিদেশি দর্শনার্থীদের জন্য উন্মুক্ত।',
      },
      {
        qEn: 'How can I plan an efficient multi-day heritage circuit?',
        aEn: 'Use our built-in Trip Planner (/travel/planner) to organize Dhaka + Sonargaon, North Bengal archaeology (Mahasthangarh + Paharpur), or Khulna-Bagerhat + Sundarbans with map routes, visited checklists, and calendar reminders.',
        qBn: 'বহুদিনের ঐতিহ্য ভ্রমণ কীভাবে পরিকল্পনা করব?',
        aBn: 'আমাদের ট্রিপ প্ল্যানার (/travel/planner) ব্যবহার করে ঢাকা-সোনারগাঁও, উত্তরবঙ্গের প্রত্নতত্ত্ব বা খুলনা-বাগেরহাট-সুন্দরবন রুট ম্যাপ, ভ্রমণ চেকলিস্ট ও রিমাইন্ডারসহ সাজিয়ে নিতে পারবেন।',
      },
    ],
  });
});

// 3. Nearby Discovery (Verified nearby encyclopedia destinations + real map facility discovery links)
router.get('/nearby-discovery', async (req, res) => {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 19 || lat > 28 || lng < 86 || lng > 94) {
      return res.status(400).json({ error: 'Valid Bangladesh coordinates (lat, lng) are required.' });
    }

    const places = await db
      .select({
        id: historicalPlaces.id,
        slug: historicalPlaces.slug,
        nameBn: historicalPlaces.nameBn,
        nameEn: historicalPlaces.nameEn,
        category: historicalPlaces.category,
        travelCategory: historicalPlaces.travelCategory,
        coverImage: historicalPlaces.coverImage,
        latitude: historicalPlaces.latitude,
        longitude: historicalPlaces.longitude,
        summaryBn: historicalPlaces.summaryBn,
        summaryEn: historicalPlaces.summaryEn,
      })
      .from(historicalPlaces)
      .where(and(eq(historicalPlaces.isPublished, true), isNull(historicalPlaces.deletedAt)));

    const nearby = places
      .map((p) => ({
        ...p,
        distanceKm: haversineKm(lat, lng, p.latitude, p.longitude),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 10);

    // Real external live map search links for facilities (never fabricated private listings!)
    const facilityDiscoveryLinks = [
      {
        id: 'hotels',
        labelBn: 'নিকটস্থ হোটেল ও রিসোর্ট (Google Maps)',
        labelEn: 'Nearby Hotels & Stays (Google Maps)',
        url: `https://www.google.com/maps/search/hotels/@${lat},${lng},14z`,
      },
      {
        id: 'restaurants',
        labelBn: 'নিকটস্থ রেস্তোরাঁ ও খাবার (Google Maps)',
        labelEn: 'Nearby Restaurants (Google Maps)',
        url: `https://www.google.com/maps/search/restaurants/@${lat},${lng},14z`,
      },
      {
        id: 'hospitals',
        labelBn: 'হাসপাতাল ও ক্লিনিক (Google Maps)',
        labelEn: 'Hospitals & Clinics (Google Maps)',
        url: `https://www.google.com/maps/search/hospital/@${lat},${lng},14z`,
      },
      {
        id: 'pharmacy',
        labelBn: 'ফার্মেসি (Google Maps)',
        labelEn: 'Pharmacies (Google Maps)',
        url: `https://www.google.com/maps/search/pharmacy/@${lat},${lng},14z`,
      },
      {
        id: 'atm',
        labelBn: 'এটিএম ও ব্যাংক (Google Maps)',
        labelEn: 'ATMs & Banks (Google Maps)',
        url: `https://www.google.com/maps/search/ATM/@${lat},${lng},14z`,
      },
      {
        id: 'transit',
        labelBn: 'বাস ও রেল স্টেশন (Google Maps)',
        labelEn: 'Bus & Train Stations (Google Maps)',
        url: `https://www.google.com/maps/search/bus+station+train+station/@${lat},${lng},13z`,
      },
    ];

    res.json({
      origin: { lat, lng },
      nearbyDestinations: nearby,
      facilityDiscoveryLinks,
    });
  } catch (error) {
    console.error('Nearby discovery error:', error);
    res.status(500).json({ error: 'Failed to load nearby discovery.' });
  }
});

// 4. Travel Itineraries (Persistent Trip Planner in Cloud SQL)
const itinerarySchema = z.object({
  title: z.string().min(3).max(160),
  tripType: z.enum(['one_day', 'weekend', 'multi_day', 'district_tour', 'historical_tour', 'custom']).default('historical_tour'),
  startLocation: z.string().min(2).max(120).default('Dhaka'),
  startDate: z.string().max(40).optional().nullable(),
  durationDays: z.number().int().min(1).max(30),
  isPublic: z.boolean().default(true),
  daysJson: z
    .array(
      z.object({
        dayNumber: z.number().int().min(1).max(30),
        title: z.string().min(1).max(160),
        notes: z.string().max(1000).optional(),
        stops: z.array(
          z.object({
            placeSlug: z.string().min(1).max(160),
            nameBn: z.string().min(1).max(200),
            nameEn: z.string().min(1).max(200),
            districtName: z.string().max(120).optional(),
            latitude: z.number().min(20).max(27),
            longitude: z.number().min(87).max(93),
            category: z.string().max(80).optional(),
            note: z.string().max(400).optional(),
            visited: z.boolean().optional(),
            visitedAt: z.string().max(60).optional().nullable(),
            reminderAt: z.string().max(60).optional().nullable(),
            reminderNote: z.string().max(300).optional().nullable(),
          })
        ),
      })
    )
    .min(1),
});

function calculateTotalRouteKm(daysJson: z.infer<typeof itinerarySchema>['daysJson']): number {
  const flatStops = daysJson.flatMap((d) => d.stops);
  let total = 0;
  for (let i = 1; i < flatStops.length; i++) {
    total += haversineKm(
      flatStops[i - 1].latitude,
      flatStops[i - 1].longitude,
      flatStops[i].latitude,
      flatStops[i].longitude
    );
  }
  return Math.round(total * 10) / 10;
}

router.get('/itineraries', optionalAuth, async (req: AuthRequest, res) => {
  try {
    if (req.dbUser) {
      const mine = await db
        .select()
        .from(travelItineraries)
        .where(eq(travelItineraries.userId, req.dbUser.id))
        .orderBy(desc(travelItineraries.updatedAt))
        .limit(20);
      return res.json(mine);
    }
    const recentPublic = await db
      .select()
      .from(travelItineraries)
      .where(eq(travelItineraries.isPublic, true))
      .orderBy(desc(travelItineraries.createdAt))
      .limit(10);
    res.json(recentPublic);
  } catch (error) {
    console.error('Itineraries list error:', error);
    res.status(500).json({ error: 'Failed to load itineraries.' });
  }
});

router.get('/itineraries/:shareCode', async (req, res) => {
  try {
    const rows = await db
      .select()
      .from(travelItineraries)
      .where(eq(travelItineraries.shareCode, req.params.shareCode))
      .limit(1);
    if (!rows.length) return res.status(404).json({ error: 'Itinerary not found.' });
    res.json(rows[0]);
  } catch (error) {
    console.error('Itinerary fetch error:', error);
    res.status(500).json({ error: 'Failed to load itinerary.' });
  }
});

router.post('/itineraries', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = itinerarySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid trip plan data.', details: parsed.error.flatten() });
    }
    const shareCode = `bd-${crypto.randomBytes(4).toString('hex')}`;
    const totalEstimatedKm = calculateTotalRouteKm(parsed.data.daysJson);

    const [created] = await db
      .insert(travelItineraries)
      .values({
        userId: req.dbUser?.id || null,
        shareCode,
        title: parsed.data.title,
        tripType: parsed.data.tripType,
        startLocation: parsed.data.startLocation,
        startDate: parsed.data.startDate || null,
        durationDays: parsed.data.durationDays,
        daysJson: parsed.data.daysJson,
        totalEstimatedKm,
        isPublic: parsed.data.isPublic,
      })
      .returning();

    res.status(201).json(created);
  } catch (error) {
    console.error('Itinerary create error:', error);
    res.status(500).json({ error: 'Failed to save itinerary.' });
  }
});

// Update existing saved itinerary (visited checkmarks, reminders, stops, title, startDate)
router.patch('/itineraries/:shareCode', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const shareCode = req.params.shareCode;
    const existing = await db
      .select()
      .from(travelItineraries)
      .where(eq(travelItineraries.shareCode, shareCode))
      .limit(1);
    if (!existing.length) return res.status(404).json({ error: 'Itinerary not found.' });

    const row = existing[0];
    // If itinerary is owned by a specific signed-in user, ensure caller is that owner
    if (row.userId && (!req.dbUser || req.dbUser.id !== row.userId)) {
      return res.status(403).json({ error: 'You do not have permission to edit this saved itinerary.' });
    }

    const parsed = itinerarySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid trip plan update.', details: parsed.error.flatten() });
    }

    const totalEstimatedKm = calculateTotalRouteKm(parsed.data.daysJson);
    const [updated] = await db
      .update(travelItineraries)
      .set({
        title: parsed.data.title,
        tripType: parsed.data.tripType,
        startLocation: parsed.data.startLocation,
        startDate: parsed.data.startDate || null,
        durationDays: parsed.data.durationDays,
        daysJson: parsed.data.daysJson,
        totalEstimatedKm,
        isPublic: parsed.data.isPublic,
        updatedAt: new Date(),
      })
      .where(eq(travelItineraries.id, row.id))
      .returning();

    res.json(updated);
  } catch (error) {
    console.error('Itinerary update error:', error);
    res.status(500).json({ error: 'Failed to update itinerary.' });
  }
});

router.delete('/itineraries/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID.' });
    await db
      .delete(travelItineraries)
      .where(and(eq(travelItineraries.id, id), eq(travelItineraries.userId, req.dbUser!.id)));
    res.json({ success: true });
  } catch (error) {
    console.error('Itinerary delete error:', error);
    res.status(500).json({ error: 'Failed to delete itinerary.' });
  }
});

// 5. Moderated Travel Reviews (Authenticated submission -> pending moderation; never overwrites verified history)
const reviewSubmitSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().min(3).max(180),
  comment: z.string().min(15).max(3000),
  travelTips: z.string().max(1500).optional().nullable(),
  visitDate: z.string().max(40).optional().nullable(),
});

router.post('/places/:slug/reviews', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = reviewSubmitSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'অনুগ্রহ করে রেটিং, শিরোনাম ও কমপক্ষে ১৫ অক্ষরের ভ্রমণ অভিজ্ঞতা লিখুন।',
      });
    }

    const found = await db
      .select({ id: historicalPlaces.id })
      .from(historicalPlaces)
      .where(eq(historicalPlaces.slug, req.params.slug))
      .limit(1);
    if (!found.length) return res.status(404).json({ error: 'Place not found.' });

    const [created] = await db
      .insert(travelReviews)
      .values({
        placeId: found[0].id,
        userId: req.dbUser!.id,
        authorName: req.dbUser!.displayName || req.dbUser!.email.split('@')[0],
        rating: parsed.data.rating,
        title: parsed.data.title.trim(),
        comment: parsed.data.comment.trim(),
        travelTips: parsed.data.travelTips?.trim() || null,
        visitDate: parsed.data.visitDate?.trim() || null,
        status: 'pending',
      })
      .returning();

    res.status(201).json({
      success: true,
      review: created,
      message: 'আপনার ভ্রমণ রিভিউটি যাচাইয়ের জন্য জমা হয়েছে। মডারেশন অনুমোদনের পর প্রকাশিত হবে।',
    });
  } catch (error) {
    console.error('Review submit error:', error);
    res.status(500).json({ error: 'Failed to submit travel review.' });
  }
});

router.post('/reviews/:id/report', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID.' });
    await db
      .update(travelReviews)
      .set({
        reportCount: sql`${travelReviews.reportCount} + 1`,
      })
      .where(eq(travelReviews.id, id));
    invalidateCache('public:place:');
    res.json({ success: true, message: 'রিভিউটি পর্যালোচনার জন্য রিপোর্ট করা হয়েছে।' });
  } catch (error) {
    console.error('Review report error:', error);
    res.status(500).json({ error: 'Failed to report review.' });
  }
});

export default router;
