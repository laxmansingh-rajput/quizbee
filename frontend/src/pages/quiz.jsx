import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useAuth } from '@clerk/react';
import axios from 'axios';
import Questions from '../components/quiz/questions.jsx';
import Question from '../components/quiz/question.jsx';
import { useAppearance } from '../context/AppearanceContext.jsx';

const DEFAULT_SAMPLE_QUESTIONS = [
  {
    question_id: 1,
    question: "Which data structure follows the FIFO (First In First Out) principle?",
    options: ["Stack", "Queue", "Binary Tree", "Graph"],
    question_type: "Single",
  },
  {
    question_id: 2,
    question: "Which of the following are valid HTTP methods for RESTful APIs?",
    options: ["GET", "POST", "FETCH", "DELETE"],
    question_type: "Multiple",
  },
  {
    question_id: 3,
    question: "What is the worst-case time complexity of QuickSort without median-of-three pivot?",
    options: ["O(N log N)", "O(N)", "O(N^2)", "O(log N)"],
    question_type: "Single",
  }
];

const Quiz = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { getToken, userId } = useAuth();
  const { theme } = useAppearance();

  const queryParams = new URLSearchParams(location.search);
  const quizCode = queryParams.get('code');

  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000/';

  const [quizInfo, setQuizInfo] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currQuestion, setCurrQuestion] = useState(1);
  const [answers, setAnswers] = useState({}); // qid -> string[]
  const [questionDetails, setQuestionDetails] = useState({}); // 1-based index -> { visited, attempted, marked }
  const [timeLeft, setTimeLeft] = useState(1200); // in seconds
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  // Fetch quiz details
  useEffect(() => {
    const fetchQuiz = async () => {
      setIsLoading(true);
      setError('');
      if (queryParams.get('demo') === 'results') {
        setIsSubmitted(true);
        setQuizInfo({
          quiz_id: 101,
          quiz_title: 'Full-Stack Architecture & Algorithms Assessment',
          quiz_duration: 20
        });
        setResults({
          score: 85,
          correct_count: 5,
          total_questions: 6,
          breakdown: [
            {
              question_id: 1,
              question: "Which data structure follows the FIFO (First In First Out) principle?",
              user_answer: ["Queue"],
              correct_answer: ["Queue"],
              is_correct: true,
              explanation: "Queue strictly adheres to FIFO semantics where the first element added is removed first (enqueue at rear, dequeue from front)."
            },
            {
              question_id: 2,
              question: "Which of the following are valid HTTP methods for RESTful APIs?",
              user_answer: ["GET", "POST", "DELETE"],
              correct_answer: ["GET", "POST", "DELETE"],
              is_correct: true,
              explanation: "GET, POST, PUT, DELETE, and PATCH are standard RFC 7231 HTTP verbs; FETCH is an ECMAScript Web API method, not an HTTP verb."
            },
            {
              question_id: 3,
              question: "What is the worst-case time complexity of QuickSort without median-of-three pivot?",
              user_answer: ["O(N log N)"],
              correct_answer: ["O(N^2)"],
              is_correct: false,
              explanation: "When partitions are maximally unbalanced (e.g., sorted array with first element as pivot), QuickSort degrades to quadratic O(N^2) time."
            },
            {
              question_id: 4,
              question: "How does Qdrant perform approximate nearest neighbor (ANN) vector retrieval?",
              user_answer: ["Hierarchical Navigable Small World (HNSW) graphs"],
              correct_answer: ["Hierarchical Navigable Small World (HNSW) graphs"],
              is_correct: true,
              explanation: "Qdrant utilizes HNSW graph structures with cosine or dot product metrics to deliver sub-millisecond high-dimensional vector search."
            },
            {
              question_id: 5,
              question: "Which FastAPI construct allows dependency injection for user authentication?",
              user_answer: ["Depends(clerk_auth_guard)"],
              correct_answer: ["Depends(clerk_auth_guard)"],
              is_correct: true,
              explanation: "FastAPI's Depends() injects reusable sub-dependencies such as JWKS bearer guards directly into route handler signatures."
            }
          ]
        });
        setIsLoading(false);
        return;
      }
      if (!quizCode) {
        // Use sample questions if no code provided
        setQuestions(DEFAULT_SAMPLE_QUESTIONS);
        setQuizInfo({
          quiz_id: 0,
          quiz_title: "Sample Practice Quiz",
          quiz_duration: 20
        });
        setTimeLeft(20 * 60);
        setIsLoading(false);
        return;
      }

      try {
        const res = await axios.get(`${backendUrl}quiz/by_code/${quizCode}`);
        if (res.data && res.data.success && res.data.quiz) {
          const qData = res.data.quiz;
          setQuizInfo(qData);
          setQuestions(qData.questions || []);
          const durationMins = qData.quiz_duration || 20;
          setTimeLeft(durationMins * 60);
        } else {
          setError(res.data?.message || 'Failed to load quiz');
        }
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.detail || err.message || 'Unable to load quiz session');
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuiz();
  }, [quizCode]);

  // Initialize question details palette
  useEffect(() => {
    if (questions.length > 0) {
      const initDetails = {};
      questions.forEach((_, idx) => {
        initDetails[idx + 1] = {
          visited: idx === 0,
          attempted: false,
          marked: false,
        };
      });
      setQuestionDetails(initDetails);
    }
  }, [questions]);

  // Timer countdown
  useEffect(() => {
    if (isSubmitted || isLoading) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isSubmitted, isLoading, answers]);

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentQData = questions[currQuestion - 1];
  const currentQId = currentQData ? String(currentQData.question_id) : '';

  const handleSelectOption = (selectedArr) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQId]: selectedArr,
    }));

    setQuestionDetails((prev) => ({
      ...prev,
      [currQuestion]: {
        ...prev[currQuestion],
        visited: true,
        attempted: selectedArr.length > 0,
      },
    }));
  };

  const handleMarkForReview = () => {
    setQuestionDetails((prev) => ({
      ...prev,
      [currQuestion]: {
        ...prev[currQuestion],
        marked: !prev[currQuestion]?.marked,
      },
    }));
  };

  const handleClearResponse = () => {
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[currentQId];
      return copy;
    });

    setQuestionDetails((prev) => ({
      ...prev,
      [currQuestion]: {
        ...prev[currQuestion],
        attempted: false,
      },
    }));
  };

  const handleNavigateQuestion = (nextQ) => {
    setCurrQuestion(nextQ);
    setQuestionDetails((prev) => ({
      ...prev,
      [nextQ]: {
        ...prev[nextQ],
        visited: true,
      },
    }));
  };

  const handleSubmitQuiz = async () => {
    if (isSubmitting || isSubmitted) return;
    setIsSubmitting(true);
    setError('');

    try {
      if (quizInfo && quizInfo.quiz_id > 0) {
        // Backend submission
        const res = await axios.post(`${backendUrl}quiz/submit`, {
          quiz_id: quizInfo.quiz_id,
          user_id: userId || 'anonymous',
          user_name: 'Quiz Player',
          answers: answers,
        });

        if (res.data && res.data.success) {
          setResults(res.data);
          setIsSubmitted(true);
        } else {
          setError(res.data?.message || 'Submission failed');
        }
      } else {
        // Offline / sample quiz grading
        let correctCount = 0;
        const breakdown = questions.map((q) => {
          const userAns = answers[String(q.question_id)] || [];
          const correctAns = [q.options[0]]; // fallback
          const isCorrect = userAns.length > 0 && userAns[0] === correctAns[0];
          if (isCorrect) correctCount++;
          return {
            question_id: q.question_id,
            question: q.question,
            options: q.options,
            user_answers: userAns,
            correct_answers: correctAns,
            is_correct: isCorrect,
          };
        });

        setResults({
          score: Math.round((correctCount / questions.length) * 100),
          total_questions: questions.length,
          correct_count: correctCount,
          breakdown: breakdown,
        });
        setIsSubmitted(true);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.message || 'Error submitting quiz');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-background text-foreground gap-4">
        <span className="h-8 w-8 border-3 border-primary border-t-transparent rounded-full animate-spin"></span>
        <p className="text-sm text-muted-foreground font-semibold">Preparing Quiz Environment...</p>
      </div>
    );
  }

  if (error && !quizInfo) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-background text-foreground gap-4 p-6">
        <div className="bg-destructive/10 border border-destructive/30 text-destructive p-6 rounded-2xl max-w-md text-center flex flex-col gap-3">
          <h2 className="text-lg font-bold">Unable to Load Quiz</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">{error}</p>
          <button
            onClick={() => navigate('/join')}
            className="mt-2 px-5 py-2 bg-primary text-primary-foreground text-xs font-semibold rounded-xl cursor-pointer"
          >
            Go to Join Page
          </button>
        </div>
      </div>
    );
  }

  // Results View
  if (isSubmitted && results) {
    const isPassing = results.score >= 60;
    return (
      <div className="min-h-screen w-screen pt-16 pb-10 px-4 md:px-8 bg-background text-foreground flex flex-col items-center justify-start overflow-y-auto">
        <div className="w-full max-w-4xl flex flex-col gap-6 text-start mt-4">
          {/* Header Card */}
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-card flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-start">
            <div className="flex flex-col gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold w-fit mx-auto md:mx-0 bg-primary/10 text-primary border border-primary/20">
                Session Completed
              </span>
              <h1 className="text-2xl md:text-3xl font-bold font-display text-foreground">
                {quizInfo?.quiz_title || 'Quiz Assessment'}
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground">
                Here is your detailed performance analysis and answer review.
              </p>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex flex-col items-center">
                <div
                  className={`text-4xl md:text-5xl font-black font-display ${
                    isPassing ? 'text-emerald-500' : 'text-destructive'
                  }`}
                >
                  {results.score}%
                </div>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mt-1">
                  Overall Score
                </span>
              </div>

              <div className="h-12 w-px bg-border/60"></div>

              <div className="flex flex-col text-xs text-muted-foreground text-start gap-1">
                <div>
                  <span className="font-bold text-foreground">Correct:</span> {results.correct_count} /{' '}
                  {results.total_questions}
                </div>
                <div>
                  <span className="font-bold text-foreground">Status:</span>{' '}
                  <span className={isPassing ? 'text-emerald-500 font-bold' : 'text-destructive font-bold'}>
                    {isPassing ? 'Passed' : 'Needs Review'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold font-display text-foreground">Question Review</h2>
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/creation')}
                className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-secondary text-foreground text-xs font-semibold cursor-pointer"
              >
                My Creations
              </button>
              <button
                onClick={() => navigate('/join')}
                className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 cursor-pointer shadow-md"
              >
                Take Another Quiz
              </button>
            </div>
          </div>

          {/* Detailed Question Review */}
          <div className="flex flex-col gap-4">
            {results.breakdown &&
              results.breakdown.map((item, idx) => (
                <div
                  key={idx}
                  className={`bg-card border rounded-2xl p-6 shadow-soft flex flex-col gap-4 ${
                    item.is_correct ? 'border-emerald-500/30' : 'border-destructive/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Question {idx + 1}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                        item.is_correct
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'bg-destructive/10 text-destructive'
                      }`}
                    >
                      {item.is_correct ? '✓ Correct' : '✕ Incorrect'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-foreground">{item.question}</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {item.options &&
                      item.options.map((opt, oIdx) => {
                        const isCorrect = item.correct_answers && item.correct_answers.includes(opt);
                        const isUserPick = item.user_answers && item.user_answers.includes(opt);

                        let badgeColor = 'bg-secondary/40 border-border text-foreground';
                        if (isCorrect) {
                          badgeColor = 'bg-emerald-500/10 border-emerald-500/50 text-emerald-800 dark:text-emerald-300 font-bold';
                        } else if (isUserPick && !isCorrect) {
                          badgeColor = 'bg-destructive/10 border-destructive/50 text-destructive line-through';
                        }

                        return (
                          <div key={oIdx} className={`p-3 rounded-xl border flex items-center justify-between ${badgeColor}`}>
                            <span>{opt}</span>
                            {isCorrect && <span className="text-[10px] uppercase font-bold text-emerald-600">Correct Answer</span>}
                            {isUserPick && !isCorrect && (
                              <span className="text-[10px] uppercase font-bold text-destructive">Your Pick</span>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    );
  }

  // Active Quiz View
  return (
    <div className="h-screen w-screen pt-16 pb-4 px-4 bg-background text-foreground flex flex-col gap-3 transition-colors duration-280 box-border overflow-hidden">
      {/* Top Banner with Quiz Title & Live Timer */}
      <div className="w-full bg-card border border-border rounded-xl px-5 py-2.5 shadow-soft flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-bold bg-secondary px-2.5 py-1 rounded-lg border border-border">
            {quizCode || 'DEMO'}
          </span>
          <h2 className="text-base font-bold text-foreground font-display line-clamp-1">
            {quizInfo?.quiz_title || 'Active Quiz'}
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <div
            className={`flex items-center gap-1.5 font-mono text-sm font-bold px-3 py-1 rounded-lg border ${
              timeLeft < 120
                ? 'bg-destructive/10 border-destructive/40 text-destructive animate-pulse'
                : 'bg-secondary text-foreground border-border'
            }`}
          >
            <span>⏱</span>
            <span>{formatTimer(timeLeft)}</span>
          </div>

          <button
            type="button"
            onClick={handleSubmitQuiz}
            disabled={isSubmitting}
            className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold cursor-pointer transition-all shadow-sm disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        </div>
      </div>

      {/* Main Grid: Left Palette (1/4) & Right Question Panel (3/4) */}
      <div className="flex-1 w-full flex items-center justify-start gap-4 overflow-hidden">
        {/* Box 1: Question Palette Sidebar */}
        <div className="h-full w-1/4 min-w-[220px] px-6 py-6 bg-card border border-border text-card-foreground rounded-2xl shadow-soft overflow-y-auto transition-colors duration-280">
          <Questions
            totalQuestion={questions.length}
            currQuestion={currQuestion}
            setcurrQuestion={handleNavigateQuestion}
            questionDetails={questionDetails}
          />
        </div>

        {/* Box 2: Question & Options Panel */}
        <div className="h-full w-3/4 px-8 py-6 bg-card border border-border text-card-foreground rounded-2xl shadow-soft overflow-y-auto transition-colors duration-280">
          <Question
            questionData={currentQData}
            currQuestion={currQuestion}
            totalQuestions={questions.length}
            userAnswer={answers[currentQId] || []}
            onSelectOption={handleSelectOption}
            onMarkForReview={handleMarkForReview}
            onClearResponse={handleClearResponse}
            onPrev={() => handleNavigateQuestion(currQuestion - 1)}
            onNext={() => handleNavigateQuestion(currQuestion + 1)}
            onSubmit={handleSubmitQuiz}
            isMarked={questionDetails[currQuestion]?.marked}
          />
        </div>
      </div>
    </div>
  );
};

export default Quiz;
