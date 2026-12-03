import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Code2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  LayoutGrid,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PLACE_CATEGORIES, TRAVEL_CATEGORIES } from '../lib/i18n';
import { sanitizeAdminHtml } from '../lib/sanitizeHtml';
import { invalidateClientCache } from '../lib/apiCache';
import type { DistrictItem, PlaceChapterItem } from '../types/encyclopedia';

interface GalleryEntry {
  url: string;
  captionBn: string;
  captionEn?: string;
  year?: string;
  credit?: string;
}

interface PlaceFormState {
  id?: number;
  slug: string;
  districtId: string;
  category: string;
  travelCategory: string;
  bestSeason: string;
  nameBn: string;
  nameEn: string;
  exactLocationBn: string;
  exactLocationEn: string;
  latitude: string;
  longitude: string;
  establishedPeriodBn: string;
  establishedPeriodEn: string;
  founderBn: string;
  founderEn: string;
  preservationStatusBn: string;
  preservationStatusEn: string;
  summaryBn: string;
  summaryEn: string;
  nameOriginBn: string;
  nameOriginEn: string;
  purposeBn: string;
  historicalBackgroundBn: string;
  architecturalDetailsBn: string;
  historicalImportanceBn: string;
  currentConditionBn: string;
  visitingInfoBn: string;
  coverImage: string;
  gallery: GalleryEntry[];
  chaptersJson: PlaceChapterItem[];
  isFeatured: boolean;
  isPublished: boolean;
  verificationStatus: string;
}

interface AdminPlaceEditorProps {
  adminPlaces: any[];
  districts: DistrictItem[];
  authedFetch: (url: string, options?: RequestInit) => Promise<any>;
  onSaved: () => void;
  onFlash: (msg: string, isErr?: boolean) => void;
  onNavigate: (path: string) => void;
}

const EMPTY_FORM: PlaceFormState = {
  slug: '',
  districtId: '',
  category: 'archaeological',
  travelCategory: 'historical',
  bestSeason: 'winter',
  nameBn: '',
  nameEn: '',
  exactLocationBn: '',
  exactLocationEn: '',
  latitude: '23.8103',
  longitude: '90.4125',
  establishedPeriodBn: '',
  establishedPeriodEn: '',
  founderBn: '',
  founderEn: '',
  preservationStatusBn: 'সংরক্ষিত প্রত্নতাত্ত্বিক ঐতিহ্য',
  preservationStatusEn: 'Protected Heritage Site',
  summaryBn: '',
  summaryEn: '',
  nameOriginBn: '',
  nameOriginEn: '',
  purposeBn: '',
  historicalBackgroundBn: '',
  architecturalDetailsBn: '',
  historicalImportanceBn: '',
  currentConditionBn: '',
  visitingInfoBn: '',
  coverImage: '',
  gallery: [],
  chaptersJson: [],
  isFeatured: false,
  isPublished: true,
  verificationStatus: 'verified',
};

const HTML_TEMPLATES: Array<{ label: string; html: string }> = [
  {
    label: 'হাইলাইট বক্স',
    html: `<div style="background:#F3EFE6;border-left:4px solid #14532D;padding:16px 20px;border-radius:12px;">
  <h4 style="margin:0 0 6px;color:#14532D;font-weight:700;">ঐতিহাসিক বিশেষত্ব</h4>
  <p style="margin:0;line-height:1.7;">এখানে গুরুত্বপূর্ণ ঐতিহাসিক তথ্য বা নোট লিখুন।</p>
</div>`,
  },
  {
    label: '২-কলাম তথ্য কার্ড',
    html: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
  <div style="border:1px solid #d6d3d1;border-radius:12px;padding:14px;">
    <strong style="color:#14532D;">স্থাপত্য বৈশিষ্ট্য</strong>
    <p style="margin:6px 0 0;font-size:14px;">গম্বুজ, খিলান ও পোড়ামাটির ফলকের বিবরণ।</p>
  </div>
  <div style="border:1px solid #d6d3d1;border-radius:12px;padding:14px;">
    <strong style="color:#991B1B;">ঐতিহাসিক গুরুত্ব</strong>
    <p style="margin:6px 0 0;font-size:14px;">বাংলার ইতিহাসে এই স্থাপনার ভূমিকা।</p>
  </div>
</div>`,
  },
  {
    label: 'ঐতিহাসিক উদ্ধৃতি',
    html: `<blockquote style="border-left:4px solid #C59B48;padding:12px 18px;margin:8px 0;font-style:italic;background:rgba(197,155,72,0.08);border-radius:0 12px 12px 0;">
  "ঐতিহাসিক দলিল বা ভ্রমণকারীর বিবরণী থেকে উদ্ধৃতি এখানে যুক্ত করুন।"
  <footer style="margin-top:8px;font-style:normal;font-size:12px;color:#78716c;">— তথ্যসূত্রের নাম</footer>
</blockquote>`,
  },
  {
    label: 'তুলনামূলক টেবিল',
    html: `<table style="width:100%;border-collapse:collapse;font-size:14px;">
  <thead>
    <tr style="background:rgba(20,83,45,0.08);">
      <th style="text-align:left;padding:10px;border:1px solid #d6d3d1;">বিভাগ</th>
      <th style="text-align:left;padding:10px;border:1px solid #d6d3d1;">বিবরণ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:10px;border:1px solid #d6d3d1;font-weight:600;">নির্মাণকাল</td>
      <td style="padding:10px;border:1px solid #d6d3d1;">সপ্তদশ শতক</td>
    </tr>
    <tr>
      <td style="padding:10px;border:1px solid #d6d3d1;font-weight:600;">নির্মাণ উপকরণ</td>
      <td style="padding:10px;border:1px solid #d6d3d1;">চুন-সুরকি ও পোড়ামাটির ইট</td>
    </tr>
  </tbody>
</table>`,
  },
  {
    label: 'ছবি ও ক্যাপশন',
    html: `<figure style="margin:12px 0;">
  <img src="/uploads/your-image.jpg" alt="ঐতিহাসিক দৃশ্য" style="width:100%;border-radius:14px;object-fit:cover;" />
  <figcaption style="font-size:12px;color:#78716c;margin-top:6px;">ছবির বিবরণ ও উৎস</figcaption>
</figure>`,
  },
];

function slugifyEn(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('ফাইল পড়া যায়নি।'));
    reader.readAsDataURL(file);
  });
}

function placeToFormState(p: any): PlaceFormState {
  return {
    id: p.id,
    slug: p.slug || '',
    districtId: p.districtId ? String(p.districtId) : '',
    category: p.category || 'archaeological',
    travelCategory: p.travelCategory || '',
    bestSeason: p.bestSeason || 'winter',
    nameBn: p.nameBn || '',
    nameEn: p.nameEn || '',
    exactLocationBn: p.exactLocationBn || '',
    exactLocationEn: p.exactLocationEn || '',
    latitude: p.latitude !== undefined && p.latitude !== null ? String(p.latitude) : '23.8103',
    longitude: p.longitude !== undefined && p.longitude !== null ? String(p.longitude) : '90.4125',
    establishedPeriodBn: p.establishedPeriodBn || '',
    establishedPeriodEn: p.establishedPeriodEn || '',
    founderBn: p.founderBn || '',
    founderEn: p.founderEn || '',
    preservationStatusBn: p.preservationStatusBn || '',
    preservationStatusEn: p.preservationStatusEn || '',
    summaryBn: p.summaryBn || '',
    summaryEn: p.summaryEn || '',
    nameOriginBn: p.nameOriginBn || '',
    nameOriginEn: p.nameOriginEn || '',
    purposeBn: p.purposeBn || '',
    historicalBackgroundBn: p.historicalBackgroundBn || '',
    architecturalDetailsBn: p.architecturalDetailsBn || '',
    historicalImportanceBn: p.historicalImportanceBn || '',
    currentConditionBn: p.currentConditionBn || '',
    visitingInfoBn: p.visitingInfoBn || '',
    coverImage: p.coverImage || '',
    gallery: Array.isArray(p.gallery) ? p.gallery : [],
    chaptersJson: Array.isArray(p.chaptersJson) ? p.chaptersJson : [],
    isFeatured: Boolean(p.isFeatured),
    isPublished: p.isPublished !== false,
    verificationStatus: p.verificationStatus || 'verified',
  };
}

export const AdminPlaceEditor: React.FC<AdminPlaceEditorProps> = ({
  adminPlaces,
  districts,
  authedFetch,
  onSaved,
  onFlash,
  onNavigate,
}) => {
  const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list');
  const [editorTab, setEditorTab] = useState<'core' | 'media' | 'sections' | 'timeline'>('core');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(20);
  const [form, setForm] = useState<PlaceFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingSectionIdx, setUploadingSectionIdx] = useState<number | null>(null);
  const [previewHtmlIds, setPreviewHtmlIds] = useState<Record<string, boolean>>({});

  // New gallery URL helper
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [newGalleryCaptionBn, setNewGalleryCaptionBn] = useState('');
  const [newGalleryCredit, setNewGalleryCredit] = useState('');

  // Timeline CRUD state (when editing existing place)
  const [placeTimeline, setPlaceTimeline] = useState<any[]>([]);
  const [newTimelineEvent, setNewTimelineEvent] = useState({
    yearLabel: '',
    sortOrder: '1',
    periodLabelBn: '',
    periodLabelEn: '',
    titleBn: '',
    titleEn: '',
    descriptionBn: '',
    descriptionEn: '',
    sourceReference: '',
    isMajorMilestone: true,
  });

  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const districtMap = useMemo(() => {
    const map = new Map<number, DistrictItem>();
    for (const d of districts) map.set(d.id, d);
    return map;
  }, [districts]);

  const filteredPlaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return adminPlaces;
    return adminPlaces.filter((p) => {
      const dist = districtMap.get(p.districtId);
      return `${p.nameBn} ${p.nameEn} ${p.slug} ${p.category} ${dist?.nameBn || ''} ${dist?.nameEn || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [adminPlaces, searchQuery, districtMap]);

  const loadTimeline = async (placeId: number) => {
    try {
      const rows = await authedFetch(`/api/admin/places/${placeId}/timeline`);
      setPlaceTimeline(Array.isArray(rows) ? rows : []);
    } catch (err: any) {
      onFlash(err.message || 'টাইমলাইন লোড করা যায়নি।', true);
    }
  };

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, districtId: districts[0] ? String(districts[0].id) : '' });
    setPlaceTimeline([]);
    setEditorTab('core');
    setMode('create');
  };

  const openEdit = (place: any) => {
    setForm(placeToFormState(place));
    setEditorTab('core');
    setMode('edit');
    void loadTimeline(place.id);
  };

  const uploadImageFile = async (file: File, label: string): Promise<string> => {
    if (file.size > 4 * 1024 * 1024) {
      throw new Error('ছবির সাইজ ৪ মেগাবাইটের কম হতে হবে।');
    }
    const dataUrl = await fileToDataUrl(file);
    const out = await authedFetch('/api/admin/upload-image', {
      method: 'POST',
      body: JSON.stringify({ dataUrl, label }),
    });
    return out.url;
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await uploadImageFile(file, `cover:${form.slug || form.nameEn || 'new'}`);
      setForm((prev) => ({ ...prev, coverImage: url }));
      onFlash('প্রধান কভার ছবি সফলভাবে আপলোড হয়েছে। সংরক্ষণ করতে নিচের সেভ বাটনে ক্লিক করুন।');
    } catch (err: any) {
      onFlash(err.message || 'ছবি আপলোড ব্যর্থ হয়েছে।', true);
    } finally {
      setUploadingCover(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingGallery(true);
    try {
      const url = await uploadImageFile(file, `gallery:${form.slug || form.nameEn || 'new'}`);
      setForm((prev) => ({
        ...prev,
        gallery: [
          ...prev.gallery,
          {
            url,
            captionBn: newGalleryCaptionBn.trim() || `${prev.nameBn || 'স্থাপনা'} — আলোকচিত্র`,
            captionEn: prev.nameEn ? `${prev.nameEn} — Photograph` : 'Photograph',
            credit: newGalleryCredit.trim() || 'BongoAtlas Archive',
          },
        ],
      }));
      setNewGalleryCaptionBn('');
      setNewGalleryCredit('');
      onFlash('গ্যালারিতে নতুন ছবি যুক্ত হয়েছে।');
    } catch (err: any) {
      onFlash(err.message || 'গ্যালারি ছবি আপলোড ব্যর্থ হয়েছে।', true);
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleSectionHtmlImageUpload = async (idx: number, file: File) => {
    setUploadingSectionIdx(idx);
    try {
      const url = await uploadImageFile(file, `section:${form.slug || 'new'}`);
      const figureHtml = `\n<figure style="margin:12px 0;">\n  <img src="${url}" alt="${form.nameBn || 'ঐতিহাসিক দৃশ্য'}" style="width:100%;border-radius:14px;object-fit:cover;" />\n  <figcaption style="font-size:12px;color:#78716c;margin-top:6px;">${form.nameBn || 'ঐতিহাসিক স্থাপনা'}</figcaption>\n</figure>`;
      setForm((prev) => {
        const next = [...prev.chaptersJson];
        const cur = next[idx];
        if (!cur) return prev;
        next[idx] = { ...cur, htmlContent: `${cur.htmlContent || ''}${figureHtml}`.trim() };
        return { ...prev, chaptersJson: next };
      });
      onFlash('ছবি আপলোড করে HTML কোডে যুক্ত করা হয়েছে।');
    } catch (err: any) {
      onFlash(err.message || 'ছবি আপলোড ব্যর্থ হয়েছে।', true);
    } finally {
      setUploadingSectionIdx(null);
    }
  };

  const addCustomSection = (sectionStyle: PlaceChapterItem['sectionStyle'] = 'editorial') => {
    const num = form.chaptersJson.length + 1;
    const newSec: PlaceChapterItem = {
      id: `sec-${Date.now()}-${num}`,
      key: `custom_section_${num}`,
      titleBn: sectionStyle === 'custom_html' ? 'বিশেষ ঐতিহাসিক বিবরণ' : `নতুন অধ্যায় ${num}`,
      titleEn: `Section ${num}`,
      contentBn: '',
      contentEn: '',
      htmlContent: sectionStyle === 'custom_html' ? HTML_TEMPLATES[0].html : '',
      sectionStyle,
      sortOrder: num,
      visible: true,
    };
    setForm((prev) => ({ ...prev, chaptersJson: [...prev.chaptersJson, newSec] }));
  };

  const updateSection = (idx: number, patch: Partial<PlaceChapterItem>) => {
    setForm((prev) => {
      const next = [...prev.chaptersJson];
      if (!next[idx]) return prev;
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, chaptersJson: next };
    });
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    setForm((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.chaptersJson.length) return prev;
      const next = [...prev.chaptersJson];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return {
        ...prev,
        chaptersJson: next.map((item, i) => ({ ...item, sortOrder: i + 1 })),
      };
    });
  };

  const removeSection = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      chaptersJson: prev.chaptersJson
        .filter((_, i) => i !== idx)
        .map((item, i) => ({ ...item, sortOrder: i + 1 })),
    }));
  };

  const handleSavePlace = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const normalizedChapters = form.chaptersJson.map((ch, i) => ({
        ...ch,
        sortOrder: i + 1,
      }));
      const basePayload = {
        districtId: Number(form.districtId),
        category: form.category,
        travelCategory: form.travelCategory || null,
        bestSeason: form.bestSeason || null,
        nameBn: form.nameBn.trim(),
        nameEn: form.nameEn.trim(),
        exactLocationBn: form.exactLocationBn.trim() || null,
        exactLocationEn: form.exactLocationEn.trim() || null,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        establishedPeriodBn: form.establishedPeriodBn.trim() || null,
        establishedPeriodEn: form.establishedPeriodEn.trim() || null,
        founderBn: form.founderBn.trim() || null,
        founderEn: form.founderEn.trim() || null,
        preservationStatusBn: form.preservationStatusBn.trim() || null,
        preservationStatusEn: form.preservationStatusEn.trim() || null,
        summaryBn: form.summaryBn.trim(),
        summaryEn: form.summaryEn.trim(),
        nameOriginBn: form.nameOriginBn.trim() || null,
        nameOriginEn: form.nameOriginEn.trim() || null,
        purposeBn: form.purposeBn.trim() || null,
        historicalBackgroundBn: form.historicalBackgroundBn.trim() || null,
        architecturalDetailsBn: form.architecturalDetailsBn.trim() || null,
        historicalImportanceBn: form.historicalImportanceBn.trim() || null,
        currentConditionBn: form.currentConditionBn.trim() || null,
        visitingInfoBn: form.visitingInfoBn.trim() || null,
        coverImage: form.coverImage.trim() || null,
        gallery: form.gallery.filter((g) => g.url.trim()),
        chaptersJson: normalizedChapters,
        isFeatured: form.isFeatured,
        isPublished: form.isPublished,
        verificationStatus: form.verificationStatus,
      };

      if (mode === 'create') {
        const created = await authedFetch('/api/admin/places', {
          method: 'POST',
          body: JSON.stringify({
            ...basePayload,
            slug: form.slug.trim().toLowerCase(),
          }),
        });
        invalidateClientCache();
        onFlash(`"${created.nameBn}" সফলভাবে তৈরি ও প্রকাশিত হয়েছে।`);
        setForm(placeToFormState(created));
        setMode('edit');
        onSaved();
      } else if (form.id) {
        const updated = await authedFetch(`/api/admin/places/${form.id}`, {
          method: 'PATCH',
          body: JSON.stringify(basePayload),
        });
        invalidateClientCache();
        onFlash(`"${updated.nameBn}"-এর ছবি, তথ্য ও কাস্টম সেকশন সফলভাবে হালনাগাদ হয়েছে।`);
        setForm(placeToFormState(updated));
        onSaved();
      }
    } catch (err: any) {
      onFlash(err.message || 'সংরক্ষণ করা যায়নি। সব আবশ্যিক ঘর পূরণ হয়েছে কিনা দেখুন।', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">ঐতিহাসিক স্থান, ছবি ও HTML সেকশন এডিটর</h1>
          <p className="text-xs text-stone-500 mt-1">
            নতুন স্থাপনা যুক্ত করুন, পুরোনো স্থাপনার ছবি পরিবর্তন করুন এবং স্টাইল করা HTML ও কাস্টম সেকশন তৈরি করুন।
          </p>
        </div>
        <div className="flex items-center gap-2">
          {mode !== 'list' && (
            <button
              type="button"
              onClick={() => setMode('list')}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
            >
              ← সকল স্থাপনার তালিকা ({adminPlaces.length})
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            নতুন স্থাপনা যুক্ত করুন
          </button>
        </div>
      </header>

      {/* MODE 1: SEARCHABLE PLACES LIST */}
      {mode === 'list' && (
        <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold">
              সংরক্ষিত ঐতিহাসিক স্থাপনা ({filteredPlaces.length}টি)
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleLimit(20);
                }}
                placeholder="নাম, জেলা বা স্লাগ দিয়ে খুঁজুন..."
                className="w-full ps-8 pe-3 py-2 text-xs rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
              />
            </div>
          </div>

          <div className="divide-y divide-stone-100 dark:divide-stone-800">
            {filteredPlaces.slice(0, visibleLimit).map((p) => {
              const dist = districtMap.get(p.districtId);
              const sectionCount = Array.isArray(p.chaptersJson) ? p.chaptersJson.length : 0;
              return (
                <div key={p.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-11 rounded-lg overflow-hidden bg-stone-200 dark:bg-stone-800 shrink-0 border border-stone-200 dark:border-stone-700">
                      {p.coverImage ? (
                        <img
                          src={p.coverImage}
                          alt={p.nameBn}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-stone-400">
                          <ImageIcon className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold truncate">
                        {p.nameBn}{' '}
                        <span className="font-normal text-stone-500">· {p.nameEn}</span>
                      </div>
                      <div className="text-[11px] text-stone-500 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                        {dist && <span>{dist.nameBn}</span>}
                        <span>· {p.category}</span>
                        <span>· {sectionCount} সেকশন</span>
                        {p.isFeatured && (
                          <span className="text-[#A17A2F] font-semibold">· Featured</span>
                        )}
                        {p.isPublished === false && (
                          <span className="text-red-600 font-semibold">· Draft</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      সম্পাদনা ও ছবি/HTML
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/places/${p.slug}`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      দেখুন
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredPlaces.length > visibleLimit && (
            <div className="pt-3 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 25)}
                className="px-5 py-2 text-xs font-semibold rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                আরও দেখুন (বাকি {filteredPlaces.length - visibleLimit}টি)
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 2 & 3: FULL CREATE / EDIT PLACE WORKSPACE */}
      {mode !== 'list' && (
        <div className="rounded-2xl border-2 border-[#14532D]/25 bg-white dark:bg-[#171F1C] overflow-hidden">
          {/* Top Editor Context Bar */}
          <div className="px-5 py-4 bg-[#F3EFE6] dark:bg-[#131C18] border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A]">
                {mode === 'create' ? 'নতুন ঐতিহাসিক স্থাপনা তৈরি' : `সম্পাদনা: ${form.nameBn}`}
              </div>
              <div className="text-[11px] text-stone-500 mt-0.5">
                {mode === 'edit' ? `Slug: ${form.slug}` : 'সকল তথ্য, ছবি এবং কাস্টম HTML সেকশন যুক্ত করে সংরক্ষণ করুন'}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {mode === 'edit' && form.slug && (
                <button
                  type="button"
                  onClick={() => onNavigate(`/places/${form.slug}`)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C] cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> লাইভ পেজ
                </button>
              )}
              <button
                type="button"
                onClick={() => setMode('list')}
                className="p-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C] cursor-pointer"
                aria-label="Close editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Editor Sub-Navigation Tabs */}
          <div className="px-5 pt-3 border-b border-stone-200 dark:border-stone-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'core' as const, label: '১. মূল তথ্য ও ইতিহাস', icon: Edit3 },
              { id: 'media' as const, label: `২. কভার ছবি ও গ্যালারি (${form.gallery.length})`, icon: ImageIcon },
              { id: 'sections' as const, label: `৩. কাস্টম সেকশন ও HTML (${form.chaptersJson.length})`, icon: Code2 },
              ...(mode === 'edit'
                ? [{ id: 'timeline' as const, label: `৪. টাইমলাইন (${placeTimeline.length})`, icon: Clock }]
                : []),
            ].map((tItem) => {
              const Icon = tItem.icon;
              const active = editorTab === tItem.id;
              return (
                <button
                  key={tItem.id}
                  type="button"
                  onClick={() => setEditorTab(tItem.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#14532D] text-[#14532D] dark:border-[#D4AF6A] dark:text-[#D4AF6A]'
                      : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tItem.label}
                </button>
              );
            })}
          </div>

          {/* Main Place Form (Tabs 1-3) */}
          {editorTab !== 'timeline' ? (
            <form onSubmit={handleSavePlace} className="p-5 sm:p-6 space-y-6 text-xs">
              {/* SUB-TAB 1: CORE INFO & NARRATIVE */}
              {editorTab === 'core' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block font-semibold mb-1">বাংলা নাম *</label>
                      <input
                        required
                        value={form.nameBn}
                        onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
                        placeholder="যেমন: তারা মসজিদ"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">English Name *</label>
                      <input
                        required
                        value={form.nameEn}
                        onChange={(e) => {
                          const val = e.target.value;
                          setForm((prev) => ({
                            ...prev,
                            nameEn: val,
                            slug: mode === 'create' && !prev.slug ? slugifyEn(val) : prev.slug,
                          }));
                        }}
                        placeholder="e.g. Star Mosque (Tara Masjid)"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">URL Slug *</label>
                      <input
                        required
                        disabled={mode === 'edit'}
                        value={form.slug}
                        onChange={(e) => setForm({ ...form, slug: slugifyEn(e.target.value) })}
                        placeholder="tara-masjid-dhaka"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17] disabled:opacity-60 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">জেলা *</label>
                      <select
                        required
                        value={form.districtId}
                        onChange={(e) => setForm({ ...form, districtId: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      >
                        <option value="">জেলা নির্বাচন করুন *</option>
                        {districts.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.nameBn} ({d.nameEn})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">ঐতিহাসিক বিভাগ (Category) *</label>
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      >
                        {PLACE_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.bn} ({cat.en})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">ভ্রমণ বিভাগ (Travel Category)</label>
                      <select
                        value={form.travelCategory}
                        onChange={(e) => setForm({ ...form, travelCategory: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      >
                        <option value="">নির্বাচন করুন</option>
                        {TRAVEL_CATEGORIES.map((tc) => (
                          <option key={tc.id} value={tc.id}>
                            {tc.bn} ({tc.en})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">সঠিক অবস্থান (বাংলা)</label>
                      <input
                        value={form.exactLocationBn}
                        onChange={(e) => setForm({ ...form, exactLocationBn: e.target.value })}
                        placeholder="আরমানিটোলা, পুরান ঢাকা"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Exact Location (English)</label>
                      <input
                        value={form.exactLocationEn}
                        onChange={(e) => setForm({ ...form, exactLocationEn: e.target.value })}
                        placeholder="Armanitola, Old Dhaka"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-semibold mb-1">Latitude *</label>
                        <input
                          required
                          type="number"
                          step="any"
                          value={form.latitude}
                          onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                          className="w-full px-2.5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Longitude *</label>
                        <input
                          required
                          type="number"
                          step="any"
                          value={form.longitude}
                          onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                          className="w-full px-2.5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">প্রতিষ্ঠাকাল (বাংলা)</label>
                      <input
                        value={form.establishedPeriodBn}
                        onChange={(e) => setForm({ ...form, establishedPeriodBn: e.target.value })}
                        placeholder="অষ্টাদশ শতক (আনু. ১৭৮০ খ্রি.)"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Established Period (EN)</label>
                      <input
                        value={form.establishedPeriodEn}
                        onChange={(e) => setForm({ ...form, establishedPeriodEn: e.target.value })}
                        placeholder="18th Century (c. 1780 CE)"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">প্রতিষ্ঠাতা (বাংলা)</label>
                      <input
                        value={form.founderBn}
                        onChange={(e) => setForm({ ...form, founderBn: e.target.value })}
                        placeholder="মির্জা গোলাম পীর"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">সংরক্ষণ মর্যাদা (বাংলা)</label>
                      <input
                        value={form.preservationStatusBn}
                        onChange={(e) => setForm({ ...form, preservationStatusBn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">উপযুক্ত ঋতু</label>
                      <select
                        value={form.bestSeason}
                        onChange={(e) => setForm({ ...form, bestSeason: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      >
                        <option value="winter">শীতকাল (Nov–Feb)</option>
                        <option value="monsoon">বর্ষা (Jun–Sep)</option>
                        <option value="spring">বসন্ত (Feb–Apr)</option>
                        <option value="all_year">সারা বছর (Year-round)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">যাচাইকরণ অবস্থা</label>
                      <select
                        value={form.verificationStatus}
                        onChange={(e) => setForm({ ...form, verificationStatus: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      >
                        <option value="verified">Verified (যাচাইকৃত)</option>
                        <option value="under_review">Under Review</option>
                        <option value="unverified">Unverified</option>
                        <option value="needs_correction">Needs Correction</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 py-2 px-3 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17] border border-stone-200 dark:border-stone-800">
                    <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                      <input
                        type="checkbox"
                        checked={form.isPublished}
                        onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                      />
                      প্রকাশিত (Published on Live Site)
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                      <input
                        type="checkbox"
                        checked={form.isFeatured}
                        onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                      />
                      হোমপেজ ফিচার্ড (Featured)
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold mb-1">সংক্ষিপ্ত পরিচিতি (বাংলা) *</label>
                      <textarea
                        required
                        rows={3}
                        value={form.summaryBn}
                        onChange={(e) => setForm({ ...form, summaryBn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">English Summary *</label>
                      <textarea
                        required
                        rows={3}
                        value={form.summaryEn}
                        onChange={(e) => setForm({ ...form, summaryEn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold mb-1">নামকরণের ইতিহাস (বাংলা)</label>
                      <textarea
                        rows={2}
                        value={form.nameOriginBn}
                        onChange={(e) => setForm({ ...form, nameOriginBn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">নির্মাণের উদ্দেশ্য ও ব্যবহার</label>
                      <textarea
                        rows={2}
                        value={form.purposeBn}
                        onChange={(e) => setForm({ ...form, purposeBn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">ঐতিহাসিক পটভূমি (বাংলা)</label>
                      <textarea
                        rows={4}
                        value={form.historicalBackgroundBn}
                        onChange={(e) => setForm({ ...form, historicalBackgroundBn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">স্থাপত্য বিবরণ (বাংলা)</label>
                      <textarea
                        rows={4}
                        value={form.architecturalDetailsBn}
                        onChange={(e) => setForm({ ...form, architecturalDetailsBn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">ঐতিহাসিক ও জাতীয় গুরুত্ব</label>
                      <textarea
                        rows={2}
                        value={form.historicalImportanceBn}
                        onChange={(e) => setForm({ ...form, historicalImportanceBn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">বর্তমান অবস্থা ও ভ্রমণ তথ্য</label>
                      <textarea
                        rows={2}
                        value={form.visitingInfoBn}
                        onChange={(e) => setForm({ ...form, visitingInfoBn: e.target.value })}
                        placeholder="ভ্রমণের সময়, টিকেট ও বর্তমান সংরক্ষণ তথ্য..."
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: COVER IMAGE & GALLERY UPLOADER */}
              {editorTab === 'media' && (
                <div className="space-y-6">
                  {/* Hero Cover Image Card */}
                  <div className="p-4 sm:p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FAF8F4] dark:bg-[#131A17] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold">প্রধান কভার ছবি (Hero Cover Image)</h3>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          ডিভাইস থেকে নতুন ছবি আপলোড করুন (JPG/PNG/WebP, সর্বোচ্চ ৪ MB) অথবা সরাসরি ছবির লিংক দিন।
                        </p>
                      </div>
                      <div>
                        <input
                          ref={coverInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          onChange={handleCoverUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={uploadingCover}
                          onClick={() => coverInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white font-semibold cursor-pointer disabled:opacity-60"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          {uploadingCover ? 'আপলোড হচ্ছে...' : 'ডিভাইস থেকে ছবি আপলোড'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      <div className="md:col-span-5 aspect-[16/10] rounded-xl overflow-hidden bg-stone-200 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 flex items-center justify-center">
                        {form.coverImage ? (
                          <img
                            src={form.coverImage}
                            alt={form.nameBn || 'Cover preview'}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-stone-500 flex flex-col items-center gap-1.5">
                            <ImageIcon className="w-7 h-7 opacity-50" />
                            <span>কোনো ছবি নির্বাচন করা হয়নি</span>
                          </span>
                        )}
                      </div>
                      <div className="md:col-span-7 space-y-2.5">
                        <label className="block font-semibold">ছবির URL / পাথ</label>
                        <input
                          type="text"
                          value={form.coverImage}
                          onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                          placeholder="/uploads/... অথবা https://..."
                          className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C] font-mono"
                        />
                        {form.coverImage && (
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, coverImage: '' })}
                            className="text-red-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> কভার ছবি সরান
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Gallery Images Manager */}
                  <div className="p-4 sm:p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FAF8F4] dark:bg-[#131A17] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold">আলোকচিত্র গ্যালারি ({form.gallery.length}টি ছবি)</h3>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          স্থাপনার অতিরিক্ত ছবি ও ক্যাপশন যোগ বা পরিবর্তন করুন।
                        </p>
                      </div>
                      <div>
                        <input
                          ref={galleryInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          onChange={handleGalleryUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={uploadingGallery}
                          onClick={() => galleryInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white font-semibold cursor-pointer disabled:opacity-60"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          {uploadingGallery ? 'আপলোড হচ্ছে...' : 'গ্যালারিতে ছবি আপলোড'}
                        </button>
                      </div>
                    </div>

                    {/* Add Gallery Item via URL */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 rounded-lg bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-800">
                      <input
                        type="text"
                        placeholder="ছবির URL (যেমন /uploads/... বা https://...)"
                        value={newGalleryUrl}
                        onChange={(e) => setNewGalleryUrl(e.target.value)}
                        className="sm:col-span-5 px-2.5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                      <input
                        type="text"
                        placeholder="বাংলা ক্যাপশন"
                        value={newGalleryCaptionBn}
                        onChange={(e) => setNewGalleryCaptionBn(e.target.value)}
                        className="sm:col-span-3 px-2.5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                      <input
                        type="text"
                        placeholder="ফটোগ্রাফার / ক্রেডিট"
                        value={newGalleryCredit}
                        onChange={(e) => setNewGalleryCredit(e.target.value)}
                        className="sm:col-span-2 px-2.5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newGalleryUrl.trim()) return;
                          setForm((prev) => ({
                            ...prev,
                            gallery: [
                              ...prev.gallery,
                              {
                                url: newGalleryUrl.trim(),
                                captionBn: newGalleryCaptionBn.trim() || `${prev.nameBn || 'স্থাপনা'} — ছবি`,
                                credit: newGalleryCredit.trim() || undefined,
                              },
                            ],
                          }));
                          setNewGalleryUrl('');
                          setNewGalleryCaptionBn('');
                          setNewGalleryCredit('');
                        }}
                        className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#14532D] text-[#14532D] dark:text-[#D4AF6A] dark:border-[#D4AF6A] font-semibold hover:bg-[#14532D]/10 cursor-pointer"
                      >
                        + লিংক যোগ
                      </button>
                    </div>

                    {/* Existing Gallery Cards */}
                    {form.gallery.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        {form.gallery.map((item, idx) => (
                          <div
                            key={`${item.url}-${idx}`}
                            className="rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] flex flex-col"
                          >
                            <div className="aspect-[16/10] bg-stone-200 dark:bg-stone-800 overflow-hidden">
                              <img src={item.url} alt={item.captionBn} className="w-full h-full object-cover" />
                            </div>
                            <div className="p-3 space-y-2 flex-1">
                              <input
                                type="text"
                                value={item.captionBn}
                                onChange={(e) => {
                                  const next = [...form.gallery];
                                  next[idx] = { ...next[idx], captionBn: e.target.value };
                                  setForm({ ...form, gallery: next });
                                }}
                                placeholder="বাংলা ক্যাপশন"
                                className="w-full px-2.5 py-1.5 rounded border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                              />
                              <input
                                type="text"
                                value={item.credit || ''}
                                onChange={(e) => {
                                  const next = [...form.gallery];
                                  next[idx] = { ...next[idx], credit: e.target.value };
                                  setForm({ ...form, gallery: next });
                                }}
                                placeholder="ক্রেডিট / বছর"
                                className="w-full px-2.5 py-1.5 rounded border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131A17]"
                              />
                              <div className="flex items-center justify-between pt-1">
                                <button
                                  type="button"
                                  onClick={() => setForm({ ...form, coverImage: item.url })}
                                  className="text-[11px] font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
                                >
                                  কভার ছবি করুন
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setForm({
                                      ...form,
                                      gallery: form.gallery.filter((_, i) => i !== idx),
                                    })
                                  }
                                  className="text-[11px] text-red-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" /> মুছুন
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SUB-TAB 3: CUSTOM SECTIONS & STYLED HTML CODE BUILDER */}
              {editorTab === 'sections' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#FAF8F4] dark:bg-[#131A17] border border-stone-200 dark:border-stone-800">
                    <div>
                      <h3 className="text-sm font-bold flex items-center gap-1.5">
                        <LayoutGrid className="w-4 h-4 text-[#14532D] dark:text-[#D4AF6A]" />
                        কাস্টম সেকশন ও স্টাইল্ড HTML কোড বিল্ডার
                      </h3>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        যত খুশি নতুন সেকশন তৈরি করুন, সাজান, সাধারণ লেখা অথবা স্টাইল করা HTML কোড দিন এবং লাইভ প্রিভিউ দেখুন।
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => addCustomSection('editorial')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#14532D] text-[#14532D] dark:text-[#D4AF6A] dark:border-[#D4AF6A] font-semibold hover:bg-[#14532D]/10 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> সাধারণ সেকশন
                      </button>
                      <button
                        type="button"
                        onClick={() => addCustomSection('custom_html')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white font-semibold cursor-pointer"
                      >
                        <Code2 className="w-3.5 h-3.5" /> + স্টাইল্ড HTML সেকশন
                      </button>
                    </div>
                  </div>

                  {form.chaptersJson.length === 0 ? (
                    <div className="p-8 text-center rounded-xl border border-dashed border-stone-300 dark:border-stone-700 text-stone-500 space-y-2">
                      <p className="font-medium">এখনো কোনো কাস্টম সেকশন যুক্ত হয়নি।</p>
                      <p className="text-[11px]">
                        উপরের বাটন থেকে নতুন অধ্যায় বা স্টাইল করা HTML সেকশন যোগ করুন।
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {form.chaptersJson.map((ch, idx) => {
                        const showPreview = Boolean(previewHtmlIds[ch.id]);
                        return (
                          <div
                            key={ch.id || idx}
                            className="p-4 sm:p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FAF8F4] dark:bg-[#131A17] space-y-3.5"
                          >
                            {/* Section Toolbar */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-stone-800">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-[#14532D] text-white font-mono text-[11px] font-bold">
                                  #{idx + 1}
                                </span>
                                <select
                                  value={ch.sectionStyle || 'editorial'}
                                  onChange={(e) => updateSection(idx, { sectionStyle: e.target.value })}
                                  className="px-2.5 py-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C] text-xs font-medium"
                                >
                                  <option value="editorial">সাধারণ অধ্যায় (Editorial)</option>
                                  <option value="highlight_card">হাইলাইট কার্ড (Highlight Card)</option>
                                  <option value="timeline_note">বর্ডার নোট (Timeline Note)</option>
                                  <option value="fact_grid">তথ্য বক্স (Fact Card)</option>
                                  <option value="custom_html">কাস্টম HTML ব্লক (Custom HTML)</option>
                                </select>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => moveSection(idx, -1)}
                                  className="p-1.5 rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C] disabled:opacity-40 cursor-pointer"
                                  title="উপরে নিন"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === form.chaptersJson.length - 1}
                                  onClick={() => moveSection(idx, 1)}
                                  className="p-1.5 rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C] disabled:opacity-40 cursor-pointer"
                                  title="নিচে নিন"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateSection(idx, { visible: ch.visible === false })}
                                  className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] cursor-pointer ${
                                    ch.visible === false
                                      ? 'border-amber-400 text-amber-700 bg-amber-50 dark:bg-amber-950/30'
                                      : 'border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]'
                                  }`}
                                >
                                  {ch.visible === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                  {ch.visible === false ? 'লুকানো' : 'দৃশ্যমান'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeSection(idx)}
                                  className="p-1.5 rounded border border-red-300 text-red-700 bg-white dark:bg-[#171F1C] cursor-pointer"
                                  title="সেকশন মুছুন"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Section Titles */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                placeholder="সেকশন শিরোনাম (বাংলা)"
                                value={ch.titleBn}
                                onChange={(e) => updateSection(idx, { titleBn: e.target.value })}
                                className="px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
                              />
                              <input
                                type="text"
                                placeholder="Section Heading (English)"
                                value={ch.titleEn}
                                onChange={(e) => updateSection(idx, { titleEn: e.target.value })}
                                className="px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
                              />
                            </div>

                            {/* Plain Text Content (Optional) */}
                            <textarea
                              rows={2}
                              placeholder="সাধারণ টেক্সট বিবরণ (ঐচ্ছিক — নিচে স্টাইল্ড HTML কোডও দিতে পারবেন)"
                              value={ch.contentBn}
                              onChange={(e) => updateSection(idx, { contentBn: e.target.value })}
                              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
                            />

                            {/* Styled HTML Code Editor + Snippets + Live Preview */}
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <label className="font-semibold flex items-center gap-1.5 text-[#14532D] dark:text-[#D4AF6A]">
                                  <Code2 className="w-3.5 h-3.5" />
                                  স্টাইল্ড HTML কোড (Safe HTML + Inline CSS / Tailwind Classes)
                                </label>
                                <div className="flex items-center gap-2">
                                  <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C] text-[11px] font-medium cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-800">
                                    <Upload className="w-3 h-3" />
                                    {uploadingSectionIdx === idx ? 'আপলোড হচ্ছে...' : 'HTML-এ ছবি যোগ'}
                                    <input
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp,image/gif"
                                      className="hidden"
                                      onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        e.target.value = '';
                                        if (f) void handleSectionHtmlImageUpload(idx, f);
                                      }}
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewHtmlIds((prev) => ({ ...prev, [ch.id]: !prev[ch.id] }))
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#14532D] text-white text-[11px] font-semibold cursor-pointer"
                                  >
                                    {showPreview ? <Code2 className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                    {showPreview ? 'কোড দেখুন' : 'লাইভ প্রিভিউ'}
                                  </button>
                                </div>
                              </div>

                              {/* Quick Insertable Styled HTML Templates */}
                              {!showPreview && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[11px] text-stone-500 inline-flex items-center gap-1 me-1">
                                    <Sparkles className="w-3 h-3 text-[#A17A2F]" /> রেডি টেমপ্লেট:
                                  </span>
                                  {HTML_TEMPLATES.map((tpl) => (
                                    <button
                                      key={tpl.label}
                                      type="button"
                                      onClick={() =>
                                        updateSection(idx, {
                                          htmlContent: `${ch.htmlContent ? `${ch.htmlContent}\n` : ''}${tpl.html}`,
                                        })
                                      }
                                      className="px-2 py-1 text-[11px] rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C] hover:border-[#14532D] cursor-pointer"
                                    >
                                      + {tpl.label}
                                    </button>
                                  ))}
                                </div>
                              )}

                              {showPreview ? (
                                <div className="p-4 rounded-xl border border-[#14532D]/30 bg-white dark:bg-[#171F1C]">
                                  <div className="text-[10px] uppercase tracking-wider text-stone-400 mb-2">
                                    লাইভ নিরাপদ HTML প্রিভিউ
                                  </div>
                                  {ch.htmlContent ? (
                                    <div
                                      className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed space-y-3"
                                      dangerouslySetInnerHTML={{
                                        __html: sanitizeAdminHtml(ch.htmlContent),
                                      }}
                                    />
                                  ) : (
                                    <p className="text-xs text-stone-400">কোনো HTML কোড লেখা হয়নি।</p>
                                  )}
                                </div>
                              ) : (
                                <textarea
                                  rows={6}
                                  placeholder='<div style="background:#F3EFE6;padding:16px;border-radius:12px;">...</div>'
                                  value={ch.htmlContent || ''}
                                  onChange={(e) => updateSection(idx, { htmlContent: e.target.value })}
                                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-[#111715] text-emerald-100 font-mono text-[12px] leading-relaxed"
                                  spellCheck={false}
                                />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Persistent Save Footer */}
              <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-stone-500">
                  সংরক্ষণ করার সাথে সাথেই ওয়েবসাইটের পাবলিক পেজে পরিবর্তনগুলো হালনাগাদ হয়ে যাবে।
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMode('list')}
                    className="px-4 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 font-semibold cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    {saving
                      ? 'সংরক্ষণ হচ্ছে...'
                      : mode === 'create'
                        ? 'নতুন স্থাপনা প্রকাশ করুন'
                        : 'সকল পরিবর্তন সংরক্ষণ করুন'}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* SUB-TAB 4: HISTORICAL ROADMAP TIMELINE CRUD */
            <div className="p-5 sm:p-6 space-y-5 text-xs">
              <h3 className="text-sm font-bold">
                ঐতিহাসিক রোডম্যাপ ও সময়রেখা ({placeTimeline.length}টি মাইলফলক)
              </h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!form.id) return;
                  try {
                    await authedFetch(`/api/admin/places/${form.id}/timeline`, {
                      method: 'POST',
                      body: JSON.stringify({
                        ...newTimelineEvent,
                        sortOrder: Number(newTimelineEvent.sortOrder) || placeTimeline.length + 1,
                      }),
                    });
                    invalidateClientCache();
                    onFlash('নতুন টাইমলাইন মাইলফলক যুক্ত হয়েছে।');
                    setNewTimelineEvent({
                      yearLabel: '',
                      sortOrder: String(placeTimeline.length + 2),
                      periodLabelBn: '',
                      periodLabelEn: '',
                      titleBn: '',
                      titleEn: '',
                      descriptionBn: '',
                      descriptionEn: '',
                      sourceReference: '',
                      isMajorMilestone: true,
                    });
                    await loadTimeline(form.id);
                  } catch (err: any) {
                    onFlash(err.message, true);
                  }
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#FAF8F4] dark:bg-[#131A17] border border-stone-200 dark:border-stone-800"
              >
                <input
                  required
                  placeholder="বছর / সময়কাল (e.g. 1459 CE)"
                  value={newTimelineEvent.yearLabel}
                  onChange={(e) => setNewTimelineEvent({ ...newTimelineEvent, yearLabel: e.target.value })}
                  className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-[#171F1C]"
                />
                <input
                  required
                  placeholder="বাংলা শিরোনাম *"
                  value={newTimelineEvent.titleBn}
                  onChange={(e) => setNewTimelineEvent({ ...newTimelineEvent, titleBn: e.target.value })}
                  className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-[#171F1C]"
                />
                <input
                  required
                  placeholder="English Title *"
                  value={newTimelineEvent.titleEn}
                  onChange={(e) => setNewTimelineEvent({ ...newTimelineEvent, titleEn: e.target.value })}
                  className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-[#171F1C]"
                />
                <input
                  placeholder="যুগ (বাংলা)"
                  value={newTimelineEvent.periodLabelBn}
                  onChange={(e) => setNewTimelineEvent({ ...newTimelineEvent, periodLabelBn: e.target.value })}
                  className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-[#171F1C]"
                />
                <input
                  placeholder="সূত্র (Source Reference)"
                  value={newTimelineEvent.sourceReference}
                  onChange={(e) => setNewTimelineEvent({ ...newTimelineEvent, sourceReference: e.target.value })}
                  className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-[#171F1C]"
                />
                <input
                  type="number"
                  placeholder="ক্রম (Sort Order)"
                  value={newTimelineEvent.sortOrder}
                  onChange={(e) => setNewTimelineEvent({ ...newTimelineEvent, sortOrder: e.target.value })}
                  className="px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-[#171F1C]"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="বাংলা বিবরণ *"
                  value={newTimelineEvent.descriptionBn}
                  onChange={(e) => setNewTimelineEvent({ ...newTimelineEvent, descriptionBn: e.target.value })}
                  className="sm:col-span-3 px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-[#171F1C]"
                />
                <div className="sm:col-span-3 flex items-center justify-between">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newTimelineEvent.isMajorMilestone}
                      onChange={(e) =>
                        setNewTimelineEvent({ ...newTimelineEvent, isMajorMilestone: e.target.checked })
                      }
                    />
                    প্রধান মাইলফলক (Major Milestone)
                  </label>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#14532D] text-white font-semibold rounded-lg cursor-pointer"
                  >
                    মাইলফলক যুক্ত করুন
                  </button>
                </div>
              </form>

              <div className="divide-y divide-stone-100 dark:divide-stone-800">
                {placeTimeline.map((ev) => (
                  <div key={ev.id} className="py-2.5 flex items-start justify-between gap-3">
                    <div>
                      <div className="font-bold">
                        <span className="font-mono-num text-[#14532D] dark:text-[#D4AF6A] me-2">
                          #{ev.sortOrder} · {ev.yearLabel}
                        </span>
                        {ev.titleBn} ({ev.titleEn})
                      </div>
                      <p className="text-stone-600 dark:text-stone-400 mt-0.5">{ev.descriptionBn}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!form.id) return;
                        await authedFetch(`/api/admin/places/timeline/${ev.id}`, { method: 'DELETE' });
                        invalidateClientCache();
                        onFlash('মাইলফলক মুছে ফেলা হয়েছে।');
                        await loadTimeline(form.id);
                      }}
                      className="text-red-700 hover:underline shrink-0 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> মুছুন
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
