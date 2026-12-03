import React, { useState } from 'react';
import { Landmark } from 'lucide-react';

interface MediaImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  aspectClass?: string;
  caption?: string;
  priority?: boolean;
}

export const MediaImage: React.FC<MediaImageProps> = ({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  caption,
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#EFECE4] via-[#E5DFD2] to-[#D8CFC0] dark:from-[#1A2420] dark:via-[#16201C] dark:to-[#111916] flex flex-col items-center justify-center p-6 text-center ${aspectClass} ${className}`}
      >
        <Landmark className="w-8 h-8 text-[#14532D]/40 dark:text-[#C59B48]/50 mb-2" strokeWidth={1.5} />
        <span className="text-xs text-stone-600 dark:text-stone-400 max-w-[200px] leading-snug">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <figure className={`relative overflow-hidden bg-stone-200 dark:bg-stone-900 ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 ease-out"
      />
      {caption && (
        <figcaption className="text-xs text-stone-500 dark:text-stone-400 italic mt-2">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
