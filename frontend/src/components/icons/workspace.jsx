import React from 'react';
import Icon from './Icon';

export const SingleChoiceIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none" />
  </Icon>
);

export const MultipleChoiceIcon = (props) => (
  <Icon {...props}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
    <path d="M5 7.5 6.5 9 9.5 6" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
    <path d="M15 7.5 16.5 9 19.5 6" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
  </Icon>
);

export const ViewIcon = (props) => (
  <Icon {...props}>
    <path d="M2.5 12s3.8-7 9.5-7 9.5 7 9.5 7-3.8 7-9.5 7-9.5-7-9.5-7Z" />
    <circle cx="12" cy="12" r="2.75" />
  </Icon>
);

export const DeleteIcon = (props) => (
  <Icon {...props}>
    <path d="M4 7h16" />
    <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" />
    <path d="M6 7l.8 11.2A1.5 1.5 0 0 0 8.3 19.5h7.4a1.5 1.5 0 0 0 1.5-1.3L18 7" />
    <path d="M10 11v5.5" />
    <path d="M14 11v5.5" />
  </Icon>
);

export const ShareIcon = (props) => (
  <Icon {...props}>
    <circle cx="18" cy="5.5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="18.5" r="2.5" />
    <path d="M8.2 10.7 15.8 6.8" />
    <path d="M8.2 13.3 15.8 17.2" />
  </Icon>
);

export const SaveIcon = (props) => (
  <Icon {...props}>
    <path d="M5 5h11l3 3v11.5A1.5 1.5 0 0 1 17.5 20h-11A1.5 1.5 0 0 1 5 18.5V5.5A.5.5 0 0 1 5.5 5H5Z" />
    <path d="M8 5v5h8V5" />
    <path d="M8 16h8" />
  </Icon>
);
