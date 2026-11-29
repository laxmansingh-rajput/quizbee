import React from 'react';

const CreateOptionCard = ({ title, description, icon: Icon, buttonLabel, onClick, className = '' }) => (
  <div className={`group flex flex-col bg-card border border-border rounded-2xl p-6 md:p-8 gap-5 w-full max-w-sm shadow-soft hover:shadow-lift hover:-translate-y-1.5 transition-all duration-300 ease-out ${className}`}>
    <div className="flex items-center justify-center py-3">
      <Icon className="h-24 w-24 transition-transform duration-300 group-hover:scale-105" />
    </div>

    <div className="flex flex-col gap-2 text-center">
      <h3 className="text-xl font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed min-h-[2.75rem]">
        {description}
      </p>
    </div>

    <button
      type="button"
      onClick={onClick}
      className="mt-auto w-full rounded-xl bg-primary text-primary-foreground font-semibold py-2.5 px-4 cursor-pointer hover:bg-primary/90 active:scale-[0.98] transition-all duration-200"
    >
      {buttonLabel}
    </button>
  </div>
);

export default CreateOptionCard;
