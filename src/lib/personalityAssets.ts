export interface BiographyChapter {
  heading: string;
  content: string;
}

export interface PersonalityDossierMeta {
  portraitImage?: string;
  eraBn: string;
  eraEn: string;
  birthPlaceBn: string;
  birthPlaceEn: string;
  accentColor: string;
  monogramBn: string;
  legacyBn: string;
  legacyEn: string;
  milestones: Array<{ year: string; titleBn: string; titleEn: string }>;
  fullBiographyBn: BiographyChapter[];
  fullBiographyEn: BiographyChapter[];
}

export const PERSONALITY_DOSSIERS: Record<string, PersonalityDossierMeta> = {
  'atisha-dipankara': {
    portraitImage: '/src/assets/images/portrait_atisha_dipankara_1796193818136.jpg',
    eraBn: 'প্রাচীন ও আদি-মধ্যযুগ (পাল আমল)',
    eraEn: 'Early Medieval Era (Pala Empire)',
    birthPlaceBn: 'বজ্রযোগিনী গ্রাম, প্রাচীন বিক্রমপুর (বর্তমান মুন্সীগঞ্জ)',
    birthPlaceEn: 'Vajrayogini, Ancient Bikrampur (Munshiganj)',
    accentColor: '#9A3412',
    monogramBn: 'অ',
    legacyBn: 'বাংলার বৌদ্ধ দর্শন ও উচ্চশিক্ষা ঐতিহ্যকে হিমালয় পেরিয়ে তিব্বত ও এশিয়াজুড়ে ছড়িয়ে দিয়েছিলেন।',
    legacyEn: 'Carried Bengal’s Buddhist scholarship across the Himalayas, founding the Kadam tradition in Tibet.',
    milestones: [
      { year: '৯৮২ খ্রি.', titleBn: 'বিক্রমপুরের বজ্রযোগিনী রাজপরিবারে জন্ম (চন্দ্রগর্ভ নামে পরিচিত)', titleEn: 'Born as Chandragarbha in Vajrayogini, Bikrampur' },
      { year: '১০১১–১০২৩ খ্রি.', titleBn: 'সুবর্ণদ্বীপে (সুমাত্রা) আচার্য ধর্মকীর্তির কাছে দীর্ঘ ১২ বছর অধ্যয়ন', titleEn: 'Twelve years of study under Acharya Dharmakirti in Suvarnadvipa' },
      { year: '১০৩০-এর দশক', titleBn: 'বিক্রমশীলা ও সোমপুর মহাবিহারের প্রধান আচার্য হিসেবে দায়িত্ব পালন', titleEn: 'Served as Abbot of Vikramashila and scholar at Somapura Mahavihara' },
      { year: '১০৪২ খ্রি.', titleBn: 'তিব্বতের রাজার আমন্ত্রণে হিমালয় অতিক্রম ও “বোধিপথপ্রদীপ” রচনা', titleEn: 'Journeyed to Tibet and authored the seminal Bodhipathapradipa' },
      { year: '১০৫৪ খ্রি.', titleBn: 'তিব্বতের লাসার নিকটে নেথ্যাংয়ে মহাপরিনির্বাণ; আজও তিব্বত ও বাংলাদেশে গভীর শ্রদ্ধায় স্মরণীয়', titleEn: 'Passed away at Nyethang near Lhasa in 1054 CE' },
    ],
    fullBiographyBn: [
      {
        heading: 'প্রারম্ভিক জীবন, জন্ম ও শিক্ষা',
        content:
          'অতীশ দীপঙ্কর শ্রীজ্ঞান ৯৮২ খ্রিস্টাব্দে প্রাচীন বঙ্গের বিক্রমপুর পরগনার বজ্রযোগিনী গ্রামে (বর্তমান মুন্সীগঞ্জ জেলা) এক সম্ভ্রান্ত পরিবারে জন্মগ্রহণ করেন। তাঁর বাল্যনাম ছিল চন্দ্রগর্ভ। পিতা কল্যাণশ্রী ও মাতা প্রভাবতীর তত্ত্বাবধানে শৈশবেই তিনি ব্যাকরণ, তর্কশাস্ত্র, চিকিৎসাশাস্ত্র ও সংস্কৃত সাহিত্যে অসাধারণ মেধার পরিচয় দেন। প্রাচীন বাংলার নালন্দা, ওদন্তপুরী ও বিক্রমশীলার শ্রেষ্ঠ আচার্যদের সান্নিধ্যে তিনি বৌদ্ধ দর্শন ও ন্যায়শাস্ত্রে ব্যুৎপত্তি অর্জন করেন।',
      },
      {
        heading: 'সুবর্ণদ্বীপ যাত্রা ও বাংলার মহাবিহারে নেতৃত্ব',
        content:
          'গভীরতর জ্ঞানার্জনের অন্বেষণে অতীশ সমুদ্র পাড়ি দিয়ে তৎকালীন সুবর্ণদ্বীপে (বর্তমান ইন্দোনেশিয়ার সুমাত্রা) গমন করেন এবং আচার্য ধর্মকীর্তির কাছে টানা ১২ বছর অধ্যয়ন করেন। স্বদেশে প্রত্যাবর্তনের পর পাল সম্রাটদের পৃষ্ঠপোষকতায় তিনি বিক্রমশীলা মহাবিহারের প্রধান আচার্য (অধ্যক্ষ) নিযুক্ত হন এবং নওগাঁর ঐতিহাসিক সোমপুর মহাবিহারেও অধ্যাপনা ও অনুবাদকর্মে যুক্ত ছিলেন। তাঁর সময়ে বাংলার বৌদ্ধ বিশ্ববিদ্যালয়গুলো সমগ্র এশিয়ার জ্ঞানচর্চার প্রাণকেন্দ্র হয়ে ওঠে।',
      },
      {
        heading: 'তিব্বত অভিযান, রচনাবলি ও বিশ্বজনীন প্রভাব',
        content:
          '১০৪২ খ্রিস্টাব্দে তিব্বতের রাজার সনির্বন্ধ অনুরোধে প্রায় ৬০ বছর বয়সে অতীশ দুর্গম হিমালয় অতিক্রম করে তিব্বতে যান। সেখানে তিনি বৌদ্ধধর্মের সংস্কার সাধন করেন, বহু সংস্কৃত গ্রন্থ তিব্বতি ভাষায় অনুবাদ করেন এবং “বোধিপথপ্রদীপ” গ্রন্থ রচনা করেন—যা তিব্বতের কদম (Kadam) ও পরবর্তী গেলুগ ঐতিহ্যের ভিত্তি স্থাপন করে। ১৯৭৮ সালে তাঁর পবিত্র চিতাভস্মের অংশবিশেষ চীন থেকে বাংলাদেশে এনে ঢাকার ধর্মরাজিক বৌদ্ধবিহারে সংরক্ষণ করা হয়েছে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Early Life & Scholarship in Ancient Bikrampur',
        content:
          'Born as Chandragarbha in 982 CE at Vajrayogini in ancient Bikrampur (present-day Munshiganj), Atisha Dipankara Srijnana displayed extraordinary command over logic, medicine, grammar, and Buddhist philosophy from childhood. Trained under leading masters of the Pala-era monastic network, he quickly emerged as one of Bengal’s foremost intellectuals.',
      },
      {
        heading: 'Voyage to Suvarnadvipa & Leadership of Mahaviharas',
        content:
          'Seeking deeper mastery of compassion-centered philosophy, Atisha sailed to Suvarnadvipa (Sumatra) and studied for twelve years under Acharya Dharmakirti. Returning to Bengal, he became the Abbot of Vikramashila Mahavihara and contributed to scholarly translation work at Somapura Mahavihara (Paharpur), elevating Bengal’s universities to pan-Asian prominence.',
      },
      {
        heading: 'Himalayan Mission & Enduring Asian Legacy',
        content:
          'At nearly sixty years of age in 1042 CE, Atisha crossed the Himalayas at the invitation of Tibetan rulers. Over twelve years in Tibet he reformed monastic discipline, translated numerous Sanskrit treatises, and authored Bodhipathapradipa (Lamp for the Path to Enlightenment), laying the foundation for Tibet’s Kadam tradition.',
      },
    ],
  },
  'isa-khan': {
    eraBn: 'ষোড়শ শতক (বারো ভূঁইয়া আমল)',
    eraEn: '16th Century (Baro-Bhuyan Confederacy)',
    birthPlaceBn: 'সরাইল অঞ্চল (কর্মভূমি: সোনারগাঁও ও জঙ্গলবাড়ি)',
    birthPlaceEn: 'Sarail Region (Seats: Sonargaon & Jangalbari)',
    accentColor: '#14532D',
    monogramBn: 'ঈ',
    legacyBn: 'নদীবহুল ভাটি বাংলার স্বাধীনচেতা প্রতিরোধ ও নৌ-কৌশলের প্রতীক হয়ে আছেন।',
    legacyEn: 'Remembered as the foremost defender of riverine Bhati Bengal’s autonomy and naval strategy.',
    milestones: [
      { year: '১৫২৯ খ্রি.', titleBn: 'ব্রাহ্মণবাড়িয়ার সরাইল অঞ্চলে জন্মগ্রহণ', titleEn: 'Born around 1529 CE in the Sarail region of Bengal' },
      { year: '১৫৬৪ খ্রি.', titleBn: 'ভাটি অঞ্চলের জমিদারি ও নৌ-শক্তি সংগঠনের সূচনা', titleEn: 'Consolidated riverine estates and naval fleet across Bhati Bengal' },
      { year: '১৫৭৫–১৫৮৪ খ্রি.', titleBn: 'বারো ভূঁইয়াদের ঐক্যবদ্ধ করে সোনারগাঁওয়ে রাজধানী স্থাপন', titleEn: 'United the Baro-Bhuyans with Sonargaon as political seat' },
      { year: '১৫৮৪–১৫৯৭ খ্রি.', titleBn: 'শাহবাজ খান ও রাজা মানসিংহের মুঘল অভিযানের বিরুদ্ধে নৌযুদ্ধে প্রতিরোধ', titleEn: 'Resisted imperial Mughal campaigns led by Shahbaz Khan and Man Singh' },
      { year: '১৫৯৯ খ্রি.', titleBn: 'বখতারপুর/কলাগাছিয়ায় ইন্তেকাল; পুত্র মুসা খানের হাতে নেতৃত্ব অর্পণ', titleEn: 'Passed away in 1599, succeeded by his son Musa Khan' },
    ],
    fullBiographyBn: [
      {
        heading: 'উৎপত্তি ও ভাটি বাংলায় উত্থান',
        content:
          'ঈসা খান মসনদ-ই-আলা ষোড়শ শতকের ভাটি বাংলার সর্বশ্রেষ্ঠ শাসক ও বারো ভূঁইয়াদের প্রধান নেতা ছিলেন। তাঁর পিতা সুলায়মান খান সরাইল পরগনার জমিদার ছিলেন। শৈশব থেকেই নদীমাতৃক পূর্ব বাংলার ভূগোল, জোয়ার-ভাটা এবং নৌ-চালনায় দক্ষ হয়ে ওঠা ঈসা খান ধীরে ধীরে ঢাকা, নারায়ণগঞ্জ, ময়মনসিংহ, কিশোরগঞ্জ, কুমিল্লা ও ত্রিপুরার বিস্তীর্ণ জলাভূমি ও নদীবেষ্টিত “ভাটি” অঞ্চলে নিজের কর্তৃত্ব প্রতিষ্ঠা করেন।',
      },
      {
        heading: 'বারো ভূঁইয়া জোট ও সোনারগাঁও-জঙ্গলবাড়ি দুর্গ',
        content:
          'দিল্লির মুঘল সম্রাট আকবর ১৫৭৬ সালে বাংলা বিজয়ের পর সমগ্র ভাটি অঞ্চলকে সরাসরি অধীনস্থ করার চেষ্টা চালান। ঈসা খান তখন পূর্ব বাংলার স্বাধীনচেতা হিন্দু ও মুসলিম জমিদারদের—যেমন চাঁদ রায়, কেদার রায়, ফজল গাজী প্রমুখকে—নিয়ে ঐতিহাসিক “বারো ভূঁইয়া” প্রতিরোধ জোট গড়ে তোলেন। তিনি ঐতিহাসিক সোনারগাঁওকে তাঁর রাজনৈতিক কেন্দ্র এবং কিশোরগঞ্জের জঙ্গলবাড়ি ও এগারসিন্দুরকে শক্তিশালী সামরিক ও নৌ-দুর্গ হিসেবে গড়ে তোলেন।',
      },
      {
        heading: 'মুঘল বাহিনীর বিরুদ্ধে প্রতিরোধ ও ঐতিহাসিক গুরুত্ব',
        content:
          'বর্ষার নদীবহুল বাংলায় মুঘল অশ্বারোহী বাহিনী যখন অগ্রসর হতে হিমশিম খেত, তখন ঈসা খানের দ্রুতগামী রণতরী (কোষা ও ছিপ নৌকা) ব্রহ্মপুত্র, শীতলক্ষ্যা ও মেঘনার মোহনায় বারবার শাহবাজ খান ও রাজা মানসিংহের বাহিনীকে প্রতিহত করে। ১৫৯৭ সালে বিক্রমপুরের কাছে নৌযুদ্ধে মুঘল সেনাপতি দুর্জন সিংহ পরাজিত হন। ১৫৯৯ সালে তাঁর মৃত্যুর পূর্ব পর্যন্ত ভাটি বাংলা কার্যত স্বাধীন মর্যাদা বজায় রেখেছিল; তাঁর নাম বাংলার সার্বভৌম চেতনার চিরন্তন প্রতীক হয়ে আছে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Origins & Consolidation of Bhati Bengal',
        content:
          'Isa Khan Masnad-i-Ala rose during the 16th century from the Sarail estate (present-day Brahmanbaria) to become the supreme leader of riverine eastern Bengal—historically known as Bhati. Mastering the tidal rivers and monsoon geography, he brought a network of riverine districts under his strategic leadership.',
      },
      {
        heading: 'The Baro-Bhuyan Confederacy & Strategic Strongholds',
        content:
          'Following Emperor Akbar’s 1576 conquest of western Bengal, Isa Khan forged a remarkable multi-faith alliance of local chieftains—the Baro-Bhuyans—including Chand Rai, Kedar Rai, and Fazl Ghazi. He anchored his political capital at Sonargaon while fortifying Jangalbari and Egarosindhur along the Brahmaputra and Shitalakshya corridors.',
      },
      {
        heading: 'Naval Resistance & Historical Legacy',
        content:
          'Using agile war-boats tailored for monsoon rivers, Isa Khan repeatedly repelled Mughal generals Shahbaz Khan and Raja Man Singh, including the decisive 1597 naval encounter near Bikrampur. Until his death in 1599, Bhati retained de facto autonomy, cementing Isa Khan’s reputation as a master of riverine strategy and regional sovereignty.',
      },
    ],
  },
  'lalon-shah': {
    portraitImage: '/src/assets/images/portrait_lalon_shah_1796193822180.jpg',
    eraBn: 'অষ্টাদশ–ঊনবিংশ শতক (মরমী বাউল দর্শন)',
    eraEn: '18th–19th Century (Mystic Baul Tradition)',
    birthPlaceBn: 'ছেঁউড়িয়া আখড়া, কুষ্টিয়া (সাধনপীঠ)',
    birthPlaceEn: 'Chheuriya Akhra, Kushtia',
    accentColor: '#78350F',
    monogramBn: 'লা',
    legacyBn: '“মানুষ ভজলে সোনার মানুষ হবি”—তাঁর অসাম্প্রদায়িক মানবতাবাদ বাংলার সাংস্কৃতিক আত্মার অবিচ্ছেদ্য অংশ।',
    legacyEn: 'His egalitarian humanist songs inspired Rabindranath Tagore and helped earn Baul music UNESCO Intangible Heritage recognition.',
    milestones: [
      { year: '১৭৭৪ খ্রি.', titleBn: 'অবিভক্ত বাংলায় জন্ম (প্রচলিত ঐতিহাসিক মতানুযায়ী)', titleEn: 'Born in Bengal (widely accepted historical tradition)' },
      { year: '১৮২৩ খ্রি.', titleBn: 'কুষ্টিয়ার ছেঁউড়িয়ায় কালীগঙ্গা তীরে আখড়া প্রতিষ্ঠা', titleEn: 'Established his spiritual Akhra at Chheuriya, Kushtia' },
      { year: 'ঊনবিংশ শতক', titleBn: 'সহস্রাধিক মরমী বাউল গান রচনা ও শিষ্যপরম্পরা গড়ে তোলা', titleEn: 'Composed over a thousand mystic songs transcending caste and creed' },
      { year: '১৮৮৯ খ্রি.', titleBn: 'জ্যোতিরিন্দ্রনাথ ঠাকুর শিলাইদহে ফকির লালন সাঁইয়ের ঐতিহাসিক প্রতিকৃতি অঙ্কন করেন', titleEn: 'Jyotirindranath Tagore sketched Lalon’s only surviving life portrait at Shilaidaha' },
      { year: '১৮৯০ খ্রি.', titleBn: '১৭ অক্টোবর ছেঁউড়িয়ায় দেহত্যাগ; বর্তমানে লালন আখড়া জাতীয় ঐতিহ্য', titleEn: 'Passed away on 17 October 1890 at Chheuriya' },
    ],
    fullBiographyBn: [
      {
        heading: 'জীবনকথা ও ছেঁউড়িয়ায় আখড়া প্রতিষ্ঠা',
        content:
          'বাউল সম্রাট ফকির লালন সাঁই (১৭৭৪–১৮৯০) বাংলার মরমী সাধনা, দর্শন ও লোকসংগীতের সর্বশ্রেষ্ঠ প্রবক্তা। তাঁর জন্মপরিচয় ও ধর্মীয় পটভূমি সম্পর্কে ঐতিহাসিকভাবে একাধিক মত প্রচলিত আছে, আর লালন নিজেও আজীবন জাতপাত ও ধর্মীয় পরিচয়ের ঊর্ধ্বে নিজেকে কেবল “মানুষ” হিসেবেই পরিচয় দিয়েছেন। কথিত আছে, যৌবনে তীর্থযাত্রা থেকে ফেরার পথে বসন্ত রোগে আক্রান্ত হয়ে অচেতন অবস্থায় নদীতে ভাসতে ভাসতে কুষ্টিয়ার ছেঁউড়িয়ায় এক তাঁতি পরিবার—মলম শাহ ও মতিজান বিবির—সেবায় সুস্থ হয়ে ওঠেন এবং পরে সিরাজ সাঁইয়ের শিষ্যত্ব গ্রহণ করে ছেঁউড়িয়ায় আখড়া গড়ে তোলেন।',
      },
      {
        heading: 'মানবতাবাদী দর্শন ও বাউল সংগীত',
        content:
          'লালন কোনো প্রাতিষ্ঠানিক বিদ্যালয়ে পড়াশোনা না করলেও তাঁর রচিত সহস্রাধিক গানে উপনিষদ, সুফিবাদ, সহজিয়া বৈষ্ণবধর্ম ও লোকজ মানবতাবাদের গভীর দার্শনিক সংমিশ্রণ ঘটেছে। “সব লোকে কয় লালন কী জাত সংসারে”, “খাঁচার ভিতর অচিন পাখি” এবং “মিলন হবে কত দিনে”—তাঁর প্রতিটি গান জাতিভেদ, সাম্প্রদায়িকতা ও সামাজিক বৈষম্যের বিরুদ্ধে প্রখর প্রশ্ন তোলে। একতারা ও দোতারার সুরে তিনি শিষ্যদের মুখে মুখে এই গানগুলো ছড়িয়ে দিয়েছিলেন।',
      },
      {
        heading: 'রবীন্দ্রনাথের ওপর প্রভাব ও বিশ্ব ঐতিহ্য',
        content:
          'কুষ্টিয়ার শিলাইদহে জমিদারি তদারকিকালে রবীন্দ্রনাথ ঠাকুর লালনের গান ও দর্শনে গভীরভাবে অনুপ্রাণিত হন এবং “প্রবাসী” পত্রিকায় লালনের গান প্রকাশ করে বিশ্বসাহিত্যের দরবারে তুলে ধরেন। ১৮৯০ সালের ১৭ অক্টোবর ১১৬ বছর বয়সে ছেঁউড়িয়ায় তাঁর দেহত্যাগ ঘটে। আজও প্রতি বছর দোলপূর্ণিমা ও কার্তিক মাসে লালন আখড়ায় দেশ-বিদেশের লক্ষ লক্ষ বাউল, গবেষক ও সংগীতানুরাগীর মিলনমেলা বসে, আর বাউল সংগীত ইউনেস্কোর বিশ্ব অস্পর্শনীয় সাংস্কৃতিক ঐতিহ্যের মর্যাদা লাভ করেছে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Life & Founding of the Chheuriya Akhra',
        content:
          'Fakir Lalon Shah (c. 1774–1890) stands as the supreme voice of Bengal’s Baul mystic philosophy and folk music. Deliberately refusing caste or sectarian labels throughout his life, he found shelter in Chheuriya, Kushtia after surviving smallpox, trained under mystic guru Siraj Sai, and founded a spiritual sanctuary along the Kaliganga River.',
      },
      {
        heading: 'Humanist Philosophy & Oral Song Tradition',
        content:
          'Without formal schooling, Lalon orally composed over a thousand profound songs weaving together Sufi mysticism, Sahajiya Vaishnavism, and radical humanism. Masterpieces such as “Khachar Bhitor Ochin Pakhi” and “Shob Loke Koy Lalon Ki Jaat Shongshare” challenge religious bigotry and social hierarchy while celebrating the universal human spirit.',
      },
      {
        heading: 'Influence on Tagore & Global Recognition',
        content:
          'While managing the family estates at nearby Shilaidaha, Rabindranath Tagore collected and published Lalon’s songs, profoundly shaping modern Bengali literature and music. Lalon passed away in October 1890; today his Chheuriya shrine draws scholars and devotees worldwide, and Bengal’s Baul tradition is inscribed by UNESCO as Intangible Cultural Heritage of Humanity.',
      },
    ],
  },
  'begum-rokeya': {
    portraitImage: '/src/assets/images/portrait_begum_rokeya_1796193822760.jpg',
    eraBn: 'বিংশ শতকের প্রথমার্ধ (বাংলার নারী জাগরণ)',
    eraEn: 'Early 20th Century (Bengal Women’s Awakening)',
    birthPlaceBn: 'পায়রাবন্দ গ্রাম, মিঠাপুকুর, রংপুর',
    birthPlaceEn: 'Pairaband Village, Mithapukur, Rangpur',
    accentColor: '#991B1B',
    monogramBn: 'রো',
    legacyBn: 'বাংলার নারীশিক্ষা, বৈজ্ঞানিক যুক্তিবাদ ও সামাজিক সাম্যের চিরন্তন আলোকবর্তিকা।',
    legacyEn: 'Pioneered formal schooling for Bengali Muslim girls and authored one of the world’s earliest feminist sci-fi utopias.',
    milestones: [
      { year: '১৮৮০ খ্রি.', titleBn: '৯ ডিসেম্বর রংপুরের পায়রাবন্দ জমিদার পরিবারে জন্ম', titleEn: 'Born on 9 December 1880 in Pairaband, Rangpur' },
      { year: '১৯০৫ খ্রি.', titleBn: 'বিশ্বখ্যাত কল্পবিজ্ঞান রচনা “সুলতানার স্বপ্ন” (Sultana’s Dream) প্রকাশ', titleEn: 'Published landmark feminist utopia Sultana’s Dream' },
      { year: '১৯০৯–১৯১১ খ্রি.', titleBn: 'ভাগলপুর ও পরে কলকাতায় সাখাওয়াত মেমোরিয়াল গার্লস স্কুল প্রতিষ্ঠা', titleEn: 'Founded Sakhawat Memorial Girls’ School in Bhagalpur and Kolkata' },
      { year: '১৯১৬ খ্রি.', titleBn: 'নারী অধিকার ও শিক্ষাবিস্তারে “আঞ্জুমান-ই-খাওয়াতিন-ই-ইসলাম” গঠন', titleEn: 'Founded Anjuman-e-Khawateen-e-Islam for women’s empowerment' },
      { year: '১৯৩২ খ্রি.', titleBn: '৯ ডিসেম্বর জন্মদিনেই কলকাতায় প্রয়াণ; বাংলাদেশে দিনটি “রোকেয়া দিবস” হিসেবে পালিত', titleEn: 'Passed away on 9 December 1932; commemorated annually as Rokeya Day in Bangladesh' },
    ],
    fullBiographyBn: [
      {
        heading: 'পায়রাবন্দে শৈশব ও গোপনে জ্ঞানার্জনের সংগ্রাম',
        content:
          'বেগম রোকেয়া সাখাওয়াত হোসেন ১৮৮০ সালের ৯ ডিসেম্বর রংপুর জেলার মিঠাপুকুর উপজেলার পায়রাবন্দ গ্রামের এক রক্ষণশীল জমিদার পরিবারে জন্মগ্রহণ করেন। তৎকালীন কঠোর অবরোধ প্রথার কারণে মেয়েদের বাংলা ও ইংরেজি শেখা নিষিদ্ধ থাকলেও বড় ভাই ইব্রাহিম সাবের ও বড় বোন করিমুন্নেসার গোপন সহযোগিতায় গভীর রাতে মোমবাতির আলোয় রোকেয়া বাংলা ও ইংরেজি ভাষা এবং সাহিত্য রপ্ত করেন। ১৮৯৮ সালে বিহারের ভাগলপুরের ডেপুটি ম্যাজিস্ট্রেট সৈয়দ সাখাওয়াত হোসেনের সঙ্গে তাঁর বিবাহ হয়, যিনি রোকেয়ার সাহিত্যচর্চা ও মুক্তচিন্তাকে গভীরভাবে উৎসাহিত করেছিলেন।',
      },
      {
        heading: 'সাহিত্যসাধনা ও “সুলতানার স্বপ্ন”',
        content:
          'রোকেয়ার ক্ষুরধার যুক্তি, ব্যঙ্গরস ও বৈজ্ঞানিক কল্পনাশক্তি তাঁর রচনাবলিকে বিশ্বমানের মর্যাদা দিয়েছে। ১৯০৫ সালে মাদ্রাজের “ইন্ডিয়ান লেডিজ ম্যাগাজিন”-এ প্রকাশিত তাঁর ইংরেজি রচনা “সুলতানার স্বপ্ন” (Sultana’s Dream) বিশ্বসাহিত্যের অন্যতম প্রাচীন নারীবাদী কল্পবিজ্ঞান হিসেবে সমাদৃত, যেখানে তিনি সৌরশক্তি, আকাশযান ও শান্তিপূর্ণ বৈজ্ঞানিক সমাজব্যবস্থার স্বপ্ন এঁকেছিলেন। তাঁর “অবরোধবাসিনী”, “মতিচূর” ও “পদ্মরাগ” তৎকালীন সমাজের কুসংস্কার ও লিঙ্গবৈষম্যের নির্ভীক দলিল।',
      },
      {
        heading: 'সাখাওয়াত মেমোরিয়াল স্কুল, সমাজসংস্কার ও জাতীয় স্বীকৃতি',
        content:
          '১৯০৯ সালে স্বামীর মৃত্যুর মাত্র পাঁচ মাস পর তিনি ভাগলপুরে এবং ১৯১১ সালে কলকাতায় “সাখাওয়াত মেমোরিয়াল গার্লস স্কুল” প্রতিষ্ঠা করেন—মাত্র ৮ জন ছাত্রী নিয়ে শুরু করা সেই বিদ্যালয় অচিরেই বাংলার নারীশিক্ষার বাতিঘরে পরিণত হয়। পাশাপাশি ১৯১৬ সালে “আঞ্জুমান-ই-খাওয়াতিন-ই-ইসলাম” প্রতিষ্ঠা করে দরিদ্র ও বিধবা নারীদের শিক্ষা ও স্বনির্ভরতায় কাজ করেন। ১৯৩২ সালের ৯ ডিসেম্বর তাঁর জন্মদিনেই তিনি শেষ নিঃশ্বাস ত্যাগ করেন। বাংলাদেশ সরকার প্রতিবছর ৯ ডিসেম্বর “রোকেয়া দিবস” উদযাপন ও “বেগম রোকেয়া পদক” প্রদান করে, আর রংপুরে প্রতিষ্ঠিত হয়েছে বেগম রোকেয়া বিশ্ববিদ্যালয়।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Childhood in Pairaband & Clandestine Education',
        content:
          'Born on 9 December 1880 into a conservative zamindar family in Pairaband, Rangpur, Begum Rokeya Sakhawat Hossain grew up under strict purdah restrictions that denied girls formal Bangla or English schooling. With quiet nocturnal help from her elder brother Ibrahim Saber and sister Karimunnesa, she taught herself both languages by candlelight. Her marriage in 1898 to progressive civil servant Syed Sakhawat Hossain further encouraged her writing and reformist vision.',
      },
      {
        heading: 'Literary Brilliance & Sultana’s Dream',
        content:
          'In 1905 Rokeya published Sultana’s Dream, one of the world’s earliest feminist science-fiction utopias, envisioning solar power, weather control, and a peaceful society led by educated women. Her Bangla works—Motichur, Padmarag, and Abarodhbasini—combined sharp wit and moral clarity to challenge social customs that confined women.',
      },
      {
        heading: 'Educational Institutions & Enduring National Honor',
        content:
          'After her husband’s death in 1909, Rokeya founded Sakhawat Memorial Girls’ School in Bhagalpur and relocated it to Kolkata in 1911, walking door-to-door to persuade families to educate their daughters. In 1916 she established Anjuman-e-Khawateen-e-Islam to support widowed and underprivileged women. Passing away on her birthday, 9 December 1932, she is honored annually across Bangladesh on Rokeya Day.',
      },
    ],
  },
  'jagadish-chandra-bose': {
    eraBn: 'ঊনবিংশ–বিংশ শতক (আধুনিক বিজ্ঞান)',
    eraEn: '19th–20th Century (Modern Science)',
    birthPlaceBn: 'ময়মনসিংহ (পৈতৃক নিবাস: রাঢ়িখাল, মুন্সীগঞ্জ)',
    birthPlaceEn: 'Mymensingh (Ancestral Home: Rarikhal, Munshiganj)',
    accentColor: '#1E3A8A',
    monogramBn: 'জ',
    legacyBn: 'বেতার মাইক্রোওয়েভ ও উদ্ভিদ-শরীরতত্ত্বে বিশ্ববিজ্ঞানে বাংলার প্রথম আন্তর্জাতিক অগ্রদূত।',
    legacyEn: 'IEEE milestone pioneer in millimeter-wave radio optics and experimental plant physiology.',
    milestones: [
      { year: '১৮৫৮ খ্রি.', titleBn: '৩০ নভেম্বর ময়মনসিংহে জন্ম; বিক্রমপুরের রাঢ়িখালে পৈতৃক নিবাস', titleEn: 'Born on 30 November 1858; ancestral roots in Bikrampur' },
      { year: '১৮৮৪ খ্রি.', titleBn: 'কেমব্রিজ ও লন্ডন বিশ্ববিদ্যালয় থেকে প্রাকৃতিক বিজ্ঞানে উচ্চতর ডিগ্রি লাভ', titleEn: 'Earned Natural Sciences degrees from Cambridge and London' },
      { year: '১৮৯৫ খ্রি.', titleBn: 'কলকাতার টাউন হলে তারবিহীন মাইক্রোওয়েভ তরঙ্গের প্রকাশ্য প্রদর্শনী', titleEn: 'Publicly demonstrated wireless millimeter-wave transmission' },
      { year: '১৯০০-এর দশক', titleBn: 'ক্রেস্কোগ্রাফ যন্ত্র উদ্ভাবন করে উদ্ভিদের উদ্দীপনা পরিমাপ', titleEn: 'Invented the crescograph to measure plant physiological responses' },
      { year: '১৯১৭ খ্রি.', titleBn: 'নাইটহুড উপাধি লাভ ও বসু বিজ্ঞান মন্দির (Bose Institute) প্রতিষ্ঠা', titleEn: 'Knighted and founded the Bose Institute for scientific research' },
    ],
    fullBiographyBn: [
      {
        heading: 'বাল্যকাল ও মাতৃভাষায় শিক্ষার ভিত্তি',
        content:
          'আচার্য স্যার জগদীশচন্দ্র বসু ১৮৫৮ সালের ৩০ নভেম্বর ময়মনসিংহে জন্মগ্রহণ করেন; তাঁর পৈতৃক নিবাস ছিল ঐতিহাসিক বিক্রমপুরের রাঢ়িখাল গ্রামে (বর্তমান মুন্সীগঞ্জ জেলা)। পিতা ভগবানচন্দ্র বসু ছিলেন ফরিদপুরের ডেপুটি ম্যাজিস্ট্রেট। তিনি পুত্রকে ইংরেজি স্কুলে না পাঠিয়ে প্রথমে বাংলা পাঠশালায় ভর্তি করেন যাতে শৈশব থেকেই বাংলার মানুষ, নদী ও প্রকৃতির সঙ্গে গভীর মমত্ববোধ তৈরি হয়। পরে সেন্ট জেভিয়ার্স কলেজ ও কেমব্রিজের ক্রাইস্টস কলেজে অধ্যয়ন করে ১৮৮৫ সালে প্রেসিডেন্সি কলেজে পদার্থবিজ্ঞানের অধ্যাপক নিযুক্ত হন।',
      },
      {
        heading: 'বেতার মাইক্রোওয়েভ ও সেমিকন্ডাক্টর উদ্ভাবন',
        content:
          'প্রেসিডেন্সি কলেজে ব্রিটিশ শিক্ষকদের তুলনায় বৈষম্যমূলক বেতনের প্রতিবাদে তিনি তিন বছর বিনা বেতনে অধ্যাপনা করেন এবং অবশেষে সমান মর্যাদা আদায় করেন। ১৮৯৫ সালে তিনি কলকাতার টাউন হলে প্রদর্শনী করে দেখান যে তার ছাড়াই তড়িৎচুম্বকীয় মাইক্রোওয়েভ তরঙ্গ দেয়াল ভেদ করে ঘণ্টা বাজাতে ও বারুদ প্রজ্বলিত করতে পারে। তাঁর উদ্ভাবিত মিলিমিটার-তরঙ্গ ডিটেক্টর ও গ্যালেনা ক্রিস্টাল আধুনিক বেতার ও সেমিকন্ডাক্টর প্রযুক্তির অন্যতম ভিত্তি। তিনি জ্ঞানকে মানবজাতির কল্যাণে উন্মুক্ত রাখতে অধিকাংশ আবিষ্কার পেটেন্ট করেননি।',
      },
      {
        heading: 'উদ্ভিদের প্রাণতত্ত্ব, বাংলা বিজ্ঞান সাহিত্য ও উত্তরাধিকার',
        content:
          'পদার্থবিজ্ঞান থেকে জীববিজ্ঞানে এসে জগদীশচন্দ্র অতিক্ষুদ্র বৃদ্ধি পরিমাপক “ক্রেস্কোগ্রাফ” যন্ত্র আবিষ্কার করেন এবং বৈজ্ঞানিকভাবে প্রমাণ করেন যে উদ্ভিদেরও স্নায়বিক উদ্দীপনা, ক্লান্তি ও পরিবেশগত সাড়া রয়েছে। বাংলা ভাষায় বিজ্ঞানচর্চা ও কল্পবিজ্ঞান রচনারও তিনি অন্যতম পথিকৃৎ (“অব্যক্ত”, “নিরুদ্দেশের কাহিনী”)। ১৯১৭ সালে তিনি বসু বিজ্ঞান মন্দির প্রতিষ্ঠা করেন এবং ১৯২০ সালে রয়্যাল সোসাইটির ফেলো নির্বাচিত হন। মুন্সীগঞ্জের রাঢ়িখালে আজও তাঁর পৈতৃক বাড়ি ও স্মৃতি জাদুঘর সংরক্ষিত আছে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Formative Years & Roots in Bikrampur',
        content:
          'Born on 30 November 1858 in Mymensingh with ancestral roots in Rarikhal, Munshiganj, Sir Jagadish Chandra Bose was first enrolled in a vernacular Bangla village school by his father so he would stay grounded in local life and nature. After studying at St. Xavier’s College and Christ’s College, Cambridge, he became the first Indian professor of physics at Presidency College.',
      },
      {
        heading: 'Pioneering Radio Microwaves & Semiconductor Science',
        content:
          'In 1895 Bose publicly demonstrated wireless millimeter-wave transmission passing through walls to ring a bell and ignite gunpowder—well before commercial radio. His crystal detectors and waveguides earned formal IEEE Milestone recognition, yet he famously opposed commercial patenting so scientific discoveries could serve all humanity.',
      },
      {
        heading: 'Plant Physiology & Scientific Institution Building',
        content:
          'Turning his instruments toward botany, Bose invented the ultra-sensitive crescograph to demonstrate that plants respond electrically and physiologically to light, heat, and stress. Also a pioneer of Bangla science writing (Abyakta), he founded the Bose Institute in 1917 and was elected Fellow of the Royal Society in 1920.',
      },
    ],
  },
  'sher-e-bangla-fazlul-huq': {
    eraBn: 'বিংশ শতক (বাংলার রাজনীতি ও কৃষক জাগরণ)',
    eraEn: '20th Century (Bengal Statesmanship)',
    birthPlaceBn: 'সাতুরিয়া (ঝালকাঠি) ও চাখার, বরিশাল',
    birthPlaceEn: 'Saturia (Jhalokathi) & Chakhar, Barishal',
    accentColor: '#14532D',
    monogramBn: 'ফ',
    legacyBn: 'বাংলার কৃষক মুক্তি, উচ্চশিক্ষার প্রসার এবং গণতান্ত্রিক অধিকারের সংগ্রামে চিরস্মরণীয়।',
    legacyEn: 'Champion of Bengal’s agrarian reform, educational institutions, and democratic politics.',
    milestones: [
      { year: '১৮৭৩ খ্রি.', titleBn: '২৬ অক্টোবর অবিভক্ত বাকেরগঞ্জ (বরিশাল অঞ্চল) জেলায় জন্ম', titleEn: 'Born on 26 October 1873 in historic Bakerganj (Barishal region)' },
      { year: '১৯৩৭ খ্রি.', titleBn: 'অবিভক্ত বাংলার প্রথম নির্বাচিত প্রধানমন্ত্রী হিসেবে দায়িত্ব গ্রহণ', titleEn: 'Became the first Prime Minister of Undivided Bengal' },
      { year: '১৯৩৮–১৯৪০ খ্রি.', titleBn: 'ঋণ সালিশি বোর্ড ও প্রজাস্বত্ব আইন সংস্কার করে কৃষকদের ঋণমুক্তি', titleEn: 'Enacted Debt Settlement Boards protecting rural peasantry' },
      { year: '১৯৫৪ খ্রি.', titleBn: 'যুক্তফ্রন্ট নির্বাচনে ঐতিহাসিক বিজয় ও পূর্ব বাংলার মুখ্যমন্ত্রী', titleEn: 'Led the United Front landslide and served as Chief Minister' },
      { year: '১৯৬২ খ্রি.', titleBn: '২৭ এপ্রিল ঢাকায় ইন্তেকাল; তিন নেতার মাজারে সমাহিত', titleEn: 'Passed away on 27 April 1962 in Dhaka' },
    ],
    fullBiographyBn: [
      {
        heading: 'বরিশালে জন্ম, অসাধারণ মেধা ও আইনজীবী জীবন',
        content:
          'আবুল কাশেম ফজলুল হক—যিনি বাংলার মানুষের অকৃত্রিম ভালোবাসায় “শেরে বাংলা” (বাংলার বাঘ) উপাধিতে ভূষিত—১৮৭৩ সালের ২৬ অক্টোবর অবিভক্ত বাকেরগঞ্জ জেলার সাতুরিয়ায় (বর্তমান ঝালকাঠি) মাতুলালয়ে জন্মগ্রহণ করেন; তাঁর পৈতৃক নিবাস বরিশালের চাখার গ্রামে। কলকাতার প্রেসিডেন্সি কলেজ থেকে একই সঙ্গে রসায়ন, গণিত ও পদার্থবিজ্ঞানে সম্মানসহ স্নাতক এবং পরে গণিতে এমএ ও আইন ডিগ্রি অর্জন করে তিনি স্যার আশুতোষ মুখোপাধ্যায়ের জুনিয়র হিসেবে কলকাতা হাইকোর্টে আইন পেশা শুরু করেন।',
      },
      {
        heading: 'কৃষক প্রজা পার্টি ও বাংলার প্রথম প্রধানমন্ত্রী',
        content:
          'বাংলার শোষিত কৃষক ও প্রজাদের অধিকার রক্ষায় তিনি “কৃষক প্রজা পার্টি” গড়ে তোলেন এবং জমিদারি ও মহাজনি শোষণের বিরুদ্ধে সারা বাংলায় গণজাগরণ সৃষ্টি করেন। ১৯৩৭ সালে তিনি অবিভক্ত বাংলার প্রথম নির্বাচিত প্রধানমন্ত্রী নিযুক্ত হন। তাঁর শাসনামলে “বঙ্গীয় কৃষি খাতক আইন” ও “ঋণ সালিশি বোর্ড” গঠনের মাধ্যমে বাংলার লাখ লাখ দরিদ্র কৃষক চড়া সুদের মহাজনি ঋণের কবল থেকে মুক্তি পায়। শিক্ষার প্রসারে তিনি চাখার ফজলুল হক কলেজ, ইডেন কলেজ, ঢাকা ও কলকাতার বহু শিক্ষাপ্রতিষ্ঠানে অবিস্মরণীয় ভূমিকা রাখেন।',
      },
      {
        heading: 'যুক্তফ্রন্ট বিজয় ও বাংলাদেশের গণতান্ত্রিক উত্তরাধিকার',
        content:
          '১৯৪৭-এর পর পূর্ব বাংলার নাগরিক ও ভাষাগত অধিকারের প্রশ্নে তিনি দৃঢ় অবস্থান নেন। ১৯৫৪ সালের ঐতিহাসিক প্রাদেশিক নির্বাচনে মাওলানা ভাসানী ও হোসেন শহীদ সোহরাওয়ার্দীর সঙ্গে যুক্তফ্রন্টের নেতৃত্ব দিয়ে বিপুল বিজয় অর্জন করেন এবং পূর্ব বাংলার মুখ্যমন্ত্রী হন। তাঁর উদ্যোগেই বাংলা একাডেমি প্রতিষ্ঠার প্রক্রিয়া গতিশীল হয়। ১৯৬২ সালের ২৭ এপ্রিল ঢাকায় তাঁর ইন্তেকাল ঘটে; ঢাকার শেরে বাংলা নগর ও চাখারে শেরে বাংলা স্মৃতি জাদুঘর তাঁর অমর কীর্তি বহন করছে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Early Life in Barishal & Academic Brilliance',
        content:
          'Born on 26 October 1873 in historic Bakerganj (present-day Jhalokathi/Barishal), Abul Kasem Fazlul Huq earned triple honors in chemistry, mathematics, and physics at Presidency College before qualifying in law under Sir Ashutosh Mukherjee. His eloquence and empathy for ordinary villagers quickly drew him into public service.',
      },
      {
        heading: 'Krishak Praja Movement & Prime Minister of Bengal',
        content:
          'Leading the Krishak Praja Party, Fazlul Huq became the first elected Prime Minister of Undivided Bengal in 1937. His landmark Debt Settlement Boards and Bengal Tenancy reforms rescued millions of rural peasants from predatory moneylenders, while he championed schools and colleges across rural Bengal—including Chakhar Fazlul Huq College.',
      },
      {
        heading: '1954 United Front & Lasting Civic Legacy',
        content:
          'After 1947 he remained a pillar of East Bengal’s democratic movement, leading the historic 1954 United Front landslide victory and supporting the foundation of Bangla Academy. Passing away in April 1962 in Dhaka, Sher-e-Bangla is buried at the Mausoleum of Three Leaders and remembered across Bangladesh’s civic landscape.',
      },
    ],
  },
  'kazi-nazrul-islam': {
    portraitImage: '/src/assets/images/portrait_kazi_nazrul_1796193823251.jpg',
    eraBn: 'বিংশ শতক (বাংলা সাহিত্য ও স্বাধীনতা চেতনা)',
    eraEn: '20th Century (National Poet of Bangladesh)',
    birthPlaceBn: 'চুরুলিয়া (শিক্ষা ও কর্মভূমি: ত্রিশাল, কুমিল্লা ও ঢাকা)',
    birthPlaceEn: 'Churulia (Formative Years in Trishal, Cumilla & Dhaka)',
    accentColor: '#991B1B',
    monogramBn: 'ন',
    legacyBn: 'সাম্য, বিদ্রোহ, প্রেম ও অসাম্প্রদায়িক মানবতার চিরন্তন কণ্ঠস্বর—বাংলাদেশের জাতীয় কবি।',
    legacyEn: 'Bangladesh’s National Poet whose egalitarian verse and 3,000+ songs inspired anti-colonial and liberation movements.',
    milestones: [
      { year: '১৮৯৯ খ্রি.', titleBn: '২৪ মে (১১ জ্যৈষ্ঠ) জন্ম; ১৯১৪ সালে ময়মনসিংহের ত্রিশালে অধ্যয়ন', titleEn: 'Born 24 May 1899; studied at Darirampur School in Trishal (1914)' },
      { year: '১৯১৭–১৯২০ খ্রি.', titleBn: 'বাঙালি পল্টনে (৪৯তম বেঙ্গল রেজিমেন্ট) সৈনিক জীবন ও সাহিত্যসূচনা', titleEn: 'Served in the 49th Bengali Regiment while beginning his literary career' },
      { year: '১৯২২ খ্রি.', titleBn: 'কালজয়ী “বিদ্রোহী” কবিতা ও “অগ্নিবীণা” কাব্যগ্রন্থ প্রকাশ', titleEn: 'Published iconic poem Bidrohi and poetry collection Agnibeena' },
      { year: '১৯২১–১৯২৪ খ্রি.', titleBn: 'কুমিল্লা ও ঢাকায় সাহিত্যচর্চা এবং বহু কালজয়ী সংগীত রচনা', titleEn: 'Deep literary and musical ties with Cumilla and Dhaka' },
      { year: '১৯৭২–১৯৭৬ খ্রি.', titleBn: 'স্বাধীন বাংলাদেশে রাষ্ট্রীয় মর্যাদায় আগমন, জাতীয় কবির স্বীকৃতি ও ঢাকা বিশ্ববিদ্যালয় মসজিদ প্রাঙ্গণে চিরনিদ্রা', titleEn: 'Honored as National Poet of Bangladesh; laid to rest beside Dhaka University Central Mosque' },
    ],
    fullBiographyBn: [
      {
        heading: 'শৈশব, ত্রিশাল অধ্যায় ও সৈনিক জীবন',
        content:
          'বাংলাদেশের জাতীয় কবি কাজী নজরুল ইসলাম ১৮৯৯ সালের ২৪ মে (১১ জ্যৈষ্ঠ ১৩০৬) বর্ধমানের চুরুলিয়া গ্রামে জন্মগ্রহণ করেন। শৈশবে পিতৃহারা হয়ে “দুখু মিয়া” নামে পরিচিত নজরুল লেটোর গানের দলে গান ও পালা লিখে অসাধারণ প্রতিভার স্বাক্ষর রাখেন। ১৯১৪ সালে ময়মনসিংহের ত্রিশালের দরিরামপুর হাই স্কুলে এক বছর অধ্যয়ন করেন—যেখানে আজ জাতীয় কবি কাজী নজরুল ইসলাম বিশ্ববিদ্যালয় প্রতিষ্ঠিত। ১৯১৭ সালে তিনি ব্রিটিশ ভারতীয় সেনাবাহিনীর ৪৯তম বাঙালি পল্টনে যোগ দেন এবং করাচি সেনানিবাসেই তাঁর নিয়মিত সাহিত্যচর্চার সূচনা ঘটে।',
      },
      {
        heading: 'বিদ্রোহী কাব্য, কুমিল্লা-ঢাকা সংযোগ ও নজরুলসংগীত',
        content:
          '১৯২২ সালে “বিদ্রোহী” কবিতা ও “অগ্নিবীণা” কাব্যগ্রন্থ প্রকাশের সঙ্গে সঙ্গেই নজরুল ঔপনিবেশিক শাসন ও সাম্প্রদায়িকতার বিরুদ্ধে বজ্রকণ্ঠ হয়ে ওঠেন। “ধূমকেতু” পত্রিকা সম্পাদনার কারণে ব্রিটিশ সরকার তাঁকে কারাদণ্ড দেয়; কারাগারে তিনি ঐতিহাসিক “রাজবন্দীর জবানবন্দী” রচনা করেন। কুমিল্লার দৌলতপুর ও কান্দিরপাড় এবং ঢাকার সঙ্গে তাঁর ছিল গভীর প্রাণের সম্পর্ক। কবিতা, উপন্যাস, নাটক ছাড়াও তিনি প্রায় ৩,০০০-এর বেশি গান রচনা ও সুরারোপ করেন—যার মধ্যে আধুনিক, রাগপ্রধান, গজল, শ্যামাসংগীত ও ইসলামি গান সমান উৎকর্ষে সমৃদ্ধ।',
      },
      {
        heading: 'অসুস্থতা, স্বাধীন বাংলাদেশে আগমন ও চিরন্তন প্রেরণা',
        content:
          '১৯৪২ সালে এক দুরারোগ্য স্নায়ুরোগে আক্রান্ত হয়ে মাত্র ৪৩ বছর বয়সে কবি বাকশক্তি হারান। ১৯৭১ সালের মুক্তিযুদ্ধে তাঁর রণসংগীত “চল্ চল্ চল্” ও “কারার ঐ লৌহকপাট” মুক্তিযোদ্ধাদের অসীম প্রেরণা জুগিয়েছিল। স্বাধীনতার পর ১৯৭২ সালের ২৪ মে বাংলাদেশ সরকার তাঁকে সপরিবারে ঢাকায় নিয়ে আসে এবং জাতীয় কবির রাষ্ট্রীয় মর্যাদা ও একুশে পদক প্রদান করে। ১৯৭৬ সালের ২৯ আগস্ট তাঁর প্রয়াণ ঘটে; তাঁরই গানের ইচ্ছানুসারে ঢাকা বিশ্ববিদ্যালয় কেন্দ্রীয় মসজিদের পাশে তাঁকে সমাহিত করা হয়।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Early Hardships, Trishal Years & Military Service',
        content:
          'Born on 24 May 1899 in Churulia, Kazi Nazrul Islam—nicknamed “Dukhu Mia”—overcame childhood poverty by composing folk operas in Leto troupes. In 1914 he studied at Darirampur High School in Trishal, Mymensingh (now home to Jatiya Kabi Kazi Nazrul Islam University), before joining the 49th Bengali Regiment in 1917 where his formal literary career began.',
      },
      {
        heading: 'The Rebel Poet, Cumilla Ties & Musical Genius',
        content:
          'His 1922 masterpiece “Bidrohi” (The Rebel) and poetry volume Agnibeena electrified anti-colonial resistance across Bengal, earning him imprisonment by British authorities. Deeply connected to Cumilla and Dhaka, Nazrul composed over 3,000 songs spanning classical ragas, ghazals, revolutionary marches, and devotional traditions—standing fiercely for Hindu–Muslim harmony and women’s dignity.',
      },
      {
        heading: 'Independent Bangladesh & National Poet Laureate',
        content:
          'Silenced by an incurable neurological illness in 1942, Nazrul’s songs nonetheless powered Bangladesh’s 1971 Liberation War, with “Chol Chol Chol” becoming the national marching song. In May 1972 independent Bangladesh brought him to Dhaka with full state honors as National Poet. Upon his passing in August 1976, he was laid to rest beside the Dhaka University Central Mosque.',
      },
    ],
  },
  'zainul-abedin': {
    eraBn: 'বিংশ শতক (আধুনিক চারুকলা ও লোকশিল্প)',
    eraEn: '20th Century (Modern Bangladeshi Art)',
    birthPlaceBn: 'কিশোরগঞ্জ ও ময়মনসিংহ (ব্রহ্মপুত্র অববাহিকা)',
    birthPlaceEn: 'Kishoreganj & Mymensingh',
    accentColor: '#A17A2F',
    monogramBn: 'জ',
    legacyBn: 'বাংলাদেশের আধুনিক চিত্রকলার জনক, চারুকলা ইনস্টিটিউট ও সোনারগাঁও লোকশিল্প জাদুঘরের প্রতিষ্ঠাতা।',
    legacyEn: 'Founder of modern Bangladeshi visual art, the Dhaka Art Institute, and Sonargaon Folk Art Museum.',
    milestones: [
      { year: '১৯১৪ খ্রি.', titleBn: '২৯ ডিসেম্বর বৃহত্তর ময়মনসিংহের কিশোরগঞ্জে জন্ম', titleEn: 'Born on 29 December 1914 in Kishoreganj (Greater Mymensingh)' },
      { year: '১৯৪৩ খ্রি.', titleBn: 'বাংলার মহাদুর্ভিক্ষের ঐতিহাসিক কালি-তুলির স্কেচমালা অঙ্কন', titleEn: 'Created the acclaimed 1943 Bengal Famine ink-and-brush series' },
      { year: '১৯৪৮ খ্রি.', titleBn: 'ঢাকায় গভর্নমেন্ট ইনস্টিটিউট অব আর্টস (বর্তমান চারুকলা অনুষদ) প্রতিষ্ঠা', titleEn: 'Founded the Dhaka Art Institute (now Faculty of Fine Art, DU)' },
      { year: '১৯৬৯–১৯৭০ খ্রি.', titleBn: '৬৫ ফুট দীর্ঘ “নবান্ন” ও ৩০ ফুট দীর্ঘ “মনপুরা ৭০” স্ক্রল চিত্রকর্ম সৃষ্টি', titleEn: 'Painted monumental scrolls Nabanna (1969) and Manpura ’70' },
      { year: '১৯৭৫ খ্রি.', titleBn: 'নারায়ণগঞ্জের সোনারগাঁওয়ে বাংলাদেশ লোক ও কারুশিল্প ফাউন্ডেশন স্থাপন', titleEn: 'Established Bangladesh Folk Arts & Crafts Museum at Sonargaon' },
    ],
    fullBiographyBn: [
      {
        heading: 'ব্রহ্মপুত্র তীরে শৈশব ও শিল্পীসত্তার বিকাশ',
        content:
          'শিল্পাচার্য জয়নুল আবেদিন ১৯১৪ সালের ২৯ ডিসেম্বর বৃহত্তর ময়মনসিংহের কিশোরগঞ্জ জেলার কেন্দুয়ায় জন্মগ্রহণ করেন এবং তাঁর শৈশব কাটে ব্রহ্মপুত্র নদের তীরে ময়মনসিংহ শহরে। ব্রহ্মপুত্রের স্রোত, নৌকা, মাঝি ও গ্রামীণ প্রকৃতি ছিল তাঁর আজীবনের শিল্পপ্রেরণা। কলকাতা গভর্নমেন্ট স্কুল অব আর্ট থেকে ১৯৩৮ সালে প্রথম শ্রেণিতে প্রথম হয়ে স্নাতক সম্পন্ন করেন এবং গভর্নরস স্বর্ণপদক অর্জন করেন।',
      },
      {
        heading: '১৯৪৩-এর দুর্ভিক্ষের চিত্রমালা ও আন্তর্জাতিক খ্যাতি',
        content:
          '১৯৪৩ সালের ভয়াবহ বাংলা মহাদুর্ভিক্ষের মানবিক বিপর্যয় দেখে জয়নুল সস্তা প্যাকিং কাগজে কালো চাইনিজ কালি ও তুলির শক্তিশালী আঁচড়ে যে “দুর্ভিক্ষের স্কেচমালা” আঁকেন, তা তাঁকে রাতারাতি বিশ্বখ্যাত শিল্পীর মর্যাদা এনে দেয়। তাঁর “সংগ্রাম”, “গুণটানা”, “নবান্ন” (১৯৬৯) এবং ১৯৭০ সালের ঘূর্ণিঝড় নিয়ে আঁকা “মনপুরা ৭০” বাংলাদেশের শ্রমজীবী মানুষের অদম্য সংগ্রাম ও আত্মমর্যাদার অনন্য দলিল।',
      },
      {
        heading: 'চারুকলা অনুষদ, সংবিধান অলংকরণ ও সোনারগাঁও লোকশিল্প জাদুঘর',
        content:
          '১৯৪৮ সালে জয়নুল আবেদিন সহশিল্পীদের নিয়ে ঢাকায় গভর্নমেন্ট ইনস্টিটিউট অব আর্টস (বর্তমান ঢাকা বিশ্ববিদ্যালয়ের চারুকলা অনুষদ) প্রতিষ্ঠা করেন, যা এ দেশে প্রাতিষ্ঠানিক আধুনিক শিল্পকলার সূচনা ঘটায়। স্বাধীনতার পর ১৯৭২ সালে বাংলাদেশের মূল সংবিধানের অঙ্গসজ্জার নেতৃত্ব দেন তিনি। বাংলার ঐতিহ্যবাহী নকশিকাঁথা, মৃৎশিল্প ও জামদানি সংরক্ষণের জন্য ১৯৭৫ সালে নারায়ণগঞ্জের সোনারগাঁওয়ে লোক ও কারুশিল্প ফাউন্ডেশন এবং ময়মনসিংহে জয়নুল আবেদিন সংগ্রহশালা প্রতিষ্ঠা করেন। ১৯৭৬ সালের ২৮ মে ঢাকায় তাঁর প্রয়াণ ঘটে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Childhood Along the Brahmaputra & Artistic Training',
        content:
          'Born on 29 December 1914 in Kishoreganj and raised beside the Brahmaputra River in Mymensingh, Shilpacharya Zainul Abedin drew lifelong inspiration from riverine life, boatmen, and rural resilience. He graduated first in his class from the Government School of Art in Kolkata in 1938.',
      },
      {
        heading: 'The 1943 Bengal Famine Series & Iconic Scrolls',
        content:
          'Using stark black Chinese ink on inexpensive packing paper, Zainul’s 1943 Bengal Famine sketches exposed the human tragedy of colonial famine with unmatched moral force, winning international acclaim. Later masterworks including Struggle, the 65-foot Nabanna scroll (1969), and Manpura ’70 chronicled both the cultural richness and resilience of Bengal.',
      },
      {
        heading: 'Founding Modern Art & Folk Heritage Institutions',
        content:
          'In 1948 Zainul established the Dhaka Art Institute (now Faculty of Fine Art, University of Dhaka), launching Bangladesh’s modern art movement. After independence he directed the artistic illumination of Bangladesh’s 1972 Constitution and founded the Folk Arts and Crafts Museum at Sonargaon in 1975 before passing away in May 1976.',
      },
    ],
  },
  'khan-jahan-ali': {
    eraBn: 'পঞ্চদশ শতক (বাংলা সুলতানি আমল)',
    eraEn: '15th Century (Bengal Sultanate)',
    birthPlaceBn: 'খলিফাতাবাদ (বাগেরহাট) — স্থাপত্য ও নগর প্রতিষ্ঠাতা',
    birthPlaceEn: 'Khalifatabad (Bagerhat)',
    accentColor: '#14532D',
    monogramBn: 'খা',
    legacyBn: 'সুন্দরবন প্রান্তে খলিফাতাবাদ নগরী, ষাটগম্বুজ মসজিদ ও শত শত মিঠাপানির দিঘি নির্মাণ করে দক্ষিণ বাংলার জনপদ গড়ে তোলেন।',
    legacyEn: 'Reclaimed coastal marshlands to build Khalifatabad, the UNESCO-listed Sixty Dome Mosque, brick roads, and freshwater tanks.',
    milestones: [
      { year: 'আনু. ১৪৩০–১৪৫০ খ্রি.', titleBn: 'যশোর-খুলনা হয়ে বাগেরহাটে খলিফাতাবাদ টাকশাল নগরী পত্তন', titleEn: 'Established the Sultanate mint town of Khalifatabad in Bagerhat' },
      { year: 'আনু. ১৪৪২–১৪৫৯ খ্রি.', titleBn: 'ঐতিহাসিক ষাটগম্বুজ মসজিদ, ঘোড়াদিঘি ও ঠাকুরদিঘি নির্মাণ', titleEn: 'Constructed Shat Gombuj Masjid and historic freshwater reservoirs' },
      { year: '১৪৫৯ খ্রি.', titleBn: '২৫ অক্টোবর বাগেরহাটে ইন্তেকাল; সমাধি শিলালিপিতে তারিখ উৎকীর্ণ', titleEn: 'Passed away on 25 October 1459; date preserved on tomb inscription' },
    ],
    fullBiographyBn: [
      {
        heading: 'খলিফাতাবাদ নগরী পত্তন ও জনকল্যাণমূলক শাসন',
        content:
          'উলুঘ খান জাহান (হযরত খান জাহান আলী রহ.) ছিলেন পঞ্চদশ শতকে বাংলা সুলতানি আমলের এক অসাধারণ শাসক, নগর পরিকল্পনাবিদ ও আধ্যাত্মিক সাধক। বাংলার সুলতান নাসিরুদ্দিন মাহমুদ শাহের সমসাময়িক কালে তিনি ঝিনাইদহের বারোবাজার ও যশোর অঞ্চল হয়ে সুন্দরবন-সংলগ্ন লবণাক্ত ও বনাঞ্চলময় দক্ষিণ বাংলায় আগমন করেন এবং বর্তমান বাগেরহাট অঞ্চলে “খলিফাতাবাদ” নামক এক সমৃদ্ধ টাকশাল নগরী গড়ে তোলেন।',
      },
      {
        heading: 'ষাটগম্বুজ মসজিদ ও খান জাহানি স্থাপত্যশৈলী',
        content:
          'দক্ষিণ বাংলার জলাভূমিতে ইটের দৃঢ় ভিত্তি, পাকা সড়ক, সেতু ও মিঠাপানির সুবিশাল দিঘি (ঘোড়াদিঘি, ঠাকুরদিঘি) খনন করে তিনি উপকূলীয় অঞ্চলকে বসবাসযোগ্য করে তোলেন। তাঁর নির্মিত “ষাটগম্বুজ মসজিদ” (প্রকৃতপক্ষে ৮১টি গম্বুজবিশিষ্ট), নয়গম্বুজ মসজিদ, সিঙ্গাইর মসজিদ ও বিবি বেগনী মসজিদ বাংলায় অনন্য “খান জাহানি স্থাপত্যশৈলী” প্রবর্তন করে—যেখানে তুঘলকি ঢালু মিনার ও বাংলার ঐতিহ্যবাহী চৌচালা-পোড়ামাটির কারুকাজের অপূর্ব সমন্বয় ঘটেছে।',
      },
      {
        heading: 'সমাধি শিলালিপি ও ইউনেস্কো বিশ্ব ঐতিহ্য',
        content:
          'তাঁর সমাধি-ফলকের আরবি ও ফারসি শিলালিপি অনুসারে ১৪৫৯ খ্রিস্টাব্দের ২৫ অক্টোবর (২৭ জিলহজ ৮৬৩ হিজরি) তিনি ইন্তেকাল করেন; ওই শিলালিপিতে তাঁকে “উলুঘ খান-ই-আযম খান জাহান” হিসেবে অভিহিত করা হয়েছে। ১৯৮৫ সালে ইউনেস্কো তাঁর প্রতিষ্ঠিত “ঐতিহাসিক মসজিদ নগরী বাগেরহাট”-কে বিশ্ব ঐতিহ্যবাহী স্থান (World Heritage Site) হিসেবে স্বীকৃতি দেয়।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Founding of Khalifatabad & Regional Reclamation',
        content:
          'Ulugh Khan Jahan (Hazrat Khan Jahan Ali) was a 15th-century Bengal Sultanate governor, urban planner, and saint who transformed the marshy Sundarbans fringe into a thriving mint town known as Khalifatabad (present-day Bagerhat). Clearing jungle tracts, he built brick highways, bridges, and hundreds of freshwater tanks to sustain coastal settlements.',
      },
      {
        heading: 'Shat Gombuj Masjid & Khan Jahani Architecture',
        content:
          'Khan Jahan pioneered a distinctive architectural idiom blending Tughlaq-style corner towers with Bengali terracotta ornamentation and curved cornices. His crowning achievement, the Sixty Dome Mosque (Shat Gombuj Masjid, featuring 81 domes in total), functioned as both congregational mosque and administrative assembly hall.',
      },
      {
        heading: 'Tomb Inscription & UNESCO World Heritage',
        content:
          'Arabic and Persian inscriptions on his Bagerhat mausoleum record his passing on 25 October 1459 CE. In 1985 UNESCO inscribed the Historic Mosque City of Bagerhat as a World Heritage Site, preserving Khan Jahan’s enduring contribution to Bengal’s urban and spiritual heritage.',
      },
    ],
  },
  'hazrat-shah-jalal': {
    eraBn: 'চতুর্দশ শতক (আধ্যাত্মিক ও সাংস্কৃতিক ঐতিহ্য)',
    eraEn: '14th Century (Spiritual Heritage of Sylhet)',
    birthPlaceBn: 'সিলেট (দরগাহ গেট, সিলেট শহর)',
    birthPlaceEn: 'Sylhet (Dargah Quarter)',
    accentColor: '#0F766E',
    monogramBn: 'শা',
    legacyBn: 'সিলেট অঞ্চলের আধ্যাত্মিক ও সাংস্কৃতিক ইতিহাসের কেন্দ্রবিন্দু; মরক্কোর পরিব্রাজক ইবনে বতুতা ১৩৪৫ সালে তাঁর সঙ্গে সাক্ষাৎ করেন।',
    legacyEn: 'Pivotal spiritual figure in Sylhet’s history; famously visited and documented by Moroccan traveler Ibn Battuta in 1345 CE.',
    milestones: [
      { year: '১৩০৩ খ্রি.', titleBn: '৩৬০ জন আউলিয়াসহ সিলেট আগমন ও আধ্যাত্মিক কেন্দ্র স্থাপন', titleEn: 'Arrived in Sylhet with his companions in 1303 CE' },
      { year: '১৩৪৫ খ্রি.', titleBn: 'বিশ্বখ্যাত পরিব্রাজক ইবনে বতুতার সিলেটে আগমন ও সাক্ষাৎ বিবরণ', titleEn: 'Visited and chronicled by Ibn Battuta in his Rihla' },
      { year: '১৩৪৬ খ্রি.', titleBn: 'সিলেটে ইন্তেকাল; তাঁর দরগাহ আজও অন্যতম প্রধান ঐতিহ্যস্থল', titleEn: 'Passed away in 1346 CE; shrine remains a landmark of Sylhet' },
    ],
    fullBiographyBn: [
      {
        heading: 'সিলেট আগমন ও ঐতিহাসিক প্রেক্ষাপট',
        content:
          'হযরত শাহজালাল মুজাররদ ইয়ামেনি (রহ.) চতুর্দশ শতকের বাংলার অন্যতম শ্রেষ্ঠ সুফি সাধক, যাঁর নাম সিলেট অঞ্চলের সামাজিক, আধ্যাত্মিক ও সাংস্কৃতিক ইতিহাসের সঙ্গে ওতপ্রোতভাবে জড়িত। ঐতিহাসিক বর্ণনা ও শিলালিপি অনুসারে ১৩০৩ খ্রিস্টাব্দে তিনি তাঁর ৩৬০ জন সঙ্গী আউলিয়াসহ প্রাচীন শ্রীহট্ট (সিলেট) অঞ্চলে আগমন করেন এবং স্থানীয় জনপদে মানবতা, সাম্য ও আধ্যাত্মিক চর্চার কেন্দ্র স্থাপন করেন।',
      },
      {
        heading: 'ইবনে বতুতার প্রত্যক্ষদর্শী বিবরণ (১৩৪৫ খ্রি.)',
        content:
          'হযরত শাহজালাল সম্পর্কে সবচেয়ে মূল্যবান সমসাময়িক প্রামাণ্য দলিল পাওয়া যায় মরক্কোর বিশ্বখ্যাত পরিব্রাজক ইবনে বতুতার ভ্রমণকাহিনি “রিহলা”-তে। ১৩৪৫ খ্রিস্টাব্দে ইবনে বতুতা কেবল শাহজালালের সঙ্গে সাক্ষাতের উদ্দেশ্যেই দুর্গম পাহাড় ও নদী পেরিয়ে সিলেটে আসেন এবং তাঁর অনাড়ম্বর জীবনযাপন, আতিথেয়তা, মানবসেবা ও সমগ্র পূর্ববঙ্গে তাঁর গভীর নৈতিক প্রভাবের বিস্তারিত বিবরণ লিপিবদ্ধ করেন।',
      },
      {
        heading: 'সাংস্কৃতিক প্রভাব ও সিলেট দরগাহ ঐতিহ্য',
        content:
          'তাঁর সঙ্গী সাধকগণ সিলেট, সুনামগঞ্জ, মৌলভীবাজার, হবিগঞ্জ ও বৃহত্তর ময়মনসিংহ অঞ্চলে ছড়িয়ে পড়ে কৃষি, বসতি ও সম্প্রীতির সংস্কৃতি গড়ে তোলেন। ১৩৪৬ খ্রিস্টাব্দে সিলেটে তাঁর ওফাত ঘটে। সিলেট শহরের দরগাহ মহল্লায় অবস্থিত তাঁর মাজার, ঐতিহাসিক জালালি কবুতর ও স্থাপনাগুলো আজও বাংলাদেশের অন্যতম প্রধান ঐতিহ্য ও পরিদর্শন কেন্দ্র, আর তাঁর নামেই বাংলাদেশের প্রধান আন্তর্জাতিক বিমানবন্দর ও সিলেটের শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়ের নামকরণ করা হয়েছে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Arrival in 14th-Century Srihatta (Sylhet)',
        content:
          'Hazrat Shah Jalal (d. 1346 CE) was one of medieval Bengal’s most influential Sufi figures, forever interwoven with the cultural identity of Sylhet. Arriving in ancient Srihatta around 1303 CE alongside his companions, he established a spiritual and social center that reshaped the northeastern frontier of Bengal.',
      },
      {
        heading: 'Eyewitness Account by Ibn Battuta (1345 CE)',
        content:
          'The famed Moroccan traveler Ibn Battuta specifically journeyed up the rivers to Sylhet in 1345 CE to meet Shah Jalal. In his travelogue Rihla, Ibn Battuta vividly documented the saint’s austerity, warmth toward travelers, and profound moral standing across eastern Bengal.',
      },
      {
        heading: 'Enduring Heritage of Sylhet & Bangladesh',
        content:
          'Shah Jalal’s companions spread across Sylhet, Sunamganj, Habiganj, and Moulvibazar, contributing to settlement and syncretic cultural life. His shrine complex in Sylhet—famed for its historic architecture and Jalali pigeons—remains one of Bangladesh’s most visited heritage landmarks, and his name graces Shahjalal University of Science and Technology and Dhaka’s international airport.',
      },
    ],
  },
  'michael-madhusudan-dutt': {
    eraBn: 'ঊনবিংশ শতক (আধুনিক বাংলা সাহিত্য)',
    eraEn: '19th Century (Modern Bengali Literature)',
    birthPlaceBn: 'সাগরদাঁড়ি গ্রাম, কেশবপুর, যশোর',
    birthPlaceEn: 'Sagardari Village, Keshabpur, Jashore',
    accentColor: '#7C2D12',
    monogramBn: 'ম',
    legacyBn: 'বাংলা সাহিত্যে অমিত্রাক্ষর ছন্দ, সনেট (চতুর্দশপদী কবিতা) ও প্রথম আধুনিক মহাকাব্য “মেঘনাদবধ কাব্য”-এর স্রষ্টা।',
    legacyEn: 'Introduced blank verse (Amitrakshar Chhanda), the Bengali sonnet, and modern drama into Bengali literature.',
    milestones: [
      { year: '১৮২৪ খ্রি.', titleBn: '২৫ জানুয়ারি যশোরের কপোতাক্ষ নদের তীরে সাগরদাঁড়িতে জন্ম', titleEn: 'Born 25 January 1824 at Sagardari along the Kopotakkho River' },
      { year: '১৮৫৯ খ্রি.', titleBn: 'প্রথম আধুনিক বাংলা নাটক “শর্মিষ্ঠা” ও প্রহসন “একেই কি বলে সভ্যতা” রচনা', titleEn: 'Wrote Sharmistha and satirical plays ushering in modern Bengali theatre' },
      { year: '১৮৬১ খ্রি.', titleBn: 'বাংলা সাহিত্যের প্রথম মহাকাব্য “মেঘনাদবধ কাব্য” প্রকাশ', titleEn: 'Published Meghnad Badh Kavya, Bengal’s first modern epic' },
      { year: '১৮৬৬ খ্রি.', titleBn: 'ফ্রান্সের ভার্সাইয়ে অবস্থানকালে “চতুর্দশপদী কবিতাবলী” (কপোতাক্ষ নদ) প্রকাশ', titleEn: 'Published Bengali sonnets including Kopotakkho Nad while in Versailles' },
    ],
    fullBiographyBn: [
      {
        heading: 'সাগরদাঁড়িতে শৈশব ও বিশ্বসাহিত্যে অনুরাগ',
        content:
          'মহাকবি মাইকেল মধুসূদন দত্ত ১৮২৪ সালের ২৫ জানুয়ারি যশোর জেলার কেশবপুর উপজেলার কপোতাক্ষ নদের তীরে সাগরদাঁড়ি গ্রামে জন্মগ্রহণ করেন। পিতা রাজনারায়ণ দত্ত ছিলেন খ্যাতনামা আইনজীবী এবং মাতা জাহ্নবী দেবী। হিন্দু কলেজে অধ্যয়নকালে ইংরেজি, গ্রিক, লাতিন, ফরাসি ও ইতালীয় ভাষায় অসাধারণ দক্ষতা অর্জন করে প্রথম জীবনে তিনি ইংরেজি কবি হওয়ার স্বপ্ন দেখেন এবং “দ্য ক্যাপটিভ লেডি” রচনা করেন।',
      },
      {
        heading: 'মাতৃভাষা বাংলায় প্রত্যাবর্তন ও সাহিত্যবিপ্লব',
        content:
          'অচিরেই তিনি উপলব্ধি করেন প্রকৃত অমরত্ব কেবল মাতৃভাষাতেই সম্ভব। ১৮৫৮ থেকে ১৮৬২—মাত্র চার বছরে তিনি বাংলা সাহিত্যের রূপ আমূল বদলে দেন। তিনি রচনা করেন প্রথম আধুনিক বাংলা নাটক “শর্মিষ্ঠা”, সমাজব্যঙ্গ প্রহসন “একেই কি বলে সভ্যতা” ও “বুড় সালিকের ঘাড়ে রোঁ”, বাংলা সাহিত্যের প্রথম সার্থক ট্র্যাজেডি “কৃষ্ণকুমারী” এবং অমিত্রাক্ষর ছন্দে কালজয়ী মহাকাব্য “মেঘনাদবধ কাব্য” (১৮৬১)।',
      },
      {
        heading: 'ভার্সাইয়ে সনেট রচনা ও কপোতাক্ষ নদের স্মৃতি',
        content:
          'ব্যারিস্টারি পড়তে ইউরোপে অবস্থানকালে ফ্রান্সের ভার্সাই নগরে চরম অর্থকষ্টের মধ্যেও শৈশবের সাগরদাঁড়ি ও কপোতাক্ষ নদের স্মৃতিতে ব্যাকুল হয়ে তিনি বাংলায় সনেট (চতুর্দশপদী কবিতা) প্রবর্তন করেন—“সতত, হে নদ, তুমি পড় মোর মনে!” ১৮৭৩ সালের ২৯ জুন কলকাতায় তাঁর প্রয়াণ ঘটে। যশোরের সাগরদাঁড়িতে তাঁর পৈতৃক বাড়ি “মধুপল্লী” এবং প্রতিবছরের মধুমেলা আজও বাংলার সাহিত্যপ্রেমীদের তীর্থস্থান।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Youth in Sagardari & Classical Multilingual Training',
        content:
          'Born on 25 January 1824 at Sagardari beside the Kopotakkho River in Jashore, Michael Madhusudan Dutt mastered English, Greek, Latin, French, and Italian at Hindu College. Initially aspiring to become an English poet, he later realized that enduring literary greatness belonged to his mother tongue, Bangla.',
      },
      {
        heading: 'Four Years That Modernized Bengali Literature',
        content:
          'Between 1858 and 1862 Madhusudan single-handedly transformed Bengali poetry and drama. He introduced blank verse (Amitrakshar Chhanda), authored the first modern Bengali plays (Sharmistha, Krishnakumari), incisive social satires, and Bengal’s landmark modern epic Meghnad Badh Kavya (1861).',
      },
      {
        heading: 'Versailles Sonnets & Kopotakkho Legacy',
        content:
          'While studying law in Europe and living in Versailles under severe hardship, longing for his boyhood river inspired Bengal’s first sonnet collection (Chaturdashpadi Kabitabali, 1866), immortalizing the Kopotakkho River. His ancestral home “Modhupalli” in Jashore remains a protected literary museum.',
      },
    ],
  },
  'masterda-surya-sen': {
    eraBn: 'বিংশ শতক (ব্রিটিশবিরোধী স্বাধীনতা সংগ্রাম)',
    eraEn: '20th Century (Anti-Colonial Independence Struggle)',
    birthPlaceBn: 'নোয়াপাড়া গ্রাম, রাউজান, চট্টগ্রাম',
    birthPlaceEn: 'Noapara Village, Raozan, Chattogram',
    accentColor: '#991B1B',
    monogramBn: 'সূ',
    legacyBn: '১৯৩০ সালের ঐতিহাসিক চট্টগ্রাম যুব বিদ্রোহের মহানায়ক, যিনি উপনিবেশবিরোধী সাহসিকতার অবিস্মরণীয় দৃষ্টান্ত স্থাপন করেন।',
    legacyEn: 'Leader of the 1930 Chattogram Armoury Uprising, an enduring symbol of anti-colonial courage.',
    milestones: [
      { year: '১৮৯৪ খ্রি.', titleBn: '২২ মার্চ চট্টগ্রামের রাউজান উপজেলার নোয়াপাড়ায় জন্ম', titleEn: 'Born on 22 March 1894 in Raozan, Chattogram' },
      { year: '১৯১৮ খ্রি.', titleBn: 'চট্টগ্রামের ন্যাশনাল হাই স্কুলে গণিত শিক্ষক হিসেবে যোগদান ও “মাস্টারদা” পরিচিতি', titleEn: 'Joined Chattogram National School as mathematics teacher, earning the name Masterda' },
      { year: '১৯৩০ খ্রি.', titleBn: '১৮ এপ্রিল চট্টগ্রাম অস্ত্রাগার লুণ্ঠন ও জালালাবাদ পাহাড়ের যুদ্ধ', titleEn: 'Led the 18 April 1930 Chattogram Uprising and Jalalabad Battle' },
      { year: '১৯৩৪ খ্রি.', titleBn: '১২ জানুয়ারি চট্টগ্রাম কেন্দ্রীয় কারাগারে ফাঁসির মঞ্চে আত্মদান', titleEn: 'Martyred on 12 January 1934 at Chattogram Central Jail' },
    ],
    fullBiographyBn: [
      {
        heading: 'রাউজানে জন্ম ও শিক্ষক “মাস্টারদা” হয়ে ওঠা',
        content:
          'ব্রিটিশবিরোধী সশস্ত্র স্বাধীনতা সংগ্রামের কিংবদন্তি নায়ক সূর্য সেন ১৮৯৪ সালের ২২ মার্চ চট্টগ্রাম জেলার রাউজান উপজেলার নোয়াপাড়া গ্রামে জন্মগ্রহণ করেন। চট্টগ্রাম কলেজ ও বহরমপুর কৃষ্ণনাথ কলেজ থেকে বিএ ডিগ্রি অর্জন করে ১৯১৮ সালে চট্টগ্রামের উমাতারা ন্যাশনাল স্কুলে গণিতের শিক্ষক হিসেবে যোগ দেন। শান্ত, নিরহংকার ও আদর্শবাদী স্বভাবের কারণে ছাত্র ও বিপ্লবীদের কাছে তিনি “মাস্টারদা” নামে চিরপরিচিত হয়ে ওঠেন।',
      },
      {
        heading: '১৯৩০ সালের চট্টগ্রাম যুব বিদ্রোহ ও জালালাবাদ যুদ্ধ',
        content:
          'সূর্য সেনের নেতৃত্বে গড়ে ওঠে “ইন্ডিয়ান রিপাবলিকান আর্মি—চট্টগ্রাম শাখা”, যেখানে অনন্ত সিংহ, গণেশ ঘোষ, লোকনাথ বল, নির্মল সেন, প্রীতিলতা ওয়াদ্দেদার ও কল্পনা দত্তের মতো অকুতোভয় তরুণ-তরুণীরা সমবেত হন। ১৯৩০ সালের ১৮ এপ্রিল রাতে এই বাহিনী চট্টগ্রামের পুলিশ ও অক্সিলিয়ারি ফোর্স অস্ত্রাগার দখল করে, টেলিগ্রাফ ও রেল যোগাযোগ বিচ্ছিন্ন করে এবং স্বাধীন অস্থায়ী বিপ্লবী সরকার ঘোষণা করে। ২২ এপ্রিল জালালাবাদ পাহাড়ে ব্রিটিশ সৈন্যদের বিরুদ্ধে বীরত্বপূর্ণ সম্মুখযুদ্ধে ১২ জন তরুণ বিপ্লবী শহিদ হন।',
      },
      {
        heading: 'দীর্ঘ আত্মগোপন ও শহিদি আত্মদান',
        content:
          'চট্টগ্রাম অভ্যুত্থানের পর প্রায় তিন বছর গ্রামবাসীর আশ্রয়ে আত্মগোপনে থেকে সূর্য সেন আন্দোলন পরিচালনা করেন; ১৯৩২ সালে তাঁর নির্দেশনায় প্রীতিলতা ওয়াদ্দেদার পাহাড়তলী ইউরোপিয়ান ক্লাব অভিযানে নেতৃত্ব দেন। ১৯৩৩ সালের ফেব্রুয়ারিতে পটিয়ার গৈরালা গ্রামে বিশ্বাসঘাতকতার শিকার হয়ে তিনি গ্রেপ্তার হন। অমানুষিক নির্যাতনের পর ১৯৩৪ সালের ১২ জানুয়ারি চট্টগ্রাম কেন্দ্রীয় কারাগারে ফাঁসির মঞ্চে তিনি জীবন উৎসর্গ করেন। আজও ঢাকা বিশ্ববিদ্যালয়ের সূর্য সেন হল ও চট্টগ্রামের ঐতিহাসিক স্থানগুলো তাঁর স্মৃতি বহন করছে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Early Life in Raozan & Becoming “Masterda”',
        content:
          'Born on 22 March 1894 in Noapara village, Raozan (Chattogram), Surya Sen graduated from Krishnath College before returning home in 1918 to teach mathematics at Chattogram National School. Loved for his calm discipline and integrity, students and freedom fighters alike addressed him simply as “Masterda.”',
      },
      {
        heading: 'The 1930 Chattogram Uprising & Jalalabad Battle',
        content:
          'Organizing the Chattogram branch of the Indian Republican Army—which notably included women revolutionaries Pritilata Waddedar and Kalpana Datta—Surya Sen led the daring 18 April 1930 raid capturing British armories, cutting rail and telegraph links, and proclaiming a provisional revolutionary government. Four days later his fighters fought British troops bravely at Jalalabad Hills.',
      },
      {
        heading: 'Underground Resistance & Martyrdom',
        content:
          'Evading capture for nearly three years with the shelter of rural villagers, Masterda continued directing anti-colonial operations until betrayal led to his arrest in February 1933. Executed at Chattogram Central Jail on 12 January 1934, Surya Sen remains an enduring icon of courage in Bangladesh and South Asia.',
      },
    ],
  },
  'hason-raja': {
    eraBn: 'ঊনবিংশ–বিংশ শতক (মরমী লোকসংগীত)',
    eraEn: '19th–20th Century (Mystic Folk Music)',
    birthPlaceBn: 'লক্ষণশ্রী, সুনামগঞ্জ (সুরমা তীর)',
    birthPlaceEn: 'Lakshmanshri, Sunamganj',
    accentColor: '#92400E',
    monogramBn: 'হা',
    legacyBn: '“লোকে বলে বলেরে ঘর-বাড়ি ভালা নাই আমার”—সুরমা-হাওর অঞ্চলের মরমী গানকে রবীন্দ্রনাথ ঠাকুর অক্সফোর্ড বক্তৃতায় প্রশংসা করেছিলেন।',
    legacyEn: 'Haor-region mystic poet-composer whose philosophy was praised by Rabindranath Tagore in his Hibbert Lectures.',
    milestones: [
      { year: '১৮৫৪ খ্রি.', titleBn: '২১ ডিসেম্বর সুনামগঞ্জের লক্ষণশ্রী জমিদার পরিবারে জন্ম', titleEn: 'Born on 21 December 1854 in Sunamganj' },
      { year: '১৯০৬ খ্রি.', titleBn: '“হাসন উদাস” কাব্যগ্রন্থ প্রকাশ ও শত শত মরমী গান রচনা', titleEn: 'Published Hason Udash and composed enduring mystic songs' },
      { year: '১৯২২ খ্রি.', titleBn: '৬ ডিসেম্বর সুনামগঞ্জে পরলোকগমন; সুনামগঞ্জে হাসন রাজা মিউজিয়াম সংরক্ষিত', titleEn: 'Passed away in 1922; preserved at Hason Raja Museum, Sunamganj' },
    ],
    fullBiographyBn: [
      {
        heading: 'সুনামগঞ্জের জমিদার পরিবারে জন্ম ও বৈচিত্র্যময় যৌবন',
        content:
          'মরমী কবি দেওয়ান হাসন রাজা চৌধুরী ১৮৫৪ সালের ২১ ডিসেম্বর সুনামগঞ্জ শহরের লক্ষণশ্রী পরগনার এক বিশাল জমিদার পরিবারে জন্মগ্রহণ করেন। মাত্র ১৫ বছর বয়সে পিতৃহারা হয়ে বিশাল জমিদারির দায়িত্ব কাঁধে নেন। প্রথম জীবনে তিনি ছিলেন সৌখিন, বিলাসী ও শিকারপ্রিয় জমিদার—কিন্তু জীবনের অনিত্যতা ও আধ্যাত্মিক উপলব্ধি এক সময় তাঁর অন্তর্জগতে গভীর রূপান্তর ঘটায়।',
      },
      {
        heading: 'আধ্যাত্মিক রূপান্তর ও কালজয়ী মরমী গান',
        content:
          'বৈভবের মোহ ত্যাগ করে হাসন রাজা নিজেকে “উদাসীন পাগল হাসন” বলে ঘোষণা করেন এবং সুরমা ও হাওর জনপদের সহজ ভাষায় রচনা করেন অজস্র মরমী গান। “লোকে বলে বলেরে ঘর-বাড়ি ভালা নাই আমার”, “আঁখি মুঞ্জিয়া দেখ রূপ রে”, “সোনা বন্ধে আমারে দেওয়ানা বানাইলো” এবং “মাটির পিঞ্জিরার মাঝে বন্দী হইয়া রে”—তাঁর গানগুলোতে দেহতত্ত্ব, বিরহ ও মানবজীবনের ক্ষণস্থায়িত্বের অপূর্ব দর্শন ফুটে উঠেছে। ১৯০৬ সালে তাঁর বিখ্যাত সংকলন “হাসন উদাস” প্রকাশিত হয়।',
      },
      {
        heading: 'রবীন্দ্রনাথের স্বীকৃতি ও হাসন রাজা জাদুঘর',
        content:
          'বিশ্বকবি রবীন্দ্রনাথ ঠাকুর ১৯২৫ সালে ভারতীয় দর্শন কংগ্রেসে এবং ১৯৩০ সালে অক্সফোর্ড বিশ্ববিদ্যালয়ে প্রদত্ত বিখ্যাত “দ্য রিলিজিয়ন অব ম্যান” (হিবার্ট লেকচার) বক্তৃতায় হাসন রাজার দার্শনিক গভীরতার উচ্ছ্বসিত প্রশংসা করেন। ১৯২২ সালের ৬ ডিসেম্বর তাঁর ইন্তেকাল ঘটে। সুনামগঞ্জ শহরের তেঘরিয়ায় তাঁর পৈতৃক বাড়িতে স্থাপিত “হাসন রাজা মিউজিয়াম” আজও তাঁর ব্যবহৃত নিদর্শন ও গানের ঐতিহ্য সংরক্ষণ করছে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Zamindar Heritage in Sunamganj & Inner Awakening',
        content:
          'Born on 21 December 1854 in Lakshmanshri, Sunamganj, Dewan Hason Raja inherited vast estates at age fifteen. Initially known for an extravagant lifestyle, a profound spiritual awakening turned him away from worldly pride toward humility, charity, and mystic contemplation across the haor wetlands.',
      },
      {
        heading: 'Mystic Songs of the Surma & Haor Region',
        content:
          'Composing in vivid Sylheti-Bangla idiom, Hason Raja authored enduring classics such as “Loke Bole Bole Re Ghor Bari Bhala Nai Amar” and “Matir Pinjirar Majhe,” collected in his 1906 volume Hason Udash. His lyrics explore human impermanence, longing, and the unity of creation.',
      },
      {
        heading: 'Tagore’s Oxford Tribute & Cultural Legacy',
        content:
          'Rabindranath Tagore famously quoted and praised Hason Raja’s philosophy during his 1930 Hibbert Lectures at Oxford University (The Religion of Man). Passing away in December 1922, his home in Sunamganj now houses the Hason Raja Museum.',
      },
    ],
  },
  'ustad-alauddin-khan': {
    eraBn: 'ঊনবিংশ–বিংশ শতক (উপমহাদেশীয় উচ্চাঙ্গসংগীত)',
    eraEn: '19th–20th Century (Classical Music Maestro)',
    birthPlaceBn: 'শিবপুর গ্রাম, নবীনগর, ব্রাহ্মণবাড়িয়া',
    birthPlaceEn: 'Shibpur Village, Nabinagar, Brahmanbaria',
    accentColor: '#7E22CE',
    monogramBn: 'আ',
    legacyBn: 'মাইহার ঘরানার প্রতিষ্ঠাতা এবং পণ্ডিত রবিশঙ্কর ও ওস্তাদ আলী আকবর খাঁর গুরু; বিশ্বমঞ্চে বাংলার শাস্ত্রীয় সংগীতের পথিকৃৎ।',
    legacyEn: 'Founder of the Maihar Gharana and guru to Pandit Ravi Shankar and Ustad Ali Akbar Khan.',
    milestones: [
      { year: '১৮৬২ খ্রি.', titleBn: 'ব্রাহ্মণবাড়িয়ার নবীনগর উপজেলার শিবপুর গ্রামে জন্ম', titleEn: 'Born in Shibpur, Nabinagar, Brahmanbaria' },
      { year: 'বিংশ শতক', titleBn: 'সরোদসহ বহু বাদ্যযন্ত্রে পারদর্শিতা ও মাইহার ঘরানা সৃষ্টি', titleEn: 'Mastered sarod and founded the influential Maihar Gharana' },
      { year: '১৯৩৫–১৯৭২ খ্রি.', titleBn: 'আন্তর্জাতিক সংগীত সফর ও বিশ্বজুড়ে অগণিত শাস্ত্রীয় সংগীতশিল্পী গড়ে তোলা', titleEn: 'Toured globally and mentored generations of classical maestros' },
    ],
    fullBiographyBn: [
      {
        heading: 'ব্রাহ্মণবাড়িয়ার শিবপুরে জন্ম ও সুরের টানে গৃহত্যাগ',
        content:
          'উপমহাদেশীয় শাস্ত্রীয় সংগীতের প্রবাদপ্রতিম পুরুষ সুরসম্রাট ওস্তাদ আলাউদ্দিন খাঁ (১৮৬২–১৯৭২) ব্রাহ্মণবাড়িয়া জেলার নবীনগর উপজেলার শিবপুর গ্রামে জন্মগ্রহণ করেন। বড় ভাই ফকির আফতাবউদ্দিন খাঁর কাছে তাঁর প্রাথমিক সংগীতশিক্ষা। মাত্র দশ বছর বয়সে সংগীতসাধনার অদম্য নেশায় বাড়ি ছেড়ে তিনি যাত্রাদল, কলকাতার নুলো গোপাল, অমৃতলাল দত্ত এবং পরবর্তীতে রামপুরের প্রখ্যাত বীণাবাদক ওস্তাদ ওয়াজির খাঁর কাছে কঠোর সাধনায় বহু বাদ্যযন্ত্র ও রাগসংগীতে অসামান্য ব্যুৎপত্তি অর্জন করেন।',
      },
      {
        heading: 'মাইহার ঘরানা, সরোদের আধুনিকায়ন ও শত রাগের স্রষ্টা',
        content:
          'মাইহার রাজ্যের সভাগায়ক নিযুক্ত হয়ে তিনি বিশ্বের অন্যতম প্রভাবশালী “মাইহার-সেনিয়া ঘরানা” প্রতিষ্ঠা করেন এবং “মাইহার ব্যান্ড” গঠন করে ভারতীয় শাস্ত্রীয় সংগীতে অর্কেস্ট্রা ধারার প্রবর্তন করেন। তিনি সরোদ বাদ্যযন্ত্রের গঠন আধুনিকায়ন করেন এবং হেমন্ত, হেম-বেহাগ, মদনমঞ্জরী, দুর্গেশ্বরীসহ বহু নতুন রাগ সৃষ্টি করেন।',
      },
      {
        heading: 'বিশ্ববরেণ্য শিষ্যপরম্পরা ও বাংলার গর্ব',
        content:
          'পণ্ডিত রবিশঙ্কর, পুত্র ওস্তাদ আলী আকবর খাঁ, কন্যা বিদুষী অন্নপূর্ণা দেবী, পণ্ডিত পান্নালাল ঘোষ ও পণ্ডিত নিখিল বন্দ্যোপাধ্যায়ের মতো বিশ্ববিখ্যাত শিল্পীরা ছিলেন তাঁর প্রত্যক্ষ শিষ্য—যাঁদের মাধ্যমে বাংলার ব্রাহ্মণবাড়িয়ার এই সাধকের সুর বিশ্বমঞ্চে ছড়িয়ে পড়ে। ১৯৭২ সালের ৬ সেপ্টেম্বর ১১০ বছর বয়সে তাঁর প্রয়াণ ঘটে; ব্রাহ্মণবাড়িয়ায় ওস্তাদ আলাউদ্দিন খাঁ সংগীতাঙ্গন ও জাদুঘর তাঁর অমর কীর্তি বহন করছে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Origins in Brahmanbaria & Devotion to Music',
        content:
          'Born in Shibpur village, Nabinagar (Brahmanbaria) around 1862, Ustad Alauddin Khan ran away from home as a boy to pursue music, enduring years of rigorous training in Kolkata and Rampur under master Wazir Khan until he mastered dozens of instruments and classical ragas.',
      },
      {
        heading: 'Creating the Maihar Gharana & Modernizing the Sarod',
        content:
          'As court musician in Maihar, he founded the globally renowned Maihar-Seniya Gharana, pioneered Indian classical chamber orchestras with the Maihar Band, redesigned the modern sarod, and composed numerous new ragas including Hemant and Madanmanjari.',
      },
      {
        heading: 'Mentoring Global Legends',
        content:
          'Through his disciples—Pandit Ravi Shankar, son Ustad Ali Akbar Khan, daughter Annapurna Devi, and Pandit Pannalal Ghosh—Baba Alauddin Khan carried Bengal’s musical discipline onto the world stage. He lived over a century, passing away in September 1972.',
      },
    ],
  },
  'nawab-khwaja-salimullah': {
    eraBn: 'বিংশ শতকের প্রথমার্ধ (ঢাকার নাগরিক ও শিক্ষার ইতিহাস)',
    eraEn: 'Early 20th Century (Dhaka Civic & Educational History)',
    birthPlaceBn: 'আহসান মঞ্জিল, পুরান ঢাকা',
    birthPlaceEn: 'Ahsan Manzil, Old Dhaka',
    accentColor: '#14532D',
    monogramBn: 'স',
    legacyBn: 'ঢাকা বিশ্ববিদ্যালয় প্রতিষ্ঠার অন্যতম প্রধান প্রবক্তা, ঢাকার আধুনিক বিদ্যুৎ-পানি সরবরাহ ও শিক্ষাপ্রতিষ্ঠান গড়ে তোলায় অবদান রেখেছেন।',
    legacyEn: 'Key advocate for the founding of the University of Dhaka and patron of Dhaka’s civic infrastructure.',
    milestones: [
      { year: '১৮৭১ খ্রি.', titleBn: '৭ জুন ঢাকার আহসান মঞ্জিলে জন্মগ্রহণ', titleEn: 'Born on 7 June 1871 at Ahsan Manzil, Dhaka' },
      { year: '১৯০১ খ্রি.', titleBn: 'ঢাকার চতুর্থ নবাব হিসেবে দায়িত্ব গ্রহণ ও নাগরিক উন্নয়ন উদ্যোগ', titleEn: 'Became the 4th Nawab of Dhaka and expanded civic philanthropy' },
      { year: '১৯০৬ খ্রি.', titleBn: 'ঢাকায় সর্বভারতীয় শিক্ষা সম্মেলন আয়োজন ও শিক্ষার প্রসারে উদ্যোগ', titleEn: 'Hosted the 1906 Dhaka educational conference' },
      { year: '১৯১২ খ্রি.', titleBn: 'ঢাকা বিশ্ববিদ্যালয় প্রতিষ্ঠার দাবিতে অগ্রণী ভূমিকা ও জমি দান', titleEn: 'Championed the establishment of University of Dhaka' },
    ],
    fullBiographyBn: [
      {
        heading: 'আহসান মঞ্জিলে জন্ম ও ঢাকার নাগরিক উন্নয়ন',
        content:
          'নবাব স্যার খাজা সলিমুল্লাহ বাহাদুর ১৮৭১ সালের ৭ জুন বুড়িগঙ্গা তীরের ঐতিহাসিক আহসান মঞ্জিলে জন্মগ্রহণ করেন। পিতা নবাব আহসানউল্লাহর মৃত্যুর পর ১৯০১ সালে তিনি ঢাকার নবাব হিসেবে দায়িত্ব নেন। পূর্ব বাংলার পিছিয়ে পড়া জনগোষ্ঠীর শিক্ষা, কারিগরি প্রশিক্ষণ ও নাগরিক উন্নয়নে তিনি বিশাল অর্থ ব্যয় করেন। আহসানউল্লাহ ইঞ্জিনিয়ারিং স্কুল (বর্তমান বুয়েট), সলিমুল্লাহ এতিমখানা এবং ঢাকার বিদ্যুৎ ও বিশুদ্ধ পানি সরবরাহ ব্যবস্থার সম্প্রসারণে ঢাকার নবাব পরিবারের অবদান অনন্য।',
      },
      {
        heading: 'পূর্ব বাংলা ও ঢাকা বিশ্ববিদ্যালয় প্রতিষ্ঠার আন্দোলন',
        content:
          '১৯০৫ সালে ঢাকাকে রাজধানী করে পূর্ব বাংলা ও আসাম প্রদেশ গঠিত হলে ঢাকার অর্থনৈতিক, প্রশাসনিক ও শিক্ষাগত নবজাগরণ শুরু হয়। ১৯১১ সালে বঙ্গভঙ্গ রদ হলে পূর্ব বাংলার মানুষের উচ্চশিক্ষার অধিকার নিশ্চিত করতে নবাব সলিমুল্লাহ, নবাব সৈয়দ নওয়াব আলী চৌধুরী ও শেরে বাংলা এ কে ফজলুল হক মিলে লর্ড হার্ডিঞ্জের কাছে ঢাকায় একটি আবাসিক বিশ্ববিদ্যালয় প্রতিষ্ঠার জোরালো দাবি জানান। তিনি বিশ্ববিদ্যালয়ের জন্য রমনায় জমি বরাদ্দে অগ্রণী ভূমিকা রাখেন, যার ফলশ্রুতিতে ১৯২১ সালে ঢাকা বিশ্ববিদ্যালয় প্রতিষ্ঠিত হয়।',
      },
      {
        heading: 'প্রয়াণ ও ঢাকাই ঐতিহ্যে স্মরণ',
        content:
          'উদার দানশীলতা ও রাজনৈতিক কর্মকাণ্ডের কারণে জীবনের শেষ প্রান্তে তিনি বিপুল ঋণগ্রস্ত হয়ে পড়েন এবং ১৯১৫ সালের ১৬ জানুয়ারি মাত্র ৪৩ বছর বয়সে কলকাতায় ইন্তেকাল করেন; ঢাকার বেগমবাজারে নবাব পরিবারের সমাধিস্থলে তাঁকে সমাহিত করা হয়। তাঁর স্মৃতিতে ঢাকা বিশ্ববিদ্যালয়ের সলিমুল্লাহ মুসলিম হল এবং স্যার সলিমুল্লাহ মেডিকেল কলেজ (মিটফোর্ড) আজও দাঁড়িয়ে আছে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Ahsan Manzil Roots & Civic Modernizer of Dhaka',
        content:
          'Born on 7 June 1871 at Ahsan Manzil along the Buriganga River, Nawab Sir Khwaja Salimullah succeeded his father in 1901. Investing heavily in public welfare, he supported technical education (the precursor to BUET), orphanages, and civic utilities across Dhaka.',
      },
      {
        heading: 'Championing the University of Dhaka',
        content:
          'After the 1911 annulment of the Partition of Bengal, Salimullah joined Nawab Ali Chowdhury and A. K. Fazlul Huq in pressing Viceroy Lord Hardinge to establish a university in Dhaka to serve eastern Bengal’s youth. His advocacy and land support laid the cornerstone for the University of Dhaka (opened 1921).',
      },
      {
        heading: 'Legacy in Dhaka’s Institutions',
        content:
          'Passing away in January 1915 at age forty-three, Nawab Salimullah is commemorated in Salimullah Muslim Hall at the University of Dhaka and Sir Salimullah Medical College.',
      },
    ],
  },
  'sachin-dev-burman': {
    eraBn: 'বিংশ শতক (বাংলার লোক ও আধুনিক সংগীত)',
    eraEn: '20th Century (Bengal Folk & Film Music)',
    birthPlaceBn: 'চর্থা, কুমিল্লা শহর',
    birthPlaceEn: 'Chartha, Cumilla Town',
    accentColor: '#B45309',
    monogramBn: 'শ',
    legacyBn: 'কুমিল্লার মাটি ও গোমতী নদীর ভাটিয়ালি সুরকে বাংলা ও উপমহাদেশীয় সংগীতে অমর করে তুলেছেন।',
    legacyEn: 'Immortalized East Bengal’s Bhatiyali folk melodies across Bengali and South Asian music.',
    milestones: [
      { year: '১৯০৬ খ্রি.', titleBn: '১ অক্টোবর কুমিল্লার চর্থায় জন্ম ও কুমিল্লা ভিক্টোরিয়া কলেজে অধ্যয়ন', titleEn: 'Born 1 October 1906 in Cumilla; studied at Cumilla Victoria College' },
      { year: '১৯৩০-এর দশক', titleBn: 'পূর্ব বাংলার ভাটিয়ালি ও লোকসুর নিয়ে অসংখ্য কালজয়ী বাংলা গান রেকর্ড', titleEn: 'Recorded iconic Bengali folk and modern classics' },
      { year: '১৯৪৪–১৯৭৫ খ্রি.', titleBn: 'উপমহাদেশের অন্যতম শ্রেষ্ঠ সুরকার হিসেবে চিরস্থায়ী খ্যাতি অর্জন', titleEn: 'Achieved legendary acclaim across South Asian cinema and music' },
    ],
    fullBiographyBn: [
      {
        heading: 'কুমিল্লার চর্থায় শৈশব ও গোমতীর ভাটিয়ালি',
        content:
          'সুরসাগর শচীন দেববর্মণ (এস ডি বর্মণ) ১৯০৬ সালের ১ অক্টোবর কুমিল্লা শহরের চর্থা এলাকার ঐতিহাসিক রাজবাড়িতে জন্মগ্রহণ করেন। কুমিল্লা জিলা স্কুল ও কুমিল্লা ভিক্টোরিয়া কলেজে তাঁর শিক্ষাজীবন কাটে। কুমিল্লায় থাকাকালে তিনি কবি কাজী নজরুল ইসলামের ঘনিষ্ঠ সান্নিধ্য পান এবং গোমতী নদীর মাঝি, বাউল ও ভাটিয়ালি শিল্পীদের গান শুনে পূর্ব বাংলার মাটির সুর নিজের হৃদয়ে ধারণ করেন।',
      },
      {
        heading: 'বাংলা সংগীতে অমর কণ্ঠ ও সুরসাধনা',
        content:
          'কলকাতায় উচ্চাঙ্গসংগীতের তালিম নেওয়ার পর ১৯৩০-এর দশকে তাঁর অনন্য দরদি কণ্ঠে রেকর্ড হওয়া বাংলা গান—“তুমি এসেছিলে পরশু”, “কে যাস রে ভাটি গাঙ বাইয়া”, “বর্ণে গন্ধে ছন্দে গীতিতে” এবং “শোনো গো দখিন হাওয়া”—বাংলার সংগীত-ভুবনে চিরন্তন আসন লাভ করে। স্ত্রী মীরা দেববর্মণ ছিলেন তাঁর বহু কালজয়ী বাংলা গানের গীতিকার।',
      },
      {
        heading: 'উপমহাদেশীয় চলচ্চিত্র সংগীতে কিংবদন্তি ও কুমিল্লায় স্মৃতি',
        content:
          '১৯৪৪ সালে মুম্বাই পাড়ি জমিয়েও তিনি কখনো বাংলার লোকসুর ভোলেননি; “পিয়াসা”, “গাইড”, “বন্দিনী”, “অভিমান” ও “আরাধনা”-র মতো অসংখ্য কালজয়ী চলচ্চিত্রে পূর্ব বাংলার ভাটিয়ালি সুরকে বিশ্বজুড়ে জনপ্রিয় করে তোলেন। ১৯৭৫ সালের ৩১ অক্টোবর তাঁর প্রয়াণ ঘটে। কুমিল্লার চর্থায় তাঁর পৈতৃক বাড়িতে আজ শচীন দেববর্মণ সাংস্কৃতিক কমপ্লেক্স সংরক্ষিত হচ্ছে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Cumilla Childhood & Bhatiyali Folk Roots',
        content:
          'Born on 1 October 1906 at Chartha in Cumilla, Sachin Dev Burman studied at Cumilla Zilla School and Cumilla Victoria College. Immersed in the boatmen’s Bhatiyali songs along the Gomti River and encouraged by Kazi Nazrul Islam, he carried East Bengal’s folk idioms throughout his musical career.',
      },
      {
        heading: 'Timeless Bengali Classics',
        content:
          'After classical training in Kolkata, Burman recorded iconic Bengali songs during the 1930s and 1940s—including “Ke Jash Re Bhati Gang Baiya” and “Tumi Eshechhile Porshu”—frequently collaborating with lyricist and wife Meera Dev Burman.',
      },
      {
        heading: 'South Asian Musical Legend',
        content:
          'Moving to Mumbai in 1944, S. D. Burman infused classic cinema (Pyaasa, Guide, Bandini, Abhimaan) with unmistakable East Bengali folk melodies, becoming one of South Asia’s most beloved composers before passing away in October 1975.',
      },
    ],
  },
  'haji-shariatullah': {
    eraBn: 'ঊনবিংশ শতক (কৃষক অধিকার ও ফরায়েজি আন্দোলন)',
    eraEn: '19th Century (Faraizi Social & Agrarian Reform)',
    birthPlaceBn: 'শামাইল গ্রাম, শিবচর, মাদারীপুর (বৃহত্তর ফরিদপুর)',
    birthPlaceEn: 'Shamail, Shibchar, Madaripur (Greater Faridpur)',
    accentColor: '#166534',
    monogramBn: 'শ',
    legacyBn: 'নীলকর ও জমিদারি শোষণের বিরুদ্ধে পূর্ব বাংলার গ্রামীণ কৃষকদের ঐক্যবদ্ধ ও সচেতন করে তুলেছিলেন।',
    legacyEn: 'Mobilized rural peasants of East Bengal against indigo planter and zamindari exploitation.',
    milestones: [
      { year: '১৭৮১ খ্রি.', titleBn: 'বৃহত্তর ফরিদপুরের মাদারীপুর অঞ্চলে জন্মগ্রহণ', titleEn: 'Born in 1781 in the Madaripur / Greater Faridpur region' },
      { year: '১৮১৮ খ্রি.', titleBn: 'পূর্ব বাংলায় ফরায়েজি সংস্কার ও কৃষক সচেতনতা আন্দোলন সূচনা', titleEn: 'Initiated the Faraizi social and agrarian movement in 1818' },
      { year: '১৮৪০ খ্রি.', titleBn: 'মাদারীপুরে ইন্তেকাল; পুত্র দুদু মিয়া আন্দোলনের নেতৃত্ব অব্যাহত রাখেন', titleEn: 'Passed away in 1840; succeeded by his son Dudu Miyan' },
    ],
    fullBiographyBn: [
      {
        heading: 'মাদারীপুরে জন্ম ও আরব-বাংলার জ্ঞানসাধনা',
        content:
          'হাজী শরীয়তুল্লাহ ১৭৮১ খ্রিস্টাব্দে বৃহত্তর ফরিদপুরের মাদারীপুর জেলার শিবচর উপজেলার শামাইল গ্রামে জন্মগ্রহণ করেন। কলকাতা ও হুগলিতে প্রাথমিক শিক্ষার পর ১৭৯৯ সালে তিনি মক্কায় গমন করেন এবং প্রায় দুই দশক ধর্মশাস্ত্র, সমাজতত্ত্ব ও আরবি সাহিত্য অধ্যয়ন করে ১৮১৮ সালে স্বদেশে ফিরে আসেন।',
      },
      {
        heading: 'ফরায়েজি আন্দোলন ও গ্রামীণ কৃষক জাগরণ',
        content:
          'দেশে ফিরে তিনি প্রত্যক্ষ করেন যে চিরস্থায়ী বন্দোবস্তের ফলে পূর্ব বাংলার সাধারণ কৃষক ও তাঁতিরা অত্যাচারী জমিদার এবং ব্রিটিশ নীলকরদের বেআইনি কর ও শোষণের শিকার। ১৮১৮ সালে তিনি “ফরায়েজি আন্দোলন” শুরু করেন, যা একদিকে ধর্মীয় কুসংস্কার দূর করার চেষ্টা করে, অন্যদিকে ফরিদপুর, ঢাকা, বাকেরগঞ্জ, কুমিল্লা ও ময়মনসিংহের লাখ লাখ কৃষককে অন্যায় করের বিরুদ্ধে ঐক্যবদ্ধ করে।',
      },
      {
        heading: 'ঐতিহাসিক উত্তরাধিকার ও শরীয়তপুর জেলা',
        content:
          '১৮৪০ সালে তাঁর ইন্তেকালের পর তাঁর সুযোগ্য পুত্র মহসিন উদ্দিন আহমদ (দুদু মিয়া) এই কৃষক আন্দোলনকে আরও সংগঠিত রূপ দেন। বাংলার গ্রামীণ গণজাগরণে তাঁর অমর অবদানের স্বীকৃতিস্বরূপ বাংলাদেশের “শরীয়তপুর” জেলার নামকরণ করা হয়েছে হাজী শরীয়তুল্লাহর নামানুসারে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Origins in Madaripur & Scholarly Formation',
        content:
          'Born in 1781 in Shamail village, Shibchar (Madaripur), Haji Shariatullah studied in Kolkata and Hooghly before spending nearly two decades studying Islamic jurisprudence and philosophy in Mecca, returning to Bengal in 1818.',
      },
      {
        heading: 'The Faraizi Movement & Peasant Solidarity',
        content:
          'Witnessing rural farmers and weavers crushed by colonial indigo planters and illegal zamindari levies, Shariatullah launched the Faraizi movement in 1818. Combining ethical reform with peasant self-reliance, the movement united rural communities across Faridpur, Dhaka, Barishal, Cumilla, and Mymensingh.',
      },
      {
        heading: 'Legacy & Shariatpur District',
        content:
          'After his passing in 1840, his son Dudu Miyan expanded the agrarian movement. Today Bangladesh’s Shariatpur District bears his name in honor of his enduring grassroots legacy.',
      },
    ],
  },
  'akshaya-kumar-maitreya': {
    eraBn: 'ঊনবিংশ–বিংশ শতক (বাংলার প্রত্নতত্ত্ব ও ইতিহাসচর্চা)',
    eraEn: '19th–20th Century (Bengal Archaeology & Historiography)',
    birthPlaceBn: 'রাজশাহী (বরেন্দ্র গবেষণা জাদুঘরের অন্যতম প্রতিষ্ঠাতা)',
    birthPlaceEn: 'Rajshahi (Co-founder, Varendra Research Museum)',
    accentColor: '#9A3412',
    monogramBn: 'অ',
    legacyBn: '১৯১০ সালে রাজশাহীতে বরেন্দ্র গবেষণা জাদুঘর প্রতিষ্ঠায় অগ্রণী ভূমিকা রেখে প্রাচীন বাংলার প্রত্নতাত্ত্বিক ইতিহাসচর্চার ভিত্তি স্থাপন করেন।',
    legacyEn: 'Pioneering historian who co-founded the Varendra Research Museum (1910) in Rajshahi, Bangladesh’s oldest museum.',
    milestones: [
      { year: '১৮৬১ খ্রি.', titleBn: 'নদীয়ায় জন্ম ও রাজশাহীতে শিক্ষা ও আইনজীবী হিসেবে কর্মজীবন', titleEn: 'Born in 1861; built his scholarly and legal career in Rajshahi' },
      { year: '১৮৯৮ খ্রি.', titleBn: '“সিরাজদ্দৌলা” ও “গৌড়লেখমালা” রচনায় প্রামাণ্য ইতিহাসচর্চা', titleEn: 'Authored Siraj-ud-Daulah and Gaudalekhamala based on primary records' },
      { year: '১৯১০ খ্রি.', titleBn: 'কুমার শরৎকুমার রায়ের সাথে রাজশাহীতে বরেন্দ্র গবেষণা জাদুঘর প্রতিষ্ঠা', titleEn: 'Co-founded the Varendra Research Museum in Rajshahi (1910)' },
    ],
    fullBiographyBn: [
      {
        heading: 'রাজশাহীতে শিক্ষাজীবন ও প্রামাণ্য ইতিহাসচর্চার সূচনা',
        content:
          'বাংলা ভাষায় বিজ্ঞানসম্মত ও তথ্যসূত্রভিত্তিক ইতিহাসচর্চার অন্যতম পথিকৃৎ অক্ষয়কুমার মৈত্রেয় ১৮৬১ সালের ১ মার্চ জন্মগ্রহণ করেন এবং রাজশাহী কলেজিয়েট স্কুল ও রাজশাহী কলেজে অধ্যয়ন করে রাজশাহীতেই আইনজীবী ও গবেষক হিসেবে জীবনের অধিকাংশ সময় অতিবাহিত করেন। ঔপনিবেশিক ঐতিহাসিকদের একপেশে বিবরণের বিপরীতে মূল শিলালিপি, তাম্রশাসন ও সমসাময়িক দলিলের ভিত্তিতে বাংলার প্রকৃত ইতিহাস পুনর্গঠন করাই ছিল তাঁর আজীবনের ব্রত।',
      },
      {
        heading: '“সিরাজদ্দৌলা”, “গৌড়লেখমালা” ও “ঐতিহাসিক চিত্র”',
        content:
          '১৮৯৮ সালে প্রকাশিত তাঁর বিখ্যাত গ্রন্থ “সিরাজদ্দৌলা” নবাব সিরাজদ্দৌলার চরিত্রের ওপর ব্রিটিশ ঔপনিবেশিক অপপ্রচারকে তথ্যপ্রমাণ দিয়ে খণ্ডন করে সারা বাংলায় আলোড়ন তোলে। তিনি বাংলা ভাষায় প্রথম ইতিহাসবিষয়ক ত্রৈমাসিক পত্রিকা “ঐতিহাসিক চিত্র” (১৮৯৯) সম্পাদনা করেন, যার সূচনা লিখে দিয়েছিলেন স্বয়ং রবীন্দ্রনাথ ঠাকুর। পাল আমলের তাম্রশাসন ও শিলালিপি নিয়ে তাঁর “গৌড়লেখমালা” (১৯১২) আজও প্রাচীন বাংলার ইতিহাসের আকরগ্রন্থ।',
      },
      {
        heading: 'বরেন্দ্র গবেষণা জাদুঘর প্রতিষ্ঠা ও পাহাড়পুর খনন',
        content:
          '১৯১০ সালে দীঘাপতিয়ার কুমার শরৎকুমার রায় ও রমাপ্রসাদ চন্দের সঙ্গে মিলে তিনি “বরেন্দ্র অনুসন্ধান সমিতি” এবং রাজশাহীতে “বরেন্দ্র গবেষণা জাদুঘর” প্রতিষ্ঠা করেন—যা বাংলাদেশের প্রাচীনতম জাদুঘর। পাহাড়পুর সোমপুর মহাবিহারের প্রত্নতাত্ত্বিক খননকাজেও তাঁর প্রাথমিক প্রচেষ্টা ছিল অত্যন্ত গুরুত্বপূর্ণ। ১৯৩০ সালের ১০ ফেব্রুয়ারি রাজশাহীতে তাঁর প্রয়াণ ঘটে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Rajshahi Career & Evidence-Based Historiography',
        content:
          'Born in March 1861 and educated in Rajshahi, Akshay Kumar Maitreya dedicated his life to reconstructing Bengal’s history from primary inscriptions, copperplates, and archival manuscripts rather than colonial narratives.',
      },
      {
        heading: 'Landmark Historical Works',
        content:
          'His 1898 biography Siraj-ud-Daulah challenged British colonial accounts with primary documentation, while Gaudalekhamala (1912) decoded Pala-era inscriptions. In 1899 he launched Aitihasik Chitra, Bengal’s first historical quarterly, with an editorial preface by Rabindranath Tagore.',
      },
      {
        heading: 'Co-Founding Varendra Research Museum (1910)',
        content:
          'Together with Kumar Sarat Kumar Ray and Ramaprasad Chanda, Maitreya founded the Varendra Research Society and Varendra Research Museum in Rajshahi in 1910—Bangladesh’s oldest museum—and championed the early archaeological investigation of Paharpur.',
      },
    ],
  },
  'rabindranath-tagore': {
    eraBn: 'আধুনিক সাহিত্য ও বাংলা নবজাগরণ (১৮৬১–১৯৪১)',
    eraEn: 'Bengal Renaissance & Modern Literature (1861–1941)',
    birthPlaceBn: 'জোড়াসাঁকো (পূর্ব বাংলায় কর্মভূমি: শিলাইদহ, শাহজাদপুর ও পতিসর)',
    birthPlaceEn: 'Jorasanko (East Bengal Estates: Shilaidaha, Shahzadpur & Patisar)',
    accentColor: '#9A3412',
    monogramBn: 'র',
    legacyBn: 'এশিয়ার প্রথম নোবেলবিজয়ী সাহিত্যিক এবং বাংলাদেশের জাতীয় সংগীত “আমার সোনার বাংলা”-এর রচয়িতা।',
    legacyEn: 'Asia’s first Nobel Laureate in Literature and composer of Bangladesh’s national anthem.',
    milestones: [
      { year: '১৮৬১ খ্রি.', titleBn: '৭ মে (২৫ বৈশাখ ১২৬৮) কলকাতার জোড়াসাঁকো ঠাকুরবাড়িতে জন্ম', titleEn: 'Born 7 May 1861 in Jorasanko' },
      { year: '১৮৯১–১৯০১ খ্রি.', titleBn: 'কুষ্টিয়ার শিলাইদহ, সিরাজগঞ্জের শাহজাদপুর ও নওগাঁর পতিসরে অবস্থান ও কালজয়ী সাহিত্য সৃষ্টি', titleEn: 'Creative decade along the Padma in Shilaidaha, Shahzadpur & Patisar' },
      { year: '১৯০৫ খ্রি.', titleBn: 'বঙ্গভঙ্গ প্রেক্ষাপটে “আমার সোনার বাংলা” গান রচনা (স্বাধীন বাংলাদেশের জাতীয় সংগীত)', titleEn: 'Composed Amar Shonar Bangla (Bangladesh’s national anthem)' },
      { year: '১৯১৩ খ্রি.', titleBn: '“গীতাঞ্জলি” কাব্যের জন্য এশিয়ার প্রথম নোবেল সাহিত্য পুরস্কার লাভ', titleEn: 'Awarded the 1913 Nobel Prize in Literature' },
    ],
    fullBiographyBn: [
      {
        heading: 'পরিচিতি, জন্ম ও পূর্ব বাংলার পদ্মাপারের জীবন',
        content: 'বিশ্বকবি রবীন্দ্রনাথ ঠাকুর ১৮৬১ সালের ৭ মে জন্মগ্রহণ করেন। জমিদারি তদারকির দায়িত্বে ১৮৯০-এর দশকে তিনি পূর্ব বাংলার শিলাইদহ (কুষ্টিয়া), শাহজাদপুর (সিরাজগঞ্জ) ও পতিসরে (নওগাঁ) দীর্ঘ সময় অতিবাহিত করেন। পদ্মা নদীতে “পদ্মা” বোটে ভেসে বাংলার গ্রামীণ মানুষের জীবন, বাউল গান ও ঋতুবৈচিত্র্য প্রত্যক্ষ করে তিনি বাংলা ছোটগল্পের ভিত্তি স্থাপন করেন এবং সোনার তরী, চিত্রা ও ছিন্নপত্র রচনা করেন।',
      },
      {
        heading: 'গ্রামীণ উন্নয়ন, পতিসর কৃষি ব্যাংক ও জাতীয় সংগীত',
        content: 'নওগাঁর পতিসরে তিনি দরিদ্র কৃষকদের মহাজনী ঋণ থেকে মুক্ত করতে “পতিসর কৃষি ব্যাংক” প্রতিষ্ঠা করেন—এমনকি ১৯১৩ সালে প্রাপ্ত নোবেল পুরস্কারের অর্থের একটি বড় অংশ সেই ব্যাংকে বিনিয়োগ করেন। ১৯০৫ সালে রচিত তাঁর “আমার সোনার বাংলা” গানটি ১৯৭১-এর মুক্তিযুদ্ধে বাঙালির প্রেরণা হয়ে ওঠে এবং স্বাধীন বাংলাদেশের জাতীয় সংগীত হিসেবে গৃহীত হয়।',
      },
      {
        heading: 'বিশ্বসাহিত্যে অবদান ও উত্তরাধিকার',
        content: 'দুই হাজারেরও বেশি গান (রবীন্দ্রসংগীত), অর্ধশতাধিক কাব্যগ্রন্থ, উপন্যাস, নাটক, প্রবন্ধ ও দুই হাজারের বেশি চিত্রকর্ম রেখে ১৯৪১ সালের ৭ আগস্ট (২২ শ্রাবণ) তাঁর মহাপ্রয়াণ ঘটে। বাংলাদেশে শিলাইদহ, শাহজাদপুর ও পতিসরে তাঁর স্মৃতিবিজড়িত কুঠিবাড়ি ও কাছারিবাড়ি আজও জাতীয় ঐতিহ্য হিসেবে সংরক্ষিত।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'East Bengal Riverine Decade (Shilaidaha, Shahzadpur & Patisar)',
        content: 'Born in 1861, Rabindranath Tagore spent his most formative creative decade managing family estates in Shilaidaha (Kushtia), Shahzadpur (Sirajganj), and Patisar (Naogaon). Cruising the Padma river introduced him to rural Bengal and Baul mysticism, inspiring Sonar Tari, Chhinnapatra, and modern Bengali short stories.',
      },
      {
        heading: 'Rural Cooperatives, Nobel Prize & National Anthem',
        content: 'Tagore founded a pioneering rural agricultural cooperative bank at Patisar and invested part of his 1913 Nobel Prize funds into farmer welfare. His 1905 song Amar Shonar Bangla became the national anthem of independent Bangladesh.',
      },
    ],
  },
  'polli-kobi-jasimuddin': {
    eraBn: 'বিংশ শতকের বাংলা সাহিত্য ও লোকঐতিহ্য',
    eraEn: '20th-Century Bengali Pastoral Literature',
    birthPlaceBn: 'তাম্বুলখানা গ্রাম, ফরিদপুর জেলা',
    birthPlaceEn: 'Tambulkhana, Faridpur District',
    accentColor: '#14532D',
    monogramBn: 'জ',
    legacyBn: 'বাংলার আবহমান পল্লীজীবন ও লোকসংস্কৃতিকে “নকশী কাঁথার মাঠ”-এর মাধ্যমে বিশ্বসাহিত্যে অমর করেছেন।',
    legacyEn: 'Immortalized rural Bengal’s pastoral life and folk ballads in world literature through Nakshi Kanthar Math.',
    milestones: [
      { year: '১৯০৩ খ্রি.', titleBn: 'ফরিদপুরের তাম্বুলখানা গ্রামে জন্ম', titleEn: 'Born in Tambulkhana, Faridpur' },
      { year: '১৯২৯ খ্রি.', titleBn: 'কালজয়ী কাহিনীকাব্য “নকশী কাঁথার মাঠ” প্রকাশিত', titleEn: 'Published Nakshi Kanthar Math (The Field of the Embroidered Quilt)' },
      { year: '১৯৩৮–১৯৪৪ খ্রি.', titleBn: 'ঢাকা বিশ্ববিদ্যালয়ের বাংলা বিভাগে অধ্যাপনা', titleEn: 'Taught Bengali literature at the University of Dhaka' },
      { year: '১৯৭৬ খ্রি.', titleBn: 'একুশে পদক লাভ ও ঢাকায় প্রয়াণ (ফরিদপুরের অম্বিকাপুরে সমাহিত)', titleEn: 'Awarded Ekushey Padak; buried at Ambikapur, Faridpur' },
    ],
    fullBiographyBn: [
      {
        heading: 'শৈশব, ফরিদপুরের পল্লী ও শিক্ষা',
        content: '১৯০৩ সালের ১ জানুয়ারি ফরিদপুরের তাম্বুলখানা গ্রামে জন্মগ্রহণ করেন জসীমউদ্দীন। ফরিদপুর জিলা স্কুল ও রাজেন্দ্র কলেজ থেকে পড়াশোনা করে কলকাতা বিশ্ববিদ্যালয় থেকে বাংলা সাহিত্যে এমএ ডিগ্রি অর্জন করেন। ড. দীনেশচন্দ্র সেনের তত্ত্বাবধানে তিনি পূর্ব বাংলার প্রত্যন্ত গ্রাম ঘুরে লোকগীতিকা ও পালাগান সংগ্রহ করেন।',
      },
      {
        heading: 'সাহিত্যকর্ম ও আন্তর্জাতিক স্বীকৃতি',
        content: 'ছাত্রাবস্থাতেই রচিত তাঁর “কবর” কবিতা পাঠ্যসূচিতে অন্তর্ভুক্ত হয়। ১৯২৯ সালে প্রকাশিত “নকশী কাঁথার মাঠ” ও ১৯৩৩ সালে প্রকাশিত “সোজন বাদিয়ার ঘাট” ইংরেজি, ফরাসি ও রুশসহ বহু ভাষায় অনূদিত হয়ে বিশ্বসাহিত্যে বাংলার লোকজীবনকে পরিচিত করে তোলে। ফরিদপুরের অম্বিকাপুরে তাঁর বাড়ি ও সংগ্রহশালা আজও সাহিত্যপ্রেমীদের তীর্থস্থান।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Faridpur Roots & Folk Scholarship',
        content: 'Born in Faridpur in 1903, Jasimuddin collected rural ballads across East Bengal under Dr. Dinesh Chandra Sen and later taught at the University of Dhaka.',
      },
      {
        heading: 'Literary Masterpieces',
        content: 'His narrative poems Nakshi Kanthar Math and Sojan Badiyar Ghat were translated into numerous international languages, earning him the Ekushey Padak (1976).',
      },
    ],
  },
  'jibanananda-das': {
    eraBn: 'আধুনিক বাংলা কবিতা (১৮৯৯–১৯৫৪)',
    eraEn: 'Modernist Bengali Poetry (1899–1954)',
    birthPlaceBn: 'বরিশাল সদর, বরিশাল জেলা',
    birthPlaceEn: 'Barishal Sadar, Barishal District',
    accentColor: '#1E3A8A',
    monogramBn: 'জী',
    legacyBn: '“রূপসী বাংলা” ও “বনলতা সেন”-এর মাধ্যমে বাংলার প্রকৃতি ও আধুনিক মানবমনকে অনন্য কাব্যভাষা দিয়েছেন।',
    legacyEn: 'Defined modern Bengali poetic sensibility with Banalata Sen and Rupasi Bangla.',
    milestones: [
      { year: '১৮৯৯ খ্রি.', titleBn: '১৭ ফেব্রুয়ারি বরিশালে জন্ম; মাতা কবি কুসুমকুমারী দাশ', titleEn: 'Born in Barishal to poet Kusumkumari Das' },
      { year: '১৯৩৫–১৯৪৭ খ্রি.', titleBn: 'বরিশালের ঐতিহাসিক ব্রজমোহন (বিএম) কলেজে ইংরেজি অধ্যাপনা', titleEn: 'Taught English at historic Brojomohun (BM) College, Barishal' },
      { year: '১৯৪২ খ্রি.', titleBn: 'অমর কাব্যগ্রন্থ “বনলতা সেন” প্রকাশ', titleEn: 'Published iconic collection Banalata Sen' },
      { year: '১৯৫৭ খ্রি.', titleBn: 'মরণোত্তর প্রকাশিত “রূপসী বাংলা” বাংলার প্রকৃতির চিরন্তন স্তোত্রে পরিণত', titleEn: 'Posthumous Rupasi Bangla became Bangladesh’s beloved pastoral anthem' },
    ],
    fullBiographyBn: [
      {
        heading: 'বরিশালের ধানসিঁড়ি ও সাহিত্যিক পরিবার',
        content: '১৮৯৯ সালের ১৭ ফেব্রুয়ারি বরিশালে সত্যানন্দ দাশ ও খ্যাতিমান কবি কুসুমকুমারী দাশের ঘরে জন্মগ্রহণ করেন জীবনানন্দ দাশ। বরিশাল ব্রজমোহন স্কুল ও কলেজে পড়াশোনা এবং পরে দীর্ঘ এক যুগ এই কলেজেই অধ্যাপনা করেন। বরিশালের নদী, হেমন্তের কুয়াশা, শালিখ ও ধানসিঁড়ি তাঁর কাব্যের চিরন্তন অনুষঙ্গ।',
      },
      {
        heading: 'মুক্তিযুদ্ধে ও আধুনিক বাংলা কবিতায় প্রভাব',
        content: 'রবীন্দ্রোত্তর বাংলা কবিতায় সম্পূর্ণ স্বতন্ত্র চিত্রকল্প ও ইতিহাসচেতনা সৃষ্টি করেন তিনি। ১৯৭১ সালে মুক্তিযুদ্ধকালে স্বাধীন বাংলা বেতার কেন্দ্র থেকে তাঁর “রূপসী বাংলা”-র কবিতাগুলো মুক্তিযোদ্ধাদের গভীর দেশপ্রেমে উদ্দীপ্ত করেছিল।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Barishal Landscape & Literary Heritage',
        content: 'Born in Barishal in 1899, Jibanananda Das taught at historic BM College and transformed Bengal’s rivers, autumn mist, and historical memory into deeply modernist verse.',
      },
    ],
  },
  'shamsur-rahman': {
    eraBn: 'বাংলাদেশের আধুনিক সাহিত্য ও মুক্তিযুদ্ধ (১৯২৯–২০০৬)',
    eraEn: 'Contemporary Bangladeshi Poetry (1929–2006)',
    birthPlaceBn: 'মাহুতটুলী, পুরান ঢাকা (পৈতৃক নিবাস: পাড়াতলী, রায়পুরা, নরসিংদী)',
    birthPlaceEn: 'Old Dhaka (Ancestral village: Paratali, Narsingdi)',
    accentColor: '#7C2D12',
    monogramBn: 'শ',
    legacyBn: 'বাংলাদেশের ভাষা আন্দোলন, গণঅভ্যুত্থান ও মুক্তিযুদ্ধের কালজয়ী নাগরিক কবি।',
    legacyEn: 'Chronicled Bangladesh’s Language Movement, 1969 Uprising, and 1971 Liberation War in timeless verse.',
    milestones: [
      { year: '১৯২৯ খ্রি.', titleBn: '২৩ অক্টোবর পুরান ঢাকার মাহুতটুলীতে জন্ম', titleEn: 'Born in Mahuttuli, Old Dhaka' },
      { year: '১৯৬৯–১৯৭১ খ্রি.', titleBn: '“আসাদের শার্ট”, “স্বাধীনতা তুমি” ও “তোমাকে পাওয়ার জন্যে, হে স্বাধীনতা” রচনা', titleEn: 'Composed landmark liberation poems Asader Shirt & Swadhinata Tumi' },
      { year: '১৯৭৭–১৯৮৭ খ্রি.', titleBn: 'দৈনিক বাংলা ও সাপ্তাহিক বিচিত্রার সম্পাদক হিসেবে দায়িত্ব পালন', titleEn: 'Served as Editor of Dainik Bangla & Weekly Bichitra' },
      { year: '১৯৯১ খ্রি.', titleBn: 'স্বাধীনতা পুরস্কার ও বাংলা একাডেমি পুরস্কারে সম্মানিত', titleEn: 'Honored with Independence Day Award (Swadhinata Padak)' },
    ],
    fullBiographyBn: [
      {
        heading: 'ঢাকার জীবন, শিক্ষা ও সাংবাদিকতা',
        content: '১৯২৯ সালে পুরান ঢাকায় জন্মগ্রহণকারী শামসুর রাহমান পোগোজ স্কুল, ঢাকা কলেজ ও ঢাকা বিশ্ববিদ্যালয়ে ইংরেজি সাহিত্যে অধ্যয়ন করেন। কর্মজীবনে তিনি মর্নিং নিউজ ও দৈনিক বাংলার সম্পাদক হিসেবে বাংলাদেশের সাংবাদিকতা ও সাহিত্যজগতে নেতৃত্ব দেন।',
      },
      {
        heading: 'মুক্তিযুদ্ধের কাব্য ও জাতীয় ঐতিহ্য',
        content: '১৯৭১ সালের অবরুদ্ধ সময়ে নরসিংদীর পাড়াতলী গ্রামে বসে তিনি রচনা করেন “স্বাধীনতা তুমি” ও “তোমাকে পাওয়ার জন্যে, হে স্বাধীনতা”—যা বাংলাদেশের স্বাধীনতার সর্বশ্রেষ্ঠ কাব্যদলিল হিসেবে চিরভাস্বর।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Poetic Voice of Modern Bangladesh',
        content: 'Educated at Pogose School and the University of Dhaka, Shamsur Rahman authored over 60 volumes of poetry capturing Dhaka’s urban pulse and Bangladesh’s struggle for liberty.',
      },
    ],
  },
  'bangabandhu-sheikh-mujibur-rahman': {
    eraBn: 'ভাষা আন্দোলন, স্বাধিকার ও মুক্তিযুদ্ধ (১৯২০–১৯৭৫)',
    eraEn: 'Independence Movement & Founding of Bangladesh (1920–1975)',
    birthPlaceBn: 'টুঙ্গিপাড়া গ্রাম, গোপালগঞ্জ জেলা',
    birthPlaceEn: 'Tungipara, Gopalganj District',
    accentColor: '#14532D',
    monogramBn: 'ব',
    legacyBn: 'বাঙালি জাতির স্বাধিকার আন্দোলন ও স্বাধীন বাংলাদেশ রাষ্ট্রের অভ্যুদয়ের অবিসংবাদিত নেতা।',
    legacyEn: 'Led the Bengali self-determination movement culminating in the independence of Bangladesh in 1971.',
    milestones: [
      { year: '১৯২০ খ্রি.', titleBn: '১৭ মার্চ গোপালগঞ্জের টুঙ্গিপাড়ায় জন্ম', titleEn: 'Born 17 March 1920 in Tungipara, Gopalganj' },
      { year: '১৯৪৮–১৯৫২ খ্রি.', titleBn: 'রাষ্ট্রভাষা বাংলা আন্দোলনে নেতৃত্ব ও কারাবরণ', titleEn: 'Active leadership and imprisonment during the Language Movement' },
      { year: '১৯৬৬ খ্রি.', titleBn: 'বাঙালির মুক্তির সনদ ঐতিহাসিক ছয় দফা ঘোষণা', titleEn: 'Proclaimed the historic Six-Point Charter (1966)' },
      { year: '৭ মার্চ ১৯৭১', titleBn: 'রেসকোর্স ময়দানে ঐতিহাসিক ভাষণ (ইউনেস্কো বিশ্ব প্রামাণ্য ঐতিহ্য)', titleEn: 'Delivered the 7 March speech (UNESCO Memory of the World)' },
      { year: '১৯৭২–১৯৭৫ খ্রি.', titleBn: 'স্বাধীন বাংলাদেশের সংবিধান প্রণয়ন ও জাতিসংঘে প্রথম বাংলায় ভাষণ (১৯৭৪)', titleEn: 'Enacted the 1972 Constitution and addressed the UN General Assembly in Bangla (1974)' },
    ],
    fullBiographyBn: [
      {
        heading: 'টুঙ্গিপাড়ায় জন্ম, শৈশব ও ছাত্র রাজনীতি',
        content: '১৯২০ সালের ১৭ মার্চ গোপালগঞ্জের টুঙ্গিপাড়ায় শেখ লুৎফর রহমান ও সায়েরা খাতুনের ঘরে জন্মগ্রহণ করেন শেখ মুজিবুর রহমান। কলকাতার ইসলামিয়া কলেজ ও পরে ঢাকা বিশ্ববিদ্যালয়ের আইন বিভাগে অধ্যয়নকালে তিনি পূর্ব বাংলার গণতান্ত্রিক ও ভাষা অধিকার আন্দোলনে অগ্রণী ভূমিকা পালন করেন।',
      },
      {
        heading: 'ছয় দফা, উনসত্তরের গণঅভ্যুত্থান ও ১৯৭১-এর মুক্তিযুদ্ধ',
        content: '১৯৬৬ সালে ঘোষিত তাঁর ছয় দফা কর্মসূচি পূর্ব বাংলার স্বাধিকার আন্দোলনের মূলভিত্তি হয়ে ওঠে। ১৯৬৯ সালের গণঅভ্যুত্থানে আগরতলা মামলা থেকে মুক্ত হয়ে তিনি “বঙ্গবন্ধু” উপাধি লাভ করেন। ১৯৭০-এর নির্বাচনে নিরঙ্কুশ বিজয়ের পর ১৯৭১ সালের ৭ মার্চ ঐতিহাসিক রেসকোর্স ময়দানে স্বাধীনতার ডাক দেন।',
      },
      {
        heading: 'স্বাধীন রাষ্ট্র গঠন ও প্রামাণ্য রচনা',
        content: '১৯৭২ সালের ১০ জানুয়ারি স্বদেশ প্রত্যাবর্তনের পর যুদ্ধবিধ্বস্ত দেশ পুনর্গঠন, মাত্র এক বছরের মধ্যে গণতান্ত্রিক সংবিধান প্রণয়ন এবং ১৯৭৪ সালের ২৫ সেপ্টেম্বর জাতিসংঘ সাধারণ পরিষদে প্রথম বাংলা ভাষায় ভাষণ প্রদান করেন। তাঁর রচিত “অসমাপ্ত আত্মজীবনী” ও “কারাগারের রোজনামচা” বাংলাদেশের রাজনৈতিক ইতিহাসের অমূল্য প্রাথমিক দলিল।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'From Tungipara to National Leadership',
        content: 'Born in Tungipara, Gopalganj in 1920, Sheikh Mujibur Rahman emerged through student activism in Kolkata and Dhaka to lead the Language Movement, the 1966 Six-Point Charter, and the landslide 1970 election.',
      },
      {
        heading: '7 March Speech & Founding of Bangladesh',
        content: 'His 7 March 1971 address—recognized by UNESCO as World Documentary Heritage—mobilized the nation for liberation. He oversaw Bangladesh’s 1972 Constitution and delivered the first UN General Assembly speech in Bangla in 1974.',
      },
    ],
  },
  'tajuddin-ahmad': {
    eraBn: 'মুক্তিযুদ্ধ ও রাষ্ট্রগঠন (১৯২৫–১৯৭৫)',
    eraEn: '1971 Liberation War & State Building (1925–1975)',
    birthPlaceBn: 'দরদরিয়া গ্রাম, কাপাসিয়া, গাজীপুর জেলা',
    birthPlaceEn: 'Dardaria, Kapasia, Gazipur District',
    accentColor: '#14532D',
    monogramBn: 'তা',
    legacyBn: '১৯৭১ সালে মুক্তিযুদ্ধকালীন মুজিবনগর সরকারের প্রথম প্রধানমন্ত্রী ও মুক্তিযুদ্ধের প্রধান সংগঠক।',
    legacyEn: 'First Prime Minister of Bangladesh who architecturally organized the 1971 wartime government and victory.',
    milestones: [
      { year: '১৯২৫ খ্রি.', titleBn: '২৩ জুলাই গাজীপুরের কাপাসিয়ার দরদরিয়ায় জন্ম', titleEn: 'Born 23 July 1925 in Kapasia, Gazipur' },
      { year: '১৯৪৮–১৯৫২ খ্রি.', titleBn: 'রাষ্ট্রভাষা সংগ্রাম পরিষদ ও পূর্ব বাংলা গণতান্ত্রিক আন্দোলনে সক্রিয়', titleEn: 'Key organizer in the 1948–1952 Language Movement' },
      { year: '১০–১৭ এপ্রিল ১৯৭১', titleBn: 'মুজিবনগর অস্থায়ী সরকার গঠন ও বাংলাদেশের প্রথম প্রধানমন্ত্রী হিসেবে শপথ', titleEn: 'Formed the Provisional Government and took oath as First Prime Minister at Mujibnagar' },
      { year: '১৯৭২–১৯৭৪ খ্রি.', titleBn: 'অর্থ ও পরিকল্পনামন্ত্রী হিসেবে স্বাধীন বাংলাদেশের প্রথম বাজেট উপস্থাপন', titleEn: 'Presented independent Bangladesh’s first national budget as Finance Minister' },
    ],
    fullBiographyBn: [
      {
        heading: 'প্রারম্ভিক জীবন, শিক্ষা ও নিয়মিত ডায়েরি চর্চা',
        content: '১৯২৫ সালের ২৩ জুলাই গাজীপুরের কাপাসিয়ার দরদরিয়া গ্রামে জন্মগ্রহণ করেন তাজউদ্দীন আহমদ। ঢাকা বিশ্ববিদ্যালয় থেকে অর্থনীতিতে স্নাতক ও আইন ডিগ্রি অর্জন করেন। ১৯৪৬ থেকে ১৯৫৬ সাল পর্যন্ত লেখা তাঁর বিস্তারিত দিনলিপি (ডায়েরি) পূর্ব বাংলার ভাষা আন্দোলন ও রাজনীতির অমূল্য প্রামাণ্য দলিল।',
      },
      {
        heading: '১৯৭১-এর মুক্তিযুদ্ধ পরিচালনা ও প্রথম প্রধানমন্ত্রীত্ব',
        content: '২৫ মার্চ ১৯৭১-এর কালরাত্রির পর অসীম দূরদর্শিতা ও দৃঢ়তায় তিনি প্রবাসী মুজিবনগর সরকার গঠন করেন, ১১ সেক্টরে মুক্তিবাহিনীর সামরিক সমন্বয়, ১ কোটি শরণার্থীর ত্রাণ ব্যবস্থাপনা এবং ভারতসহ আন্তর্জাতিক কূটনৈতিক সমর্থন আদায় করে নয় মাসে বাংলাদেশের বিজয় নিশ্চিত করেন।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Architect of the 1971 Wartime Government',
        content: 'Born in Kapasia, Gazipur in 1925, Tajuddin Ahmad served as Bangladesh’s first Prime Minister during 1971, coordinating the Mukti Bahini, refugee relief, and international diplomacy from Mujibnagar.',
      },
    ],
  },
  'maulana-abdul-hamid-khan-bhashani': {
    eraBn: 'কৃষক আন্দোলন, স্বাধিকার ও মুক্তিযুদ্ধ (১৮৮০–১৯৭৬)',
    eraEn: 'Peasant Rights & Anti-Colonial Leadership (1880–1976)',
    birthPlaceBn: 'ধানগড়া গ্রাম, সিরাজগঞ্জ (কর্মভূমি: সন্তোষ, টাঙ্গাইল)',
    birthPlaceEn: 'Dhangara, Sirajganj (Base: Santosh, Tangail)',
    accentColor: '#7C2D12',
    monogramBn: 'ভা',
    legacyBn: 'উপমহাদেশের মেহনতি কৃষক-শ্রমিকের অধিকার ও “মজলুম জননেতা” হিসেবে চিরস্মরণীয়।',
    legacyEn: 'Lifelong champion of peasants, anti-colonial resistance, and ecological water rights.',
    milestones: [
      { year: '১৮৮০ খ্রি.', titleBn: 'সিরাজগঞ্জের ধানগড়ায় জন্মগ্রহণ', titleEn: 'Born in Dhangara, Sirajganj' },
      { year: '১৯৪৯ খ্রি.', titleBn: 'পূর্ব পাকিস্তান আওয়ামী মুসলিম লীগের প্রতিষ্ঠাতা সভাপতি', titleEn: 'Founding President of the Awami Muslim League (1949)' },
      { year: '১৯৫৭ খ্রি.', titleBn: 'টাঙ্গাইলের কাগমারীতে ঐতিহাসিক সাংস্কৃতিক সম্মেলন ও “আসসালামু আলাইকুম” ঘোষণা', titleEn: 'Convened the historic 1957 Kagmari Conference in Tangail' },
      { year: '১৯৭১ ও ১৯৭৬', titleBn: 'মুক্তিযুদ্ধের সর্বদলীয় উপদেষ্টা পরিষদের সভাপতি এবং ১৯৭৬ সালে ফারাক্কা লংমার্চ', titleEn: 'Chaired the 1971 Liberation Advisory Council and led the 1976 Farakka Long March' },
    ],
    fullBiographyBn: [
      {
        heading: 'সিরাজগঞ্জ থেকে আসাম ও টাঙ্গাইলের সন্তোষ',
        content: '১৮৮০ সালে সিরাজগঞ্জে জন্মগ্রহণকারী আবদুল হামিদ খান আসামের ভাসানচরে দরিদ্র বাঙালি কৃষকদের লাইনপ্রথা-বিরোধী আন্দোলনে নেতৃত্ব দিয়ে “ভাসানী” উপাধি লাভ করেন। সারাজীবন তিনি টাঙ্গাইলের সন্তোষ থেকে দরিদ্র কৃষক-শ্রমিক ও সাধারণ মানুষের অধিকার প্রতিষ্ঠায় সংগ্রাম করেন।',
      },
      {
        heading: 'কাগমারী সম্মেলন, মুক্তিযুদ্ধ ও ফারাক্কা লংমার্চ',
        content: '১৯৫৭ সালের ঐতিহাসিক কাগমারী সম্মেলনে তিনিই প্রথম পূর্ব বাংলার প্রতি পশ্চিম পাকিস্তানের বৈষম্যের বিরুদ্ধে স্পষ্ট রাজনৈতিক সতর্কবার্তা উচ্চারণ করেন। ১৯৭১-এর মুক্তিযুদ্ধে উপদেষ্টা পরিষদের সভাপতি এবং ১৯৭৬ সালের ১৬ মে পদ্মার পানির ন্যায্য হিস্যার দাবিতে ঐতিহাসিক ফারাক্কা লংমার্চে নেতৃত্ব দিয়ে তিনি জাতীয় ইতিহাসে অমর হয়ে আছেন।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Voice of Bengal’s Peasants',
        content: 'Known affectionately as Majlum Jananeta, Maulana Bhashani championed peasant land rights across Assam and Bengal, organized the 1957 Kagmari Conference, chaired the 1971 Advisory Council, and led the 1976 Farakka Long March.',
      },
    ],
  },
  'general-mag-osmani': {
    eraBn: '১৯৭১ মহান মুক্তিযুদ্ধ (১৯১৮–১৯৮৪)',
    eraEn: '1971 Liberation War (1918–1984)',
    birthPlaceBn: 'সুনামগঞ্জ (পৈতৃক নিবাস: দয়ামীর, ওসমানীনগর, সিলেট)',
    birthPlaceEn: 'Sunamganj (Ancestral home: Dayamir, Sylhet)',
    accentColor: '#14532D',
    monogramBn: 'ও',
    legacyBn: '১৯৭১ সালের মহান মুক্তিযুদ্ধে মুক্তিবাহিনী ও সশস্ত্র বাহিনীর প্রধান সেনাপতি (বঙ্গবীর)।',
    legacyEn: 'Commander-in-Chief of the Bangladesh Forces (Mukti Bahini) during the 1971 Liberation War.',
    milestones: [
      { year: '১৯১৮ খ্রি.', titleBn: '১ সেপ্টেম্বর সুনামগঞ্জে জন্ম', titleEn: 'Born 1 September 1918 in Sunamganj' },
      { year: '১৯৪৮–১৯৫৬ খ্রি.', titleBn: 'ইস্ট বেঙ্গল রেজিমেন্ট গঠনে ঐতিহাসিক ভূমিকা (“পাপা টাইগার”)', titleEn: 'Instrumental in raising the East Bengal Regiment' },
      { year: 'এপ্রিল ১৯৭১', titleBn: 'মুক্তিবাহিনীর প্রধান সেনাপতি নিযুক্ত ও ১১টি সামরিক সেক্টর গঠন', titleEn: 'Appointed Commander-in-Chief of Mukti Bahini and established 11 operational sectors' },
      { year: '১৯৮৪ খ্রি.', titleBn: 'সিলেটে হযরত শাহজালাল (রহ.) দরগাহ প্রাঙ্গণে সমাহিত', titleEn: 'Interred at Hazrat Shah Jalal Shrine complex, Sylhet' },
    ],
    fullBiographyBn: [
      {
        heading: 'সিলেট-সুনামগঞ্জের শৈশব ও সামরিক জীবন',
        content: '১৯১৮ সালের ১ সেপ্টেম্বর সুনামগঞ্জে জন্মগ্রহণ করেন মুহাম্মদ আতাউল গণি ওসমানী। দ্বিতীয় বিশ্বযুদ্ধে বার্মা ফ্রন্টে সাহসিকতার পরিচয় দেন এবং পরবর্তীকালে ইস্ট বেঙ্গল রেজিমেন্ট প্রতিষ্ঠা ও বাঙালি সৈন্যদের অধিকার রক্ষায় গুরুত্বপূর্ণ অবদান রাখেন।',
      },
      {
        heading: 'মুক্তিবাহিনীর প্রধান সেনাপতি ও ১১ সেক্টর কৌশল',
        content: '১৯৭১ সালের মুক্তিযুদ্ধে মুজিবনগর সরকার তাঁকে মুক্তিবাহিনীর সর্বাধিনায়ক নিযুক্ত করে। তিনি সমগ্র বাংলাদেশকে ১১টি সেক্টর ও তিনটি ব্রিগেড ফোর্সে (জেড, কে ও এস ফোর্স) বিন্যস্ত করে নিয়মিত ও গেরিলা যুদ্ধ পরিচালনায় ঐতিহাসিক সাফল্য অর্জন করেন।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Commander of the 1971 Liberation Forces',
        content: 'Born in Sunamganj in 1918, General M. A. G. Osmani shaped the East Bengal Regiment and led the Mukti Bahini across 11 sectors to Bangladesh’s independence in December 1971.',
      },
    ],
  },
  'jahanara-imam': {
    eraBn: 'মুক্তিযুদ্ধের সাহিত্য ও নাগরিক আন্দোলন (১৯২৯–১৯৯৪)',
    eraEn: 'Liberation War Literature & Civic Movement (1929–1994)',
    birthPlaceBn: 'সুন্দরপুর (কর্মভূমি: এলিফ্যান্ট রোড, ঢাকা)',
    birthPlaceEn: 'Sundarpur (Lifelong residence: Dhaka)',
    accentColor: '#991B1B',
    monogramBn: 'জা',
    legacyBn: '“একাত্তরের দিনগুলি”-র লেখিকা ও বাংলাদেশের “শহীদ জননী”।',
    legacyEn: 'Author of Ekattorer Dinguli and revered as Shaheed Janani (Mother of Martyrs).',
    milestones: [
      { year: '১৯২৯ খ্রি.', titleBn: '৩ মে জন্মগ্রহণ; শিক্ষাজীবন ময়মনসিংহ ও ঢাকায়', titleEn: 'Born 3 May 1929; educated in Mymensingh and Dhaka' },
      { year: '১৯৭১ খ্রি.', titleBn: 'মুক্তিযুদ্ধে জ্যেষ্ঠ পুত্র গেরিলা যোদ্ধা রুমী ও স্বামী শরীফ ইমামকে হারান', titleEn: 'Lost son Shafi Imam Rumi and husband Sharif Imam during 1971' },
      { year: '১৯৮৬ খ্রি.', titleBn: 'অমর মুক্তিযুদ্ধ দিনলিপি “একাত্তরের দিনগুলি” প্রকাশিত', titleEn: 'Published Ekattorer Dinguli (Of Blood and Fire)' },
      { year: '১৯৯২ খ্রি.', titleBn: 'একাত্তরের ঘাতক দালাল নির্মূল কমিটির আহ্বায়ক হিসেবে গণআদালত পরিচালনা', titleEn: 'Led the civic movement for war-crimes accountability' },
    ],
    fullBiographyBn: [
      {
        heading: 'শিক্ষকতা, ১৯৭১-এর আত্মত্যাগ ও একাত্তরের দিনগুলি',
        content: 'শিক্ষাবিদ ও লেখিকা জাহানারা ইমাম ঢাকার সিদ্ধেশ্বরী গার্লস স্কুলের প্রধান শিক্ষিকা ও টিচার্স ট্রেনিং কলেজের অধ্যাপিকা ছিলেন। ১৯৭১ সালে তাঁর পুত্র শাফী ইমাম রুমী ক্র্যাক প্লাটুনের গেরিলা যোদ্ধা হিসেবে শহীদ হন। অবরুদ্ধ ঢাকার প্রতিদিনের মর্মস্পর্শী বাস্তবতা নিয়ে লেখা তাঁর “একাত্তরের দিনগুলি” বাংলাদেশের মুক্তিযুদ্ধ সাহিত্যের অন্যতম শ্রেষ্ঠ প্রামাণ্য গ্রন্থ।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Chronicler of 1971',
        content: 'Educator Jahanara Imam documented occupied Dhaka in her classic diary Ekattorer Dinguli after losing her son Rumi, a Crack Platoon guerrilla fighter, in 1971.',
      },
    ],
  },
  'munier-choudhury': {
    eraBn: 'ভাষা আন্দোলন, নাট্যসাহিত্য ও মুক্তিযুদ্ধ (১৯২৫–১৯৭১)',
    eraEn: 'Language Movement, Drama & Martyred Intellectual (1925–1971)',
    birthPlaceBn: 'মানিকগঞ্জ জেলা',
    birthPlaceEn: 'Manikganj District',
    accentColor: '#991B1B',
    monogramBn: 'মু',
    legacyBn: '“কবর” নাটকের রচয়িতা, বাংলা টাইপরাইটার “মুনীর অপটিমা” উদ্ভাবক ও ১৪ ডিসেম্বরের শহীদ বুদ্ধিজীবী।',
    legacyEn: 'Playwright of Kabar, inventor of the Munier Optima Bangla typewriter keyboard, and martyred intellectual.',
    milestones: [
      { year: '১৯২৫ খ্রি.', titleBn: '২৭ নভেম্বর মানিকগঞ্জে জন্ম', titleEn: 'Born 27 November 1925 in Manikganj' },
      { year: '১৯৫৩ খ্রি.', titleBn: 'ভাষা আন্দোলনের কারাগারে বন্দি অবস্থায় অমর নাটক “কবর” রচনা', titleEn: 'Wrote the iconic Language Movement play Kabar in prison' },
      { year: '১৯৬৫ খ্রি.', titleBn: 'আধুনিক বিজ্ঞানসম্মত বাংলা টাইপরাইটার “মুনীর অপটিমা” কি-বোর্ড উদ্ভাবন', titleEn: 'Designed the scientific Munier Optima Bangla typewriter keyboard' },
      { year: '১৪ ডিসেম্বর ১৯৭১', titleBn: 'বিজয়ের প্রাক্কালে আলবদর বাহিনীর হাতে অপহৃত ও শহীদ', titleEn: 'Martyred on 14 December 1971' },
    ],
    fullBiographyBn: [
      {
        heading: 'মানিকগঞ্জ, ঢাকা বিশ্ববিদ্যালয় ও “কবর” নাটক',
        content: 'মানিকগঞ্জে জন্মগ্রহণকারী মুনীর চৌধুরী ঢাকা বিশ্ববিদ্যালয় ও হার্ভার্ড বিশ্ববিদ্যালয়ে ভাষাতত্ত্বে উচ্চশিক্ষা গ্রহণ করেন। ১৯৫২ সালের ভাষা আন্দোলনে অংশগ্রহণের দায়ে কারাবন্দি অবস্থায় ১৯৫৩ সালে তিনি রচনা করেন “কবর” নাটক, যা কারাগারের ভেতরেই হারিকেনের আলোয় প্রথম মঞ্চস্থ হয়।',
      },
      {
        heading: 'মুনীর অপটিমা কি-বোর্ড ও চিরন্তন আত্মত্যাগ',
        content: 'বাংলা ভাষার আধুনিকায়নে ১৯৬৫ সালে তিনি বিজ্ঞানসম্মত “মুনীর অপটিমা” বাংলা টাইপরাইটার কি-বোর্ড উদ্ভাবন করেন। ১৯৭১ সালের ১৪ ডিসেম্বর বাংলাদেশের বিজয়ের মাত্র দুই দিন আগে তিনি শহীদ হন।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Scholar, Playwright & Language Pioneer',
        content: 'Educated at Dhaka University and Harvard, Munier Choudhury authored Kabar and created the Munier Optima Bengali keyboard before his martyrdom on 14 December 1971.',
      },
    ],
  },
  'meghnad-saha': {
    eraBn: 'আধুনিক জ্যোতিঃপদার্থবিজ্ঞান (১৮৯৩–১৯৫৬)',
    eraEn: 'Modern Astrophysics (1893–1956)',
    birthPlaceBn: 'শেওড়াতলী গ্রাম, কালিয়াকৈর, গাজীপুর জেলা',
    birthPlaceEn: 'Shaoratali, Kaliakair, Gazipur District',
    accentColor: '#1E3A8A',
    monogramBn: 'মে',
    legacyBn: '“সাহা আয়নীকরণ সমীকরণ” আবিষ্কারের মাধ্যমে নক্ষত্রবিজ্ঞানে বিপ্লব ঘটানো বিশ্বখ্যাত বাঙালি বিজ্ঞানী।',
    legacyEn: 'Transformed modern astrophysics through the Saha Ionization Equation (1920).',
    milestones: [
      { year: '১৮৯৩ খ্রি.', titleBn: '৬ অক্টোবর গাজীপুরের কালিয়াকৈরের শেওড়াতলীতে জন্ম', titleEn: 'Born in Shaoratali, Gazipur' },
      { year: '১৯০৫–১৯১১ খ্রি.', titleBn: 'ঢাকা কলেজিয়েট স্কুল ও ঢাকা কলেজে অধ্যয়ন', titleEn: 'Educated at Dhaka Collegiate School and Dhaka College' },
      { year: '১৯২০ খ্রি.', titleBn: 'নক্ষত্রের বর্ণালি বিশ্লেষণে “সাহা আয়নীকরণ সমীকরণ” প্রকাশ', titleEn: 'Published the Saha Ionization Equation' },
      { year: '১৯২৭ খ্রি.', titleBn: 'রয়্যাল সোসাইটির ফেলো (FRS) নির্বাচিত ও একাধিকবার নোবেল মনোনয়ন', titleEn: 'Elected Fellow of the Royal Society (FRS)' },
    ],
    fullBiographyBn: [
      {
        heading: 'গাজীপুরের গ্রাম থেকে বিশ্ববিজ্ঞানের শীর্ষে',
        content: 'গাজীপুরের কালিয়াকৈর উপজেলার শেওড়াতলী গ্রামে দরিদ্র পরিবারে জন্মগ্রহণকারী মেঘনাদ সাহা ঢাকা কলেজিয়েট স্কুল, ঢাকা কলেজ ও প্রেসিডেন্সি কলেজে অসামান্য কৃতিত্বের সাথে পড়াশোনা করেন। ১৯২০ সালে প্রকাশিত তাঁর “সাহা আয়নীকরণ সমীকরণ” আধুনিক জ্যোতিঃপদার্থবিজ্ঞানের ভিত্তিপ্রস্তর হিসেবে বিশ্বজুড়ে সমাদৃত।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'From Gazipur to Global Astrophysics',
        content: 'Born in Gazipur and educated at Dhaka College, Meghnad Saha formulated the 1920 Saha Ionization Equation, earning Fellowship of the Royal Society and multiple Nobel nominations.',
      },
    ],
  },
  'satyendra-nath-bose': {
    eraBn: 'কোয়ান্টাম পদার্থবিজ্ঞান ও ঢাকা বিশ্ববিদ্যালয় (১৮৯৪–১৯৭৪)',
    eraEn: 'Quantum Physics & University of Dhaka (1894–1974)',
    birthPlaceBn: 'কলকাতা (যুগান্তকারী গবেষণাকেন্দ্র: কার্জন হল, ঢাকা বিশ্ববিদ্যালয়)',
    birthPlaceEn: 'Kolkata (Landmark discovery at Curzon Hall, University of Dhaka)',
    accentColor: '#1E3A8A',
    monogramBn: 'স',
    legacyBn: 'ঢাকা বিশ্ববিদ্যালয়ে বসে “বোস-আইনস্টাইন পরিসংখ্যান” ও “বোসন” কণার তত্ত্ব আবিষ্কার করেন।',
    legacyEn: 'Co-founded Bose–Einstein statistics at the University of Dhaka; the boson particle bears his name.',
    milestones: [
      { year: '১৯২১ খ্রি.', titleBn: 'নবপ্রতিষ্ঠিত ঢাকা বিশ্ববিদ্যালয়ের পদার্থবিজ্ঞান বিভাগে যোগদান', titleEn: 'Joined the newly established University of Dhaka (1921)' },
      { year: '১৯২৪ খ্রি.', titleBn: 'ঢাকার কার্জন হলে বসে আলবার্ট আইনস্টাইনকে পাঠানো গবেষণাপত্রে “বোস-আইনস্টাইন পরিসংখ্যান” আবিষ্কার', titleEn: 'Authored the quantum paper in Curzon Hall translated by Albert Einstein' },
      { year: '১৯৪৫ খ্রি.', titleBn: 'দীর্ঘ ২৪ বছর ঢাকা বিশ্ববিদ্যালয়ে অধ্যাপনা ও গবেষণা পরিচালনা', titleEn: 'Completed 24 transformative years of teaching and research in Dhaka' },
    ],
    fullBiographyBn: [
      {
        heading: 'ঢাকা বিশ্ববিদ্যালয়ের কার্জন হল ও বোসন কণার জন্ম',
        content: '১৯২১ সালে ঢাকা বিশ্ববিদ্যালয় প্রতিষ্ঠিত হলে সত্যেন্দ্রনাথ বসু পদার্থবিজ্ঞান বিভাগে রিডার হিসেবে যোগ দেন। ১৯২৪ সালে কার্জন হলে ক্লাস নেওয়ার সময় তিনি প্ল্যাঙ্কের বিকিরণ সূত্রের নতুন কোয়ান্টাম ব্যাখ্যা উদ্ভাবন করে সরাসরি আলবার্ট আইনস্টাইনের কাছে পাঠান। আইনস্টাইন নিজে তা জার্মান ভাষায় অনুবাদ করে প্রকাশ করেন—যার ফলে সৃষ্টি হয় “বোস-আইনস্টাইন পরিসংখ্যান” এবং “বোসন” কণার নামকরণ।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Breakthrough at Curzon Hall, Dhaka',
        content: 'Teaching at the University of Dhaka from 1921 to 1945, Satyendra Nath Bose sent his 1924 light-quantum derivation directly to Albert Einstein, birthing Bose–Einstein statistics and the boson particle.',
      },
    ],
  },
  'dr-muhammad-shahidullah': {
    eraBn: 'ভাষাবিজ্ঞান, বাংলা বর্ষপঞ্জি ও ভাষা আন্দোলন (১৮৮৫–১৯৬৯)',
    eraEn: 'Linguistics & Bangla Calendar Reform (1885–1969)',
    birthPlaceBn: 'পেয়ারা গ্রাম (কর্মভূমি: ঢাকা বিশ্ববিদ্যালয় ও রাজশাহী বিশ্ববিদ্যালয়)',
    birthPlaceEn: 'Peyara (Academic career at Dhaka & Rajshahi Universities)',
    accentColor: '#14532D',
    monogramBn: 'শ',
    legacyBn: '১৮টি ভাষায় পণ্ডিত জ্ঞানতাপস, বাংলাদেশের আঞ্চলিক ভাষার অভিধানের সম্পাদক ও আধুনিক বাংলা বর্ষপঞ্জির স্থপতি।',
    legacyEn: 'Polyglot scholar who championed Bangla as state language, edited the Regional Dialect Dictionary, and reformed the Bangla calendar.',
    milestones: [
      { year: '১৯২১ খ্রি.', titleBn: 'ঢাকা বিশ্ববিদ্যালয়ের সংস্কৃত ও বাংলা বিভাগে যোগদান', titleEn: 'Joined the University of Dhaka at its founding in 1921' },
      { year: '১৯২৮ খ্রি.', titleBn: 'প্যারিসের সোরবোন বিশ্ববিদ্যালয় থেকে চর্যাপদ বিষয়ে ডক্টরেট অর্জন', titleEn: 'Earned doctorate on Charyapada from the Sorbonne, Paris' },
      { year: '১৯৪৮ খ্রি.', titleBn: 'রাষ্ট্রভাষা হিসেবে বাংলার পক্ষে ঐতিহাসিক সভাপতির ভাষণ (“আমরা বাঙালি”)', titleEn: 'Delivered landmark 1948 address defending Bangla as state language' },
      { year: '১৯৬৩–১৯৬৫ খ্রি.', titleBn: 'বাংলা একাডেমির বাংলা বর্ষপঞ্জি সংস্কার ও আঞ্চলিক ভাষার অভিধান সম্পাদনা', titleEn: 'Led Bangla Calendar reform and edited Bangladesh’s Regional Dialect Dictionary' },
    ],
    fullBiographyBn: [
      {
        heading: 'বহুভাষাবিদ পণ্ডিত ও রাষ্ট্রভাষার দার্শনিক ভিত্তি',
        content: 'ড. মুহম্মদ শহীদুল্লাহ বাংলা, সংস্কৃত, পালি, প্রাকৃত, আরবি, ফারসি, উর্দু, ফরাসি ও জার্মানসহ ১৮টিরও বেশি ভাষায় দক্ষ ছিলেন। ১৯৪৭–৪৮ সালে তিনিই প্রথম প্রামাণ্য যুক্তিতে বাংলাকে পাকিস্তানের রাষ্ট্রভাষা করার দাবি তোলেন। বাংলা একাডেমি থেকে তাঁর সম্পাদিত “বাংলাদেশের আঞ্চলিক ভাষার অভিধান” ও ১৯৬৩ সালের বর্ষপঞ্জি সংস্কার আজও জাতীয়ভাবে ব্যবহৃত হচ্ছে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Polyglot Linguist & Architect of Bangla Calendar',
        content: 'Sorbonne-educated linguist Dr. Muhammad Shahidullah proved the ancient lineage of Bangla, championed the Language Movement, edited the Regional Dialect Dictionary, and chaired the modern Bangla calendar reform.',
      },
    ],
  },
  'dr-qudrat-i-khuda': {
    eraBn: 'রসায়ন, বিজ্ঞান গবেষণা ও জাতীয় শিক্ষা নীতি (১৯০০–১৯৭৭)',
    eraEn: 'Chemistry, BCSIR & National Education Policy (1900–1977)',
    birthPlaceBn: 'মারগ্রাম (কর্মভূমি: ঢাকা ও বিসিএসআইআর)',
    birthPlaceEn: 'Margram (Scientific career in Dhaka)',
    accentColor: '#14532D',
    monogramBn: 'কু',
    legacyBn: 'বাংলাদেশ বিজ্ঞান ও শিল্প গবেষণা পরিষদ (BCSIR)-এর প্রতিষ্ঠাতা ও প্রথম জাতীয় শিক্ষা কমিশনের সভাপতি।',
    legacyEn: 'Founder of BCSIR and Chair of independent Bangladesh’s first National Education Commission.',
    milestones: [
      { year: '১৯২৯ খ্রি.', titleBn: 'লন্ডন বিশ্ববিদ্যালয় থেকে জৈব রসায়নে ডি.এসসি. ডিগ্রি অর্জন', titleEn: 'Earned D.Sc. in Organic Chemistry from University of London' },
      { year: '১৯৫৫ খ্রি.', titleBn: 'ঢাকায় পূর্বাঞ্চলীয় গবেষণাগার (বর্তমান বিসিএসআইআর / সায়েন্স ল্যাব) প্রতিষ্ঠা', titleEn: 'Founded the Science Laboratory (now BCSIR) in Dhaka' },
      { year: '১৯৭২–১৯৭৪ খ্রি.', titleBn: 'স্বাধীন বাংলাদেশের প্রথম জাতীয় শিক্ষা কমিশনের (কুদরাত-ই-খুদা কমিশন) সভাপতিত্ব', titleEn: 'Chaired Bangladesh’s landmark 1974 National Education Commission' },
    ],
    fullBiographyBn: [
      {
        heading: 'বিজ্ঞান গবেষণা, ১৮টি পেটেন্ট ও কুদরাত-ই-খুদা শিক্ষা কমিশন',
        content: 'ঢাকায় সায়েন্স ল্যাবরেটরি (বিসিএসআইআর) প্রতিষ্ঠা করে ড. কুদরাত-ই-খুদা পাটকাঠি থেকে পার্টেক্স, স্থানীয় ভেষজ ওষুধ ও খাদ্য প্রক্রিয়াকরণে ১৮টি বৈজ্ঞানিক পেটেন্ট অর্জন করেন। স্বাধীনতার পর ১৯৭২ সালে তাঁর নেতৃত্বে প্রণীত “কুদরাত-ই-খুদা শিক্ষা কমিশন রিপোর্ট” বাংলাদেশের আধুনিক, বিজ্ঞানমনস্ক ও মাতৃভাষাভিত্তিক শিক্ষাব্যবস্থার ভিত্তি রচনা করে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Pioneer of Scientific Research & Education',
        content: 'Founder of BCSIR in Dhaka with 18 industrial patents, Dr. Qudrat-i-Khuda authored Bangladesh’s foundational 1974 National Education Commission Report.',
      },
    ],
  },
  'nawab-abdul-latif': {
    eraBn: 'উনিশ শতকের বাংলা নবজাগরণ ও শিক্ষা সংস্কার (১৮২৮–১৮৯৩)',
    eraEn: '19th-Century Education & Social Reform (1828–1893)',
    birthPlaceBn: 'রাজাপুর গ্রাম, ফরিদপুর জেলা',
    birthPlaceEn: 'Rajapur, Faridpur District',
    accentColor: '#9A3412',
    monogramBn: 'ল',
    legacyBn: 'আধুনিক ইংরেজি ও বিজ্ঞান শিক্ষার অগ্রদূত ও মোহামেডান লিটারারি সোসাইটির (১৮৬৩) প্রতিষ্ঠাতা।',
    legacyEn: 'Champion of modern scientific education in Bengal and founder of the Mohammedan Literary Society (1863).',
    milestones: [
      { year: '১৮২৮ খ্রি.', titleBn: 'ফরিদপুরের রাজাপুর গ্রামে জন্ম', titleEn: 'Born in Rajapur, Faridpur' },
      { year: '১৮৬২ খ্রি.', titleBn: 'বঙ্গীয় আইন পরিষদের প্রথম মুসলিম সদস্য নিযুক্ত', titleEn: 'Appointed to the Bengal Legislative Council' },
      { year: '১৮৬৩ খ্রি.', titleBn: 'মোহামেডান লিটারারি সোসাইটি প্রতিষ্ঠা ও আধুনিক শিক্ষার প্রসার', titleEn: 'Founded the Mohammedan Literary Society in 1863' },
    ],
    fullBiographyBn: [
      {
        heading: 'ফরিদপুরের শৈশব ও আধুনিক শিক্ষা আন্দোলন',
        content: '১৮২৮ সালে ফরিদপুরে জন্মগ্রহণকারী নওয়াব আবদুল লতিফ ডেপুটি ম্যাজিস্ট্রেট ও বঙ্গীয় আইন পরিষদের সদস্য হিসেবে বাংলার পশ্চাৎপদ সমাজে আধুনিক ইংরেজি ও বিজ্ঞানশিক্ষার বিস্তারে অক্লান্ত কাজ করেন। ১৮৬৩ সালে তাঁর প্রতিষ্ঠিত মোহামেডান লিটারারি সোসাইটি বাংলার বুদ্ধিবৃত্তিক নবজাগরণে গুরুত্বপূর্ণ ভূমিকা রাখে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Educational Modernizer of 19th-Century Bengal',
        content: 'Born in Faridpur, Nawab Abdul Latif served on the Bengal Legislative Council and founded the Mohammedan Literary Society (1863) to advance modern scientific learning.',
      },
    ],
  },
  'khan-bahadur-ahsanullah': {
    eraBn: 'শিক্ষা সংস্কার ও সমাজসেবা (১৮৭৩–১৯৬৫)',
    eraEn: 'Education Reform & Philanthropy (1873–1965)',
    birthPlaceBn: 'নলতা গ্রাম, কালিগঞ্জ, সাতক্ষীরা জেলা',
    birthPlaceEn: 'Nalta, Kaliganj, Satkhira District',
    accentColor: '#14532D',
    monogramBn: 'আ',
    legacyBn: 'ঢাকা বিশ্ববিদ্যালয় প্রতিষ্ঠার অন্যতম কারিগর, পরীক্ষায় রোল নম্বর প্রথার প্রবর্তক ও ঢাকা আহ্ছানিয়া মিশনের প্রতিষ্ঠাতা।',
    legacyEn: 'Key architect of the University of Dhaka, introduced anonymous roll-number grading, and founded Dhaka Ahsania Mission.',
    milestones: [
      { year: '১৮৭৩ খ্রি.', titleBn: 'সাতক্ষীরার নলতা গ্রামে জন্ম', titleEn: 'Born in Nalta, Satkhira' },
      { year: '১৯১৮–১৯২১ খ্রি.', titleBn: 'কলকাতা বিশ্ববিদ্যালয় সিনেট ও ঢাকা বিশ্ববিদ্যালয় প্রতিষ্ঠায় গুরুত্বপূর্ণ ভূমিকা', titleEn: 'Played decisive administrative role in founding the University of Dhaka' },
      { year: '১৯৫৮ খ্রি.', titleBn: 'মানবসেবামূলক “ঢাকা আহ্ছানিয়া মিশন” প্রতিষ্ঠা', titleEn: 'Founded Dhaka Ahsania Mission (1958)' },
    ],
    fullBiographyBn: [
      {
        heading: 'সাতক্ষীরার নলতা থেকে ঢাকা বিশ্ববিদ্যালয়ের নেপথ্য স্থপতি',
        content: 'সাতক্ষীরার নলতা গ্রামে জন্মগ্রহণকারী খান বাহাদুর আহসানউল্লাহ অবিভক্ত বাংলার শিক্ষা বিভাগে নিরপেক্ষ মূল্যায়নের জন্য পরীক্ষার খাতায় নামের বদলে রোল নম্বর লেখার ঐতিহাসিক প্রথা প্রবর্তন করেন। ঢাকা বিশ্ববিদ্যালয় প্রতিষ্ঠার খসড়া ও সিনেট অনুমোদনে তাঁর অবদান অবিস্মরণীয়।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Education Visionary from Satkhira',
        content: 'Born in Nalta, Satkhira, Khan Bahadur Ahsanullah introduced roll-number exam anonymity in Bengal, helped establish the University of Dhaka, and founded the Dhaka Ahsania Mission.',
      },
    ],
  },
  'mashrafe-bin-mortaza': {
    eraBn: 'আধুনিক বাংলাদেশের ক্রীড়া ইতিহাস (১৯৮৩–বর্তমান)',
    eraEn: 'Contemporary Bangladesh Cricket (1983–Present)',
    birthPlaceBn: 'নড়াইল সদর, নড়াইল জেলা',
    birthPlaceEn: 'Narail District',
    accentColor: '#14532D',
    monogramBn: 'মা',
    legacyBn: 'বাংলাদেশের সফলতম ওয়ানডে অধিনায়ক ও “নড়াইল এক্সপ্রেস” হিসেবে খ্যাত পেস বোলার।',
    legacyEn: 'One of Bangladesh’s most successful and inspirational ODI cricket captains.',
    milestones: [
      { year: '২০০১ খ্রি.', titleBn: 'জিম্বাবুয়ের বিপক্ষে টেস্ট ও ওয়ানডে অভিষেক', titleEn: 'International cricket debut (2001)' },
      { year: '২০১৫ খ্রি.', titleBn: 'অধিনায়কত্বে বাংলাদেশ প্রথমবারের মতো ক্রিকেট বিশ্বকাপের কোয়ার্টার ফাইনালে', titleEn: 'Led Bangladesh to the 2015 ICC World Cup quarter-finals' },
      { year: '২০১৭ খ্রি.', titleBn: 'আইসিসি চ্যাম্পিয়ন্স ট্রফির সেমিফাইনাল অর্জন', titleEn: 'Guided Bangladesh to the 2017 ICC Champions Trophy semi-finals' },
    ],
    fullBiographyBn: [
      {
        heading: 'নড়াইলের চিত্রা নদীপাড় থেকে বিশ্বক্রিকেট নেতৃত্ব',
        content: '১৯৮৩ সালে নড়াইলে জন্মগ্রহণকারী মাশরাফি বিন মুর্তজা একাধিক হাঁটুর অস্ত্রোপচার জয় করে প্রায় দুই দশক বাংলাদেশের পেস বোলিং আক্রমণের নেতৃত্ব দেন। তাঁর অধিনায়কত্বে বাংলাদেশ ভারত, পাকিস্তান ও দক্ষিণ আফ্রিকার বিরুদ্ধে ঐতিহাসিক ওয়ানডে সিরিজ জয় করে বিশ্বক্রিকেটে শক্তিশালী অবস্থান তৈরি করে।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Leadership in Bangladesh Cricket',
        content: 'Born in Narail, Mashrafe Bin Mortaza captained Bangladesh to 50 ODI victories, including the 2015 World Cup quarter-finals and 2017 Champions Trophy semi-finals.',
      },
    ],
  },
  'shakib-al-hasan': {
    eraBn: 'আধুনিক বাংলাদেশের ক্রীড়া ইতিহাস (১৯৮৭–বর্তমান)',
    eraEn: 'Contemporary World Cricket (1987–Present)',
    birthPlaceBn: 'মাগুরা সদর, মাগুরা জেলা',
    birthPlaceEn: 'Magura District',
    accentColor: '#14532D',
    monogramBn: 'সা',
    legacyBn: 'আন্তর্জাতিক ক্রিকেটের তিন সংস্করণেই একযোগে বিশ্বের ১ নম্বর অলরাউন্ডার হওয়া প্রথম ক্রিকেটার।',
    legacyEn: 'First cricketer in history to rank No. 1 ICC all-rounder in Tests, ODIs, and T20Is simultaneously.',
    milestones: [
      { year: '২০০৬ খ্রি.', titleBn: 'বাংলাদেশ জাতীয় ক্রিকেট দলে আন্তর্জাতিক অভিষেক', titleEn: 'International debut for Bangladesh (2006)' },
      { year: '২০১৫ খ্রি.', titleBn: 'টেস্ট, ওয়ানডে ও টি-টোয়েন্টি তিন সংস্করণেই একসাথে আইসিসি ১ নম্বর অলরাউন্ডার', titleEn: 'Topped ICC all-rounder rankings across all 3 formats simultaneously' },
      { year: '২০১৯ খ্রি.', titleBn: 'বিশ্বকাপে ৬০৬ রান ও ১১ উইকেট নিয়ে ঐতিহাসিক অলরাউন্ড বিশ্বরেকর্ড', titleEn: 'Historic 2019 World Cup campaign: 606 runs and 11 wickets' },
    ],
    fullBiographyBn: [
      {
        heading: 'মাগুরা থেকে বিশ্বক্রিকেটের শীর্ষ অলরাউন্ডার',
        content: '১৯৮৭ সালে মাগুরায় জন্মগ্রহণকারী সাকিব আল হাসান বিকেএসপি থেকে উঠে এসে বাংলাদেশের সর্বকালের অন্যতম সেরা ক্রীড়াবিদে পরিণত হন। ১৪ হাজারের বেশি আন্তর্জাতিক রান ও ৭০০-র বেশি আন্তর্জাতিক উইকেট নিয়ে তিনি বিশ্বক্রিকেটে বাংলাদেশকে অনন্য উচ্চতায় প্রতিষ্ঠিত করেছেন।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Global All-Rounder Benchmark',
        content: 'Born in Magura and trained at BKSP, Shakib Al Hasan amassed over 14,000 international runs and 700+ wickets, redefining Bangladesh’s stature in global cricket.',
      },
    ],
  },
  'jamal-bhuyan': {
    eraBn: 'আধুনিক বাংলাদেশের ফুটবল ইতিহাস (১৯৯০–বর্তমান)',
    eraEn: 'Contemporary Bangladesh Football (1990–Present)',
    birthPlaceBn: 'কোপেনহেগেন, ডেনমার্ক (পৈতৃক নিবাস: ময়মনসিংহ জেলা)',
    birthPlaceEn: 'Copenhagen, Denmark (Ancestral roots: Mymensingh)',
    accentColor: '#14532D',
    monogramBn: 'জা',
    legacyBn: 'বাংলাদেশ জাতীয় ফুটবল দলের দীর্ঘকালীন অধিনায়ক ও প্রবাসী ফুটবলারদের পথপ্রদর্শক।',
    legacyEn: 'Long-serving Bangladesh National Football Team captain who pioneered diaspora football representation.',
    milestones: [
      { year: '২০১৩ খ্রি.', titleBn: 'সাফ চ্যাম্পিয়নশিপে বাংলাদেশের লাল-সবুজ জার্সিতে অভিষেক', titleEn: 'Debuted for Bangladesh in the 2013 SAFF Championship' },
      { year: '২০১৫ খ্রি.', titleBn: 'বঙ্গবন্ধু গোল্ডকাপের সেরা খেলোয়াড় নির্বাচিত', titleEn: 'Named Player of the Tournament at 2015 Bangabandhu Gold Cup' },
      { year: '২০১৮–বর্তমান', titleBn: 'জাতীয় ফুটবল দলের অধিনায়কত্ব ও ৮০+ আন্তর্জাতিক ম্যাচ', titleEn: 'Captained Bangladesh across 80+ international appearances' },
    ],
    fullBiographyBn: [
      {
        heading: 'ময়মনসিংহের শিকড় ও বাংলাদেশের ফুটবল নেতৃত্ব',
        content: 'পৈতৃক নিবাস ময়মনসিংহ থেকে প্রবাসী পরিবারে ডেনমার্কে জন্মগ্রহণকারী জামাল ভূঁইয়া ২০১৩ সালে বাংলাদেশের জাতীয় ফুটবল দলে যোগ দিয়ে নতুন যুগের সূচনা করেন। শৃঙ্খলা, মিডফিল্ড নিয়ন্ত্রণ ও নেতৃত্বের মাধ্যমে তিনি দেশের ফুটবলকে আন্তর্জাতিক পর্যায়ে নতুন উদ্দীপনা দিয়েছেন।',
      },
    ],
    fullBiographyEn: [
      {
        heading: 'Leading Bangladesh Football',
        content: 'With family roots in Mymensingh, Jamal Bhuyan debuted for Bangladesh in 2013 and captained the national side through Asian Games, SAFF, and World Cup qualifiers.',
      },
    ],
  },
};

export function getPersonalityDossier(slug: string, nameBn?: string): PersonalityDossierMeta {
  if (PERSONALITY_DOSSIERS[slug]) {
    return PERSONALITY_DOSSIERS[slug];
  }
  const initial = (nameBn || 'ব').trim().charAt(0) || 'ব';
  return {
    eraBn: 'বাংলার ঐতিহাসিক ব্যক্তিত্ব',
    eraEn: 'Historical Figure of Bengal',
    birthPlaceBn: 'বাংলাদেশ',
    birthPlaceEn: 'Bangladesh',
    accentColor: '#14532D',
    monogramBn: initial,
    legacyBn: 'বাংলাদেশের ইতিহাস, সংস্কৃতি ও জ্ঞানচর্চায় অবিস্মরণীয় অবদান রেখেছেন।',
    legacyEn: 'Made lasting contributions to the history, heritage, and intellectual life of Bangladesh.',
    milestones: [],
    fullBiographyBn: [],
    fullBiographyEn: [],
  };
}
