import React from 'react';
import { CardIllustrationFrame, STROKE } from './shared';

const s = STROKE.md;
const s2 = STROKE.sm;

const sparkle = (cx, cy, r, color = 'var(--primary)') => (
  <path
    key={`${cx}-${cy}`}
    d={`M${cx} ${cy - r} ${cx + r * 0.35} ${cy - r * 0.35} ${cx + r} ${cy} ${cx + r * 0.35} ${cy + r * 0.35} ${cx} ${cy + r} ${cx - r * 0.35} ${cy + r * 0.35} ${cx - r} ${cy} ${cx - r * 0.35} ${cy - r * 0.35} ${cx} ${cy - r}Z`}
    fill={color}
    fillOpacity="0.18"
    stroke={color}
    strokeWidth={s2}
    strokeLinejoin="round"
  />
);

export const CreateQuizIcon = ({ className = 'h-24 w-24' }) => (
  <CardIllustrationFrame className={className}>
    <rect x="30" y="22" width="36" height="46" rx="5" stroke="var(--primary)" strokeWidth={s} />
    <path d="M30 30h36" stroke="var(--primary)" strokeWidth={s} />
    <path d="M38 40h20M38 48h16M38 56h18" stroke="var(--primary)" strokeWidth={s2} strokeLinecap="round" />
    <rect x="38" y="38" width="5" height="5" rx="1" stroke="var(--chart-2)" strokeWidth={s2} />
    <path d="M39.5 40.5 41.5 42.5 44 39" stroke="var(--chart-2)" strokeWidth={s2} strokeLinecap="round" strokeLinejoin="round" />
    <rect x="38" y="46" width="5" height="5" rx="1" stroke="var(--primary)" strokeWidth={s2} strokeOpacity="0.45" />
    <rect x="38" y="54" width="5" height="5" rx="1" stroke="var(--primary)" strokeWidth={s2} strokeOpacity="0.45" />
  </CardIllustrationFrame>
);

export const CreateAiIcon = ({ className = 'h-24 w-24' }) => (
  <CardIllustrationFrame className={className}>
    <path d="M32 64 56 40" stroke="var(--primary)" strokeWidth={s} strokeLinecap="round" />
    <path d="M56 40l6-6" stroke="var(--primary)" strokeWidth={s2} strokeLinecap="round" />
    {sparkle(62, 30, 5)}
    {sparkle(38, 34, 3.5, 'var(--chart-2)')}
    {sparkle(66, 50, 3, 'var(--chart-2)')}
    {sparkle(48, 28, 2.5, 'var(--chart-2)')}
  </CardIllustrationFrame>
);

export const CreatePracticeIcon = ({ className = 'h-24 w-24' }) => (
  <CardIllustrationFrame className={className}>
    <circle cx="48" cy="48" r="16" stroke="var(--primary)" strokeWidth={s} />
    <circle cx="48" cy="48" r="9" stroke="var(--primary)" strokeWidth={s2} />
    <circle cx="48" cy="48" r="3" fill="var(--primary)" />
    <path
      d="M48 32v6M48 58v6M32 48h6M58 48h6"
      stroke="var(--chart-2)"
      strokeWidth={s2}
      strokeLinecap="round"
    />
    <path d="M62 34l-8 8" stroke="var(--primary)" strokeWidth={s} strokeLinecap="round" />
    <path d="M62 34h-6M62 34v6" stroke="var(--primary)" strokeWidth={s2} strokeLinecap="round" strokeLinejoin="round" />
  </CardIllustrationFrame>
);
