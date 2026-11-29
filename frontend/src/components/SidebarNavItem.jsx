import React from 'react';

const SidebarNavItem = ({ icon: Icon, label, active, onClick }) => (
  <div className="relative p-2 rounded-md overflow-hidden">
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center px-3 justify-start gap-3 cursor-pointer relative z-10 bg-transparent border-0 text-left text-foreground"
    >
      <div
        className={`rounded-md transition-all duration-300 h-10 w-full absolute left-0 top-1/2 -translate-y-1/2 -z-10 ${
          active
            ? 'bg-accent border border-primary/30 shadow-soft'
            : 'group-hover:bg-secondary/60'
        }`}
      />
      <Icon
        size={22}
        className={`shrink-0 transition-all duration-300 z-20 ${
          active
            ? 'text-primary scale-110'
            : 'text-muted-foreground group-hover:text-foreground group-hover:scale-105'
        }`}
      />
      <span
        className={`z-20 font-medium transition-colors duration-300 ${
          active ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'
        }`}
      >
        {label}
      </span>
    </button>
  </div>
);

export default SidebarNavItem;
