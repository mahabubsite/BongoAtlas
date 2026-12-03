import React, { useState } from 'react';
import { getPersonalityDossier } from '../lib/personalityAssets';

interface PersonalityPortraitProps {
  slug: string;
  nameBn: string;
  nameEn: string;
  portraitImage?: string | null;
  lifespanBn?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PersonalityPortrait: React.FC<PersonalityPortraitProps> = ({
  slug,
  nameBn,
  nameEn,
  portraitImage,
  lifespanBn,
  size = 'md',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const dossier = getPersonalityDossier(slug, nameBn);
  const imageSrc = portraitImage || dossier.portraitImage || null;

  const sizeClasses =
    size === 'sm'
      ? 'w-14 h-16 rounded-lg'
      : size === 'lg'
      ? 'w-full aspect-[3/4] max-w-[280px] rounded-2xl'
      : 'w-20 h-24 sm:w-24 sm:h-28 rounded-xl';

  if (imageSrc && !imgError) {
    return (
      <div
        className={`relative overflow-hidden shrink-0 border border-stone-300/80 dark:border-stone-700 bg-[#EFE9DD] dark:bg-[#1A2420] shadow-xs ${sizeClasses} ${className}`}
      >
        <img
          src={imageSrc}
          alt={`${nameBn} (${nameEn})`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-top"
        />
      </div>
    );
  }

  // Dignified Museum Archival Portrait Plate (SVG Engraving aesthetic for figures without oil portrait)
  return (
    <div
      className={`relative overflow-hidden shrink-0 border border-[#C59B48]/45 dark:border-[#C59B48]/35 bg-gradient-to-b from-[#F5EFE2] via-[#EBE2CE] to-[#DFD2B7] dark:from-[#1B2621] dark:via-[#151F1B] dark:to-[#101815] flex flex-col items-center justify-center text-center select-none ${sizeClasses} ${className}`}
      aria-label={`${nameBn} — Archival Portrait Plate`}
    >
      {/* Subtle museum inner frame */}
      <div className="absolute inset-1.5 rounded-[inherit] border border-[#A17A2F]/35 pointer-events-none" />
      <div
        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold text-white shadow-xs"
        style={{
          backgroundColor: dossier.accentColor,
          width: size === 'sm' ? '2rem' : size === 'lg' ? '5.25rem' : '2.75rem',
          height: size === 'sm' ? '2rem' : size === 'lg' ? '5.25rem' : '2.75rem',
          fontSize: size === 'sm' ? '0.95rem' : size === 'lg' ? '2.25rem' : '1.25rem',
        }}
      >
        {dossier.monogramBn}
      </div>
      {size === 'lg' && (
        <div className="mt-4 px-4">
          <div className="text-[11px] uppercase tracking-widest text-[#8C6825] dark:text-[#D4AF6A] font-semibold">
            Archival Biography Plate
          </div>
          <div className="text-sm font-bold text-stone-900 dark:text-stone-100 mt-1 line-clamp-2">{nameBn}</div>
          {lifespanBn && <div className="text-[11px] font-mono-num text-stone-600 dark:text-stone-400 mt-1">{lifespanBn}</div>}
        </div>
      )}
    </div>
  );
};
