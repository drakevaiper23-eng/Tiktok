import React from 'react';

export const CoinIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#F5A623" />
    <circle cx="12" cy="12" r="8.8" fill="#FFD130" stroke="#E08E11" strokeWidth="0.9" />
    <path
      d="M13.5 7.2V13.4C13.5 14.95 12.25 16.2 10.7 16.2C9.15 16.2 7.9 14.95 7.9 13.4C7.9 11.85 9.15 10.6 10.7 10.6C11.02 10.6 11.33 10.66 11.62 10.76V12.52C11.36 12.37 11.04 12.28 10.7 12.28C10.08 12.28 9.58 12.78 9.58 13.4C9.58 14.02 10.08 14.52 10.7 14.52C11.32 14.52 11.82 14.02 11.82 13.4V7.2H13.5Z"
      fill="#B86B00"
    />
    <path
      d="M13.5 7.2C13.68 8.65 14.78 9.76 16.22 9.96V11.65C15.16 11.55 14.2 11.12 13.5 10.45V7.2Z"
      fill="#B86B00"
    />
    <path
      d="M13.15 7V13.15C13.15 14.7 11.9 15.95 10.35 15.95C8.8 15.95 7.55 14.7 7.55 13.15C7.55 11.6 8.8 10.35 10.35 10.35C10.67 10.35 10.98 10.41 11.27 10.51V12.27C11.01 12.12 10.69 12.03 10.35 12.03C9.73 12.03 9.23 12.53 9.23 13.15C9.23 13.77 9.73 14.27 10.35 14.27C10.97 14.27 11.47 13.77 11.47 13.15V7H13.15ZM13.15 7C13.33 8.45 14.43 9.56 15.87 9.76V11.45C14.81 11.35 13.85 10.92 13.15 10.25V7Z"
      fill="#FFFFFF"
      fillOpacity="0.92"
    />
  </svg>
);

export const CustomCoinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <circle cx="9.5" cy="9.5" r="5" fill="#F5A623" stroke="#E08E11" strokeWidth="1" />
    <circle cx="9.5" cy="9.5" r="3.2" fill="#FFD130" />
    <rect x="13" y="13" width="6.5" height="2" rx="1" fill="#F5A623" />
    <rect x="13" y="16.2" width="4.5" height="2" rx="1" fill="#F5A623" />
    <circle cx="7.5" cy="17.2" r="2.2" fill="#FFD130" stroke="#E08E11" strokeWidth="0.8" />
    <rect x="16" y="7" width="3.5" height="2" rx="1" fill="#F5A623" opacity="0.7" />
  </svg>
);

export const InviteCoinsIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
    <path
      d="M29 10L32 7M35 15L39 14M20 9L18 6"
      stroke="#FFB800"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <circle cx="34" cy="22" r="1.8" fill="#FE2C55" />
    <circle cx="15" cy="17" r="1.6" fill="#25F4EE" />
    <path d="M31 28L34 30" stroke="#FE2C55" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="27" cy="24" rx="9" ry="9" transform="rotate(-12 27 24)" fill="#F59E0B" />
    <ellipse cx="27" cy="24" rx="7" ry="7" transform="rotate(-12 27 24)" fill="#FFD130" />
    <text x="27" y="28" textAnchor="middle" fill="#B45309" fontSize="10" fontWeight="800">
      $
    </text>
    <ellipse cx="20" cy="30" rx="9.5" ry="9.5" fill="#EA8E08" />
    <ellipse cx="20" cy="29.5" rx="8.8" ry="8.8" fill="#F5A623" />
    <ellipse cx="20" cy="29.5" rx="6.8" ry="6.8" fill="#FFE066" />
    <circle cx="19" cy="26.5" r="1.1" fill="#FFFFFF" opacity="0.8" />
    <path
      d="M21 25.5V31.5C21 32.6 20.1 33.5 19 33.5C17.9 33.5 17 32.6 17 31.5C17 30.4 17.9 29.5 19 29.5"
      stroke="#B45309"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

export const TikTokCircleIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
    <circle cx="20" cy="20" r="20" fill="#161823" />
    <path
      d="M26.5 15.6C25.1 15.3 23.9 14.4 23.3 13.1C23 12.6 22.9 12 22.9 11.4H19.7V23.9C19.7 25.4 18.5 26.6 17 26.6C15.5 26.6 14.3 25.4 14.3 23.9C14.3 22.4 15.5 21.2 17 21.2C17.3 21.2 17.6 21.3 17.9 21.4V18.1C17.6 18.1 17.3 18 17 18C13.7 18 11.1 20.7 11.1 23.9C11.1 27.1 13.7 29.8 17 29.8C20.3 29.8 22.9 27.1 22.9 23.9V17.4C24.1 18.3 25.6 18.8 27.2 18.8V15.7C27 15.7 26.7 15.6 26.5 15.6Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const TikTokLoader: React.FC = () => (
  <div className="relative w-12 h-8 flex items-center justify-center" role="status" aria-label="Loading">
    <span className="tt-dot-cyan absolute w-4 h-4 rounded-full bg-[#25f4ee] mix-blend-multiply" />
    <span className="tt-dot-pink absolute w-4 h-4 rounded-full bg-[#fe2c55] mix-blend-multiply" />
  </div>
);

export const HistoryRefreshIcon: React.FC<{ className?: string }> = ({
  className = 'w-[21px] h-[21px]',
}) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l3 2" />
  </svg>
);

export const HexSettingsIcon: React.FC<{ className?: string }> = ({
  className = 'w-[21px] h-[21px]',
}) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 2L20.5 7V17L12 22L3.5 17V7L12 2Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
