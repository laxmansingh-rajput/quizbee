import React from 'react';

export const JoinIllustration = ({ className = 'h-28 w-28' }) => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect x="8" y="8" width="80" height="80" rx="20" fill="var(--accent)" />
    <rect
      x="24"
      y="32"
      width="48"
      height="32"
      rx="8"
      stroke="var(--primary)"
      strokeWidth="2"
    />
    <path
      d="M32 48h8M32 54h12"
      stroke="var(--muted-foreground)"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="58" cy="48" r="10" fill="var(--primary)" fillOpacity="0.15" stroke="var(--primary)" strokeWidth="1.75" />
    <path
      d="M54 48h8M58 44v8"
      stroke="var(--primary)"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M36 24h24M48 24v-4"
      stroke="var(--chart-2)"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
);
