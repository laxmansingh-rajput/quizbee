import React from 'react';

const Questions = ({ totalQuestion, currQuestion, setcurrQuestion, questionDetails = {} }) => {
  const colorSelection = (element, i) => {
    const isCurrent = i + 1 === currQuestion;
    if (isCurrent) {
      return ' bg-primary text-primary-foreground border-2 border-primary font-bold shadow-soft scale-105 ';
    } else if (element?.marked) {
      return ' bg-accent text-foreground border border-primary/40 font-semibold ';
    } else if (element?.attempted) {
      return ' bg-destructive text-destructive-foreground font-semibold ';
    } else if (element?.visited) {
      return ' bg-secondary border border-border text-foreground ';
    } else {
      return ' bg-muted border border-border/40 text-muted-foreground ';
    }
  };

  const questionHandler = (i) => {
    setcurrQuestion(i + 1);
  };

  return (
    <div className="h-full w-full flex flex-col justify-between gap-6 text-start">
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Question Palette
        </h3>
        <div className="flex flex-wrap gap-2.5 max-h-[48vh] overflow-y-auto pr-1">
          {Array.from({ length: totalQuestion }, (_, i) => {
            const element = questionDetails[i + 1] || {};
            return (
              <button
                key={i}
                type="button"
                className={
                  'h-9 w-9 rounded-xl cursor-pointer text-xs font-semibold flex items-center justify-center transition-all duration-150 ' +
                  colorSelection(element, i)
                }
                onClick={() => questionHandler(i)}
                title={`Jump to Question ${i + 1}`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Palette Legend */}
      <div className="flex flex-col gap-2.5 text-xs border-t border-border/60 pt-4">
        <div className="flex items-center gap-2.5 font-medium">
          <div className="h-5 w-5 rounded-lg bg-destructive shrink-0"></div>
          <span className="text-foreground">Attempted</span>
        </div>

        <div className="flex items-center gap-2.5 font-medium">
          <div className="h-5 w-5 rounded-lg bg-accent border border-primary/40 shrink-0"></div>
          <span className="text-foreground">Marked for Review</span>
        </div>

        <div className="flex items-center gap-2.5 font-medium">
          <div className="h-5 w-5 rounded-lg bg-secondary border border-border shrink-0"></div>
          <span className="text-foreground">Visited / Skipped</span>
        </div>

        <div className="flex items-center gap-2.5 font-medium">
          <div className="h-5 w-5 rounded-lg bg-muted border border-border/40 shrink-0"></div>
          <span className="text-muted-foreground">Not Visited</span>
        </div>
      </div>
    </div>
  );
};

export default Questions;
