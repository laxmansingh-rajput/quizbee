import React, { useState } from 'react';
import Icon from './icons/Icon';

const ChevronIcon = ({ className = '' }) => (
  <Icon size={18} className={`shrink-0 text-muted-foreground transition-transform duration-300 ${className}`}>
    <path d="M6 9l6 6 6-6" />
  </Icon>
);

export const FaqAccordionItem = ({ question, answer, isOpen, onToggle }) => (
  <div className="rounded-xl border border-border bg-card shadow-soft overflow-hidden transition-shadow duration-300 hover:shadow-card">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="w-full flex items-center justify-between gap-4 p-4 md:p-5 text-left cursor-pointer bg-transparent border-0 text-foreground hover:bg-secondary/30 transition-colors duration-200"
    >
      <span className="text-sm md:text-base font-semibold leading-snug">{question}</span>
      <ChevronIcon className={isOpen ? 'rotate-180 text-primary' : ''} />
    </button>

    <div
      className={`grid transition-all duration-300 ease-in-out ${
        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
    >
      <div className="overflow-hidden">
        <p className="px-4 md:px-5 pb-4 md:pb-5 text-sm md:text-base text-muted-foreground leading-relaxed border-t border-border/60 pt-4">
          {answer}
        </p>
      </div>
    </div>
  </div>
);

const FaqAccordion = ({ items }) => {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div className="flex flex-col gap-3 md:gap-4">
      {items.map((item, index) => (
        <FaqAccordionItem
          key={item.question}
          question={item.question}
          answer={item.answer}
          isOpen={openIndex === index}
          onToggle={() => setOpenIndex(openIndex === index ? null : index)}
        />
      ))}
    </div>
  );
};

export default FaqAccordion;
