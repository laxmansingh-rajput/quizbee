import React from 'react';

const Icon = ({ children, className = '', size = 24, viewBox = '0 0 24 24', ...props }) => (
  <svg
    viewBox={viewBox}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    {children}
  </svg>
);

export default Icon;
