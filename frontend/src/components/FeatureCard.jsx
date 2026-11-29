import React from 'react';

const FeatureCard = ({ title, description, icon: Icon, onClick }) => (
  <div
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    onClick={onClick}
    onKeyDown={
      onClick
        ? (e) => {
            if (e.key === 'Enter' || e.key === ' ') onClick(e);
          }
        : undefined
    }
    className={`flex flex-col bg-card border border-border rounded-2xl p-6 gap-4 w-full max-w-[17rem] min-h-[18rem] shadow-soft hover:shadow-card hover:-translate-y-1 transition-all duration-300 ease-out ${
      onClick ? 'cursor-pointer' : ''
    }`}
  >
    <h3 className="text-lg font-semibold text-foreground text-center leading-snug">
      {title}
    </h3>
    <div className="flex-1 flex items-center justify-center py-2">
      <Icon className="h-20 w-20" />
    </div>
    <p className="text-sm md:text-base text-muted-foreground text-center leading-relaxed">
      {description}
    </p>
  </div>
);

export default FeatureCard;
