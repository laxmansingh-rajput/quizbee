import React from 'react';

const SectionHeader = ({ title, description, className = '', align = 'start' }) => {
  const alignClass =
    align === 'center'
      ? 'text-center items-center'
      : 'text-start items-start';

  return (
    <div className={`flex flex-col gap-2 ${alignClass} ${className}`}>
      <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">
        {title}
      </h1>
      {description && (
        <p className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;
