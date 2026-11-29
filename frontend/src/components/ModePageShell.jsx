import React from 'react';
import Layout from './Layout';
import SectionHeader from './SectionHeader';
import { useAppearance } from '../context/AppearanceContext';

const ModePageShell = ({
  curr,
  title,
  description,
  icon: Icon,
  highlights = [],
  statusLabel = 'Coming Soon',
  statusDescription,
}) => {
  const { show } = useAppearance();

  return (
    <Layout curr={curr} flexCenter={false} ptClass="pt-20">
      <div
        className={
          'w-full max-w-3xl mx-auto px-5 pb-12 ' + (show !== 'show' ? 'max-[900px]:w-full' : '')
        }
      >
        <SectionHeader title={title} description={description} className="mt-5 md:mt-8" />

        <div className="mt-8 md:mt-10 rounded-2xl border border-border bg-card p-6 md:p-8 shadow-card flex flex-col items-center gap-6 text-center">
          <Icon className="h-24 w-24 md:h-28 md:w-28" />
          <div className="flex flex-col gap-2 max-w-lg">
            <span className="inline-flex self-center items-center rounded-full bg-accent text-accent-foreground px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              {statusLabel}
            </span>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
              {statusDescription}
            </p>
          </div>
        </div>

        {highlights.length > 0 && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-border bg-card p-4 md:p-5 shadow-soft flex flex-col gap-2 text-start"
              >
                <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ModePageShell;
