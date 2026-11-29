import React from 'react';

export const STROKE = {
  sm: 1.75,
  md: 2,
};

export const IllustrationFrame = ({
  children,
  className = '',
  viewBox = '0 0 80 80',
  pad = 4,
  radius = 18,
}) => (
  <svg viewBox={viewBox} fill="none" className={className} aria-hidden="true">
    <rect
      x={pad}
      y={pad}
      width={80 - pad * 2}
      height={80 - pad * 2}
      rx={radius}
      fill="var(--accent)"
    />
    {children}
  </svg>
);

export const CardIllustrationFrame = ({ children, className = '' }) => (
  <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
    <rect x="8" y="8" width="80" height="80" rx="20" fill="var(--accent)" />
    {children}
  </svg>
);
