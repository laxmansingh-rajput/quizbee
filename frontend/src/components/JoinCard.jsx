import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import axios from 'axios';
import { JoinIllustration } from './icons/join';

const JoinCard = () => {
  const navigate = useNavigate();
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000/';

  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [quizData, setQuizData] = useState(null);
  const [passwordVerified, setPasswordVerified] = useState(false);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!code.trim()) {
      setError('Please enter a 6-character quiz code.');
      return;
    }

    setIsLoading(true);
    setError('');
    setQuizData(null);
    setPasswordVerified(false);

    try {
      const res = await axios.get(`${backendUrl}quiz/by_code/${code.trim().toUpperCase()}`);
      if (res.data && res.data.success && res.data.quiz) {
        setQuizData(res.data.quiz);
        if (!res.data.quiz.requires_password) {
          setPasswordVerified(true);
        }
      } else {
        setError(res.data?.message || 'Quiz not found.');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.response?.data?.message || 'Quiz not found with this code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyPassword = async (e) => {
    e.preventDefault();
    if (!password || password.length !== 6) {
      setError('Please enter the 6-digit passcode.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await axios.post(`${backendUrl}quiz/verify_password`, {
        publish_code: code.trim().toUpperCase(),
        password: parseInt(password, 10),
      });

      if (res.data && res.data.success) {
        setPasswordVerified(true);
      } else {
        setError('Incorrect passcode.');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Incorrect passcode for this session.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartQuiz = () => {
    navigate(`/quiz?code=${code.trim().toUpperCase()}`);
  };

  return (
    <div className="w-full max-w-lg mx-auto rounded-2xl border border-border bg-card p-6 md:p-8 shadow-card flex flex-col gap-6 text-start">
      <div className="flex flex-col items-center gap-4 text-center">
        <JoinIllustration className="h-20 w-20 md:h-24 md:w-24" />
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight font-display">
            Join a Quiz Session
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground leading-relaxed max-w-sm">
            Enter the 6-character quiz code shared by your host or instructor to enter the session.
          </p>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/30 text-destructive p-3.5 rounded-xl text-xs flex items-center justify-between animate-in fade-in duration-200">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} className="font-bold ml-2 cursor-pointer">
            &times;
          </button>
        </div>
      )}

      {/* Search Step */}
      {!quizData ? (
        <form onSubmit={handleSearch} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-foreground">Quiz Code (PIN)</span>
            <input
              type="text"
              maxLength={8}
              placeholder="e.g. F98P9Y"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setError('');
              }}
              className="w-full rounded-xl h-12 px-4 bg-input border border-border text-foreground placeholder:text-muted-foreground text-center font-mono text-lg font-bold tracking-widest focus:ring-2 focus:ring-ring focus:outline-none uppercase"
            />
          </label>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-semibold cursor-pointer hover:bg-primary/90 active:scale-[0.98] transition-all duration-200 shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? 'Searching...' : 'Find Quiz'}
          </button>
        </form>
      ) : (
        /* Quiz Details & Password / Play Step */
        <div className="flex flex-col gap-5 animate-in fade-in duration-300">
          <div className="bg-secondary/40 border border-border rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                  quizData.status === 'Live'
                    ? 'bg-live/10 text-live border-live/20 animate-pulse'
                    : quizData.status === 'Scheduled'
                    ? 'bg-scheduled/10 text-scheduled border-scheduled/20'
                    : 'bg-destructive/10 text-destructive border-destructive/20'
                }`}
              >
                ● {quizData.status}
              </span>
              <span className="text-xs font-mono font-bold text-foreground">
                Code: {code}
              </span>
            </div>

            <h2 className="text-lg font-bold text-foreground font-display">
              {quizData.quiz_title}
            </h2>

            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground border-t border-border/40 pt-2">
              <div>
                <span className="font-semibold text-foreground">Questions:</span> {quizData.total_questions}
              </div>
              <div>
                <span className="font-semibold text-foreground">Duration:</span> {quizData.quiz_duration} mins
              </div>
              {quizData.start_date && (
                <div className="col-span-2">
                  <span className="font-semibold text-foreground">Window:</span>{' '}
                  {new Date(quizData.start_date).toLocaleDateString()} -{' '}
                  {new Date(quizData.expiry_date).toLocaleDateString()}
                </div>
              )}
            </div>
          </div>

          {/* Password Prompt if required and not verified */}
          {quizData.requires_password && !passwordVerified ? (
            <form onSubmit={handleVerifyPassword} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-foreground">
                  Host Passcode (6 Digits)
                </span>
                <input
                  type="password"
                  maxLength={6}
                  placeholder="Enter 6-digit passcode"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl h-11 px-4 bg-input border border-border text-foreground font-mono text-center tracking-widest text-base focus:ring-2 focus:ring-ring focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold cursor-pointer hover:bg-primary/90 transition-all shadow-md disabled:opacity-50"
              >
                {isLoading ? 'Verifying...' : 'Unlock & Continue'}
              </button>
            </form>
          ) : (
            /* Action button to start */
            <div className="flex flex-col gap-2">
              {quizData.status === 'Expired' ? (
                <div className="p-3 text-center text-xs text-destructive bg-destructive/10 rounded-xl font-medium">
                  This quiz session has already expired and is no longer accepting new submissions.
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleStartQuiz}
                  className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-semibold cursor-pointer hover:bg-primary/90 active:scale-[0.98] transition-all duration-200 shadow-md text-base"
                >
                  Start Quiz
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setQuizData(null);
                  setCode('');
                  setPassword('');
                }}
                className="text-xs text-muted-foreground hover:text-foreground text-center py-1 cursor-pointer"
              >
                Join a different quiz
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default JoinCard;
