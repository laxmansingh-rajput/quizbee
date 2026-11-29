import React, { useEffect } from 'react';
import useShareState from '../quizFunction/useShareState';

// SVG Raw Imports
import closeSvg from '../../../assets/Close.svg?raw';
import successCircleSvg from '../../../assets/SuccessCircle.svg?raw';
import alertSvg from '../../../assets/Alert.svg?raw';

// Reusable SVG Inline Renderer
const SvgIcon = ({ src, className = '' }) => {
  return (
    <span 
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
      dangerouslySetInnerHTML={{ __html: src }}
    />
  );
};

const HostSavedQuizModal = ({ isOpen, onClose, quizId, quizTitle, onSuccess }) => {
    const {
        title,
        password,
        duration,
        startDate,
        startTime,
        endDate,
        endTime,
        errors,
        isSuccess,
        isLoading,
        apiError,
        setTitle,
        setStartDate,
        setEndDate,
        setEndTime,
        setApiError,
        setErrors,
        handlePasswordChange,
        handleDurationChange,
        handleStartNow,
        handleSubmit
    } = useShareState([], quizId);

    // Prefill title when quizTitle is available and changes
    useEffect(() => {
        if (isOpen && quizTitle) {
            setTitle(quizTitle);
        }
    }, [isOpen, quizTitle, setTitle]);

    // Handle closing and refreshing on success
    useEffect(() => {
        if (isSuccess) {
            const timer = setTimeout(() => {
                if (onSuccess) onSuccess();
                if (onClose) onClose();
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [isSuccess, onSuccess, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4 transition-all duration-300">
            <div className="bg-card border border-border text-foreground rounded-2xl shadow-lift max-w-lg w-full max-h-[90vh] flex flex-col gap-6 p-6 overflow-y-auto animate-in fade-in zoom-in duration-200 text-start">
                
                {/* Sticky Header */}
                <div className="sticky top-0 bg-card z-10 pb-4 border-b border-border flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-foreground font-display">Host Saved Quiz</h2>
                        <p className="text-sm text-muted-foreground mt-1">Configure hosting and public access settings</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                        className={`h-9 w-9 rounded-xl flex items-center justify-center border border-border hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all duration-200 cursor-pointer shadow-sm focus:outline-none ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title="Close"
                    >
                        <SvgIcon src={closeSvg} className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="flex flex-col gap-6 flex-1 justify-between">
                    <div className="flex flex-col gap-6">
                        {/* Success Alert Banner */}
                        {isSuccess && (
                            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 p-4 rounded-xl flex items-start gap-3 transition-all duration-300">
                                <SvgIcon src={successCircleSvg} className="w-5 h-5 mt-0.5 shrink-0" />
                                <div className="text-sm text-start">
                                    <p className="font-bold">Quiz hosted successfully!</p>
                                    <p className="opacity-90 mt-0.5">Your settings have been saved and public access is open.</p>
                                </div>
                            </div>
                        )}

                        {/* Error Alert Banner */}
                        {apiError && (
                            <div className="bg-destructive/10 border border-destructive/30 text-destructive p-4 rounded-xl flex items-start gap-3 transition-all duration-300">
                                <SvgIcon src={alertSvg} className="w-5 h-5 mt-0.5 shrink-0" />
                                <div className="text-sm text-start">
                                    <p className="font-bold">Error hosting quiz</p>
                                    <p className="opacity-90 mt-0.5">{apiError}</p>
                                </div>
                            </div>
                        )}

                        {/* General Settings */}
                        <div className="flex flex-col gap-4">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80 border-b border-border/40 pb-1.5">General Settings</h3>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-foreground">
                                    Quiz Title <span className="text-destructive font-bold">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => {
                                        setTitle(e.target.value);
                                        setErrors(prev => ({ ...prev, title: '' }));
                                    }}
                                    className={`w-full rounded-xl h-11 px-4 bg-input border ${errors.title ? 'border-destructive' : 'border-border'} text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring`}
                                />
                                {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-foreground">
                                        6-Digit Passcode <span className="text-destructive font-bold">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        maxLength={6}
                                        placeholder="e.g. 123456"
                                        value={password}
                                        onChange={handlePasswordChange}
                                        className={`w-full rounded-xl h-11 px-4 bg-input border ${errors.password ? 'border-destructive' : 'border-border'} text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring font-mono`}
                                    />
                                    {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-foreground">
                                        Duration (mins) <span className="text-destructive font-bold">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. 20"
                                        value={duration}
                                        onChange={handleDurationChange}
                                        className={`w-full rounded-xl h-11 px-4 bg-input border ${errors.duration ? 'border-destructive' : 'border-border'} text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring`}
                                    />
                                    {errors.duration && <p className="text-xs text-destructive">{errors.duration}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Scheduling Settings */}
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-between border-b border-border/40 pb-1.5">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">Schedule Time Window</h3>
                                <button
                                    type="button"
                                    onClick={handleStartNow}
                                    className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                                >
                                    Start Now (24h)
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-foreground">Start Date</label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="w-full rounded-xl h-11 px-3 bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-foreground">Start Time</label>
                                    <input
                                        type="time"
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        className="w-full rounded-xl h-11 px-3 bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-foreground">End Date</label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="w-full rounded-xl h-11 px-3 bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-foreground">End Time</label>
                                    <input
                                        type="time"
                                        value={endTime}
                                        onChange={(e) => setEndTime(e.target.value)}
                                        className="w-full rounded-xl h-11 px-3 bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                </div>
                            </div>
                            {errors.endDate && <p className="text-xs text-destructive">{errors.endDate}</p>}
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-4 py-2 rounded-xl border border-border text-foreground text-sm font-semibold hover:bg-secondary cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-6 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold cursor-pointer shadow-md disabled:opacity-50"
                        >
                            {isLoading ? 'Hosting...' : 'Host Quiz'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default HostSavedQuizModal;
