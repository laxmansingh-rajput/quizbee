import React from 'react';
import { IllustrationFrame, STROKE } from './shared';

const s = STROKE.md;
const s2 = STROKE.sm;

export const PracticeModeIllustration = ({ className = 'h-24 w-24' }) => (
  <IllustrationFrame className={className}>
    <path
      d="M22 34h36l-4 8H26l-4-8Z"
      stroke="var(--primary)"
      strokeWidth={s}
      strokeLinejoin="round"
    />
    <path d="M28 42v12" stroke="var(--primary)" strokeWidth={s2} strokeLinecap="round" />
    <path d="M52 42v12" stroke="var(--primary)" strokeWidth={s2} strokeLinecap="round" />
    <path
      d="M24 54h32c2 0 3 1.2 3 3v2H21v-2c0-1.8 1-3 3-3Z"
      stroke="var(--primary)"
      strokeWidth={s}
      strokeLinejoin="round"
    />
    <circle cx="40" cy="30" r="2.5" fill="var(--chart-2)" fillOpacity="0.35" />
    <path d="M37.5 30h5" stroke="var(--chart-2)" strokeWidth={s2} strokeLinecap="round" />
  </IllustrationFrame>
);

export const CompeteModeIllustration = ({ className = 'h-24 w-24' }) => (
  <IllustrationFrame className={className}>
    <path d="M28 54h24" stroke="var(--primary)" strokeWidth={s} strokeLinecap="round" />
    <path d="M40 50v4" stroke="var(--primary)" strokeWidth={s2} strokeLinecap="round" />
    <path d="M30 26h20" stroke="var(--primary)" strokeWidth={s} strokeLinecap="round" />
    <path d="M50 26v5a10 10 0 0 1-20 0v-5" stroke="var(--primary)" strokeWidth={s} />
    <path d="M26 26H22v4a6 6 0 0 0 4 5.5" stroke="var(--chart-2)" strokeWidth={s2} strokeLinecap="round" />
    <path d="M54 26h4v4a6 6 0 0 1-4 5.5" stroke="var(--chart-2)" strokeWidth={s2} strokeLinecap="round" />
    <circle cx="40" cy="22" r="3" fill="var(--primary)" fillOpacity="0.2" stroke="var(--primary)" strokeWidth={s2} />
  </IllustrationFrame>
);
