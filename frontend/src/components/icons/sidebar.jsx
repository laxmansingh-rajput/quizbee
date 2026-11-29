import React from 'react';
import Icon from './Icon';

export const HomeIcon = (props) => (
  <Icon {...props}>
    <path d="M4 10.5 12 4l8 6.5" />
    <path d="M6 10.5V19a1.5 1.5 0 0 0 1.5 1.5H16.5A1.5 1.5 0 0 0 18 19v-8.5" />
    <path d="M10 20.5v-5.5h4V20.5" />
  </Icon>
);

export const CreateIcon = (props) => (
  <Icon {...props}>
    <path d="M12 20h8.5" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </Icon>
);

export const JoinIcon = (props) => (
  <Icon {...props}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </Icon>
);

export const PracticeIcon = (props) => (
  <Icon {...props}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
    <path d="M8 7h8" />
    <path d="M8 11h6" />
  </Icon>
);

export const CompeteIcon = (props) => (
  <Icon {...props}>
    <path d="M8 21h8" />
    <path d="M12 17v4" />
    <path d="M7 4h10" />
    <path d="M17 4v3a5 5 0 0 1-10 0V4" />
    <path d="M5 4H3v3a4 4 0 0 0 4 4" />
    <path d="M19 4h2v3a4 4 0 0 1-4 4" />
  </Icon>
);

export const CreationsIcon = (props) => (
  <Icon {...props}>
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2Z" />
    <path d="M10 11h6" />
    <path d="M10 15h4" />
  </Icon>
);

export const FaqIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 0 1 4.2-1.8c1 .6 1.3 1.8.8 2.8-.6 1.2-2 1.4-2 3.2" />
    <circle cx="12" cy="17.2" r="0.75" fill="currentColor" stroke="none" />
  </Icon>
);
