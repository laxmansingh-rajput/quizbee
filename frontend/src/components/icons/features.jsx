import React from 'react';
import { IllustrationFrame, STROKE } from './shared';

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

export const FeatureCreateHostIcon = ({ className = 'h-20 w-20' }) => (
  <IllustrationFrame className={className}>
    <rect x="24" y="22" width="32" height="40" rx="4" stroke="var(--primary)" strokeWidth={s} />
    <path d="M24 30h32" stroke="var(--primary)" strokeWidth={s} />
    <path d="M30 38h20M30 44h16M30 50h18" stroke="var(--primary)" strokeWidth={s2} strokeLinecap="round" />
    <rect x="30" y="36" width="4" height="4" rx="0.75" stroke="var(--chart-2)" strokeWidth={s2} />
    <path d="M31.2 38.2 32.4 39.4 34.2 37.2" stroke="var(--chart-2)" strokeWidth={s2} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="54" cy="28" r="6" fill="var(--primary)" fillOpacity="0.12" stroke="var(--primary)" strokeWidth={s2} />
    <path d="M52 28h4M54 26v4" stroke="var(--primary)" strokeWidth={s2} strokeLinecap="round" />
  </IllustrationFrame>
);

export const FeatureAiIcon = ({ className = 'h-20 w-20' }) => (
  <IllustrationFrame className={className}>
    <path d="M28 52 48 32" stroke="var(--primary)" strokeWidth={s} strokeLinecap="round" />
    <path d="M48 32l4-4" stroke="var(--primary)" strokeWidth={s2} strokeLinecap="round" />
    {sparkle(54, 24, 4.5)}
    {sparkle(34, 28, 3, 'var(--chart-2)')}
    {sparkle(58, 42, 2.8, 'var(--chart-2)')}
    {sparkle(42, 22, 2.2, 'var(--chart-2)')}
  </IllustrationFrame>
);

export const FeaturePracticeIcon = ({ className = 'h-20 w-20' }) => (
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

export const FeatureResultsIcon = ({ className = 'h-20 w-20' }) => (
  <IllustrationFrame className={className}>
    <path d="M22 54h36" stroke="var(--primary)" strokeWidth={s} strokeLinecap="round" />
    <path
      d="M26 54V42M34 54V34M42 54V38M50 54V28"
      stroke="var(--primary)"
      strokeWidth={s}
      strokeLinecap="round"
    />
    <path
      d="M26 42 34 34 42 38 50 28"
      stroke="var(--chart-2)"
      strokeWidth={s2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="26" cy="42" r="2.25" fill="var(--primary)" />
    <circle cx="34" cy="34" r="2.25" fill="var(--primary)" />
    <circle cx="42" cy="38" r="2.25" fill="var(--primary)" />
    <circle cx="50" cy="28" r="2.25" fill="var(--chart-2)" />
    <rect x="52" y="22" width="10" height="10" rx="2.5" fill="var(--primary)" fillOpacity="0.12" stroke="var(--primary)" strokeWidth={s2} />
    <path d="M55 28h4M57 26v4" stroke="var(--primary)" strokeWidth={s2} strokeLinecap="round" />
  </IllustrationFrame>
);
