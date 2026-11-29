import React from 'react';

const Question = ({
  questionData,
  currQuestion,
  totalQuestions,
  userAnswer = [],
  onSelectOption,
  onMarkForReview,
  onClearResponse,
  onPrev,
  onNext,
  onSubmit,
  isMarked,
}) => {
  if (!questionData) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
        Select a question from the palette
      </div>
    );
  }

  const isMultiple = questionData.question_type === 'Multiple';
  const selectedList = Array.isArray(userAnswer) ? userAnswer : [userAnswer].filter(Boolean);

  const handleOptionClick = (opt) => {
    if (isMultiple) {
      if (selectedList.includes(opt)) {
        onSelectOption(selectedList.filter((item) => item !== opt));
      } else {
        onSelectOption([...selectedList, opt]);
      }
    } else {
      onSelectOption([opt]);
    }
  };

  return (
    <div className="flex flex-col h-full justify-between gap-6 text-start">
      {/* Question Header */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Question {currQuestion} of {totalQuestions}
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-secondary text-foreground border border-border">
            {isMultiple ? 'Multiple Choice (Select All That Apply)' : 'Single Choice'}
          </span>
        </div>

        {/* Question Text */}
        <div className="text-xl md:text-2xl font-bold font-display tracking-tight text-foreground leading-relaxed">
          {questionData.question}
        </div>

        {/* Options */}
        <div className="flex flex-col gap-3 mt-2">
          {questionData.options &&
            questionData.options.map((opt, idx) => {
              const isSelected = selectedList.includes(opt);
              return (
                <div
                  key={idx}
                  onClick={() => handleOptionClick(opt)}
                  className={`px-5 py-4 rounded-xl border text-base font-medium transition-all duration-150 cursor-pointer flex items-center justify-between shadow-soft select-none ${
                    isSelected
                      ? 'bg-primary/10 border-primary text-foreground font-semibold ring-1 ring-primary/40'
                      : 'bg-secondary/40 border-border hover:bg-secondary text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold border transition-colors ${
                        isSelected
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-card text-muted-foreground border-border'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </div>
                  {isSelected && (
                    <span className="h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                      ✓
                    </span>
                  )}
                </div>
              );
            })}
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-border/60 mt-auto">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMarkForReview}
            className={`px-4 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              isMarked
                ? 'bg-accent border-primary/40 text-foreground'
                : 'border-border bg-card hover:bg-secondary text-muted-foreground'
            }`}
          >
            {isMarked ? '★ Marked for Review' : 'Mark for Review'}
          </button>
          <button
            type="button"
            onClick={onClearResponse}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary transition-all cursor-pointer"
          >
            Clear Response
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrev}
            disabled={currQuestion <= 1}
            className="px-4 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-secondary disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          {currQuestion < totalQuestions ? (
            <button
              type="button"
              onClick={onNext}
              className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 cursor-pointer shadow-sm"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={onSubmit}
              className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shadow-md"
            >
              Finish & Submit
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Question;
