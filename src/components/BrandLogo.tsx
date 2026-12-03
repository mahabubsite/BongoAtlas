import React from 'react';

export const BONGOATLAS_LOGO_LIGHT = '/assets/aistudio/Lgoo_7dfd3233.png';
export const BONGOATLAS_LOGO_DARK = '/assets/aistudio/Lgoo_white_424c78f4.png';

interface BrandLogoProps {
  className?: string;
  alt?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'h-9 sm:h-10 w-auto object-contain',
  alt = 'BongoAtlas',
}) => (
  <span className="inline-flex items-center shrink-0 select-none">
    <img
      src={BONGOATLAS_LOGO_LIGHT}
      alt={alt}
      decoding="async"
      className={`${className} block dark:hidden`}
    />
    <img
      src={BONGOATLAS_LOGO_DARK}
      alt={alt}
      decoding="async"
      className={`${className} hidden dark:block`}
    />
  </span>
);
