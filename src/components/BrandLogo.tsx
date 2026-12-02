import React from 'react';

interface BrandLogoProps {
  showSubtitle?: boolean;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  showSubtitle = false,
  subtitle = 'Personal Finance Manager',
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const titleClass =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-[21px]';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className={`${iconSize} shrink-0 flex items-center justify-center`}>
        <svg viewBox="0 0 44 44" fill="none" className="w-full h-full drop-shadow-sm">
          <defs>
            <linearGradient id="finoraRibbonTop" x1="6" y1="6" x2="38" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
            <linearGradient id="finoraRibbonStem" x1="8" y1="12" x2="22" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <path
            d="M11 8.5C11 6.567 12.567 5 14.5 5H34.5C36.433 5 38 6.567 38 8.5C38 10.433 36.433 12 34.5 12H18V20H30.5C32.433 20 34 21.567 34 23.5C34 25.433 32.433 27 30.5 27H18V35.5C18 37.433 16.433 39 14.5 39C12.567 39 11 37.433 11 35.5V8.5Z"
            fill="url(#finoraRibbonStem)"
          />
          <path
            d="M11 8.5C11 6.567 12.567 5 14.5 5H34.5C36.433 5 38 6.567 38 8.5C38 10.433 36.433 12 34.5 12H14.5C12.567 12 11 10.433 11 8.5Z"
            fill="url(#finoraRibbonTop)"
          />
        </svg>
      </div>
      <div className="min-w-0">
        <div className={`${titleClass} font-extrabold tracking-tight text-[#14213D] leading-none font-display`}>
          FINORA
        </div>
        {showSubtitle && (
          <div className="text-[11px] font-medium text-[#64748B] mt-0.5 truncate">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};
