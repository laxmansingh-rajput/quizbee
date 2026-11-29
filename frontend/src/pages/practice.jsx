import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import axios from 'axios';
import Layout from '../components/Layout';
import SectionHeader from '../components/SectionHeader';

const DEFAULT_TOPICS = [
  { id: 'dsa', title: 'Data Structures & Algorithms', description: 'Arrays, Trees, Graphs, Sorting, Dynamic Programming' },
  { id: 'webdev', title: 'Web Development & Architecture', description: 'React, REST APIs, HTTP protocols, Browser internals' },
  { id: 'python', title: 'Python & FastAPI Backend', description: 'Asyncio, Pydantic, Type Hints, Concurrency, ORMs' },
  { id: 'database', title: 'Databases & Vector Search', description: 'PostgreSQL, Indexing, ACID, Vector Embeddings, Qdrant' },
  { id: 'ai-ml', title: 'Artificial Intelligence & LLMs', description: 'Prompt Engineering, RAG Architectures, Fine-tuning' },
  { id: 'science', title: 'General Science & Tech Trivia', description: 'Physics, Astronomy, Famous Computer Scientists' },
];

const Practice = () => {
  const navigate = useNavigate();
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000/';

  // Steps: 'select' | 'practicing' | 'summary'
  const [step, setStep] = useState('select');
  const [topics, setTopics] = useState(DEFAULT_TOPICS);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Practice state
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Fetch topics from backend
  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await axios.get(`${backendUrl}practice/topics`);
        if (res.data && res.data.topics) {
          setTopics(res.data.topics);
        }
      } catch (err) {
        console.error('Using default practice topics');
      }
    };
    fetchTopics();
  }, []);

  const handleStartPractice = async () => {
    const topicToUse = customTopic.trim() || selectedTopic;
    if (!topicToUse) {
      setError('Please choose a practice topic or enter your own.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await axios.post(`${backendUrl}practice/generate`, {
        topic: topicToUse,
        difficulty,
        num_questions: 5,
      });

      if (res.data && res.data.success && res.data.questions) {
        setQuestions(res.data.questions);
        setCurrentIndex(0);
        setSelectedOption(null);
        setHasAnswered(false);
        setCorrectCount(0);
        setStreak(0);
        setStep('practicing');
      } else {
        setError('Failed to prepare practice session.');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Unable to generate practice session.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptionSelect = (opt) => {
    if (hasAnswered) return;
    setSelectedOption(opt);
    setHasAnswered(true);

    const currQ = questions[currentIndex];
    const isCorrect = currQ.correct_option && currQ.correct_option.includes(opt);

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
      setStreak((prev) => prev + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setHasAnswered(false);
    } else {
      setStep('summary');
    }
  };

  const currentQ = questions[currentIndex];

  return (
    <Layout curr="practice" flexCenter={false} ptClass="pt-20 pb-12">
      <div className="w-full max-w-4xl mx-auto px-5 text-start flex flex-col gap-6">
        {/* Step 1: Topic Selection */}
        {step === 'select' && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">
            <SectionHeader
              title="Practice Mode"
              description="Master skills at your own pace with smart adaptive questions and immediate educational explanations."
              className="mt-4"
            />

            {error && (
              <div className="bg-destructive/10 border border-destructive/30 text-destructive p-4 rounded-xl text-xs flex items-center justify-between">
                <span>{error}</span>
                <button type="button" onClick={() => setError('')} className="font-bold cursor-pointer">
                  &times;
                </button>
              </div>
            )}

            {/* Custom Topic Input */}
            <div className="bg-card border border-border rounded-2xl p-6 shadow-soft flex flex-col gap-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                Enter Custom Topic or Prompt
              </h2>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="e.g. Graph Algorithms, React Fiber, System Design..."
                  value={customTopic}
                  onChange={(e) => {
                    setCustomTopic(e.target.value);
                    if (e.target.value) setSelectedTopic('');
                  }}
                  className="flex-1 h-12 px-4 rounded-xl bg-input border border-border text-foreground placeholder:text-muted-foreground text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                />
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="h-12 px-4 rounded-xl bg-input border border-border text-foreground text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            {/* Curated Preset Topics */}
            <div className="flex flex-col gap-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                Or Select a Curated Domain
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {topics.map((item) => {
                  const isSelected = selectedTopic === item.title && !customTopic;
                  return (
                    <div
                      key={item.id || item.title}
                      onClick={() => {
                        setSelectedTopic(item.title);
                        setCustomTopic('');
                        setError('');
                      }}
                      className={`p-5 rounded-2xl border text-start cursor-pointer transition-all duration-200 shadow-soft select-none flex flex-col gap-2 ${
                        isSelected
                          ? 'bg-primary/10 border-primary ring-1 ring-primary/40'
                          : 'bg-card border-border hover:bg-secondary/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-foreground font-display">{item.title}</h3>
                        {isSelected && (
                          <span className="h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                            ✓
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{item.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartPractice}
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground font-semibold cursor-pointer transition-all shadow-md flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></span>
                  <span>Generating Adaptive Questions...</span>
                </>
              ) : (
                <span>Start Practice Session</span>
              )}
            </button>
          </div>
        )}

        {/* Step 2: Active Practicing with Instant Feedback */}
        {step === 'practicing' && currentQ && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">
            {/* Header / Tracker */}
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                {streak > 1 && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    🔥 {streak} Streak!
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setStep('select')}
                className="text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Exit Session
              </button>
            </div>

            {/* Question Card */}
            <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-card flex flex-col gap-6">
              <h2 className="text-xl md:text-2xl font-bold font-display text-foreground leading-relaxed">
                {currentQ.question}
              </h2>

              {/* Options */}
              <div className="flex flex-col gap-3">
                {currentQ.option &&
                  currentQ.option.map((opt, idx) => {
                    const isSelected = selectedOption === opt;
                    const isCorrect = currentQ.correct_option && currentQ.correct_option.includes(opt);

                    let optionClass = 'bg-secondary/40 border-border hover:bg-secondary text-foreground';
                    if (hasAnswered) {
                      if (isCorrect) {
                        optionClass = 'bg-emerald-500/15 border-emerald-500/60 text-emerald-800 dark:text-emerald-300 font-bold';
                      } else if (isSelected && !isCorrect) {
                        optionClass = 'bg-destructive/15 border-destructive/60 text-destructive line-through';
                      } else {
                        optionClass = 'bg-secondary/20 border-border/40 text-muted-foreground opacity-60';
                      }
                    }

                    return (
                      <div
                        key={idx}
                        onClick={() => handleOptionSelect(opt)}
                        className={`p-4 rounded-xl border text-sm font-medium transition-all duration-150 cursor-pointer flex items-center justify-between shadow-soft select-none ${optionClass}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="h-6 w-6 rounded-lg bg-card border border-border flex items-center justify-center text-xs font-bold text-muted-foreground">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opt}</span>
                        </div>
                        {hasAnswered && isCorrect && (
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            ✓ Correct
                          </span>
                        )}
                        {hasAnswered && isSelected && !isCorrect && (
                          <span className="text-xs font-bold text-destructive">
                            ✕ Your Pick
                          </span>
                        )}
                      </div>
                    );
                  })}
              </div>

              {/* Instant Educational Feedback & Explanation */}
              {hasAnswered && (
                <div className="bg-muted/50 border border-border/60 rounded-xl p-4 flex flex-col gap-1.5 text-xs text-muted-foreground animate-in fade-in slide-in-from-top-2 duration-200">
                  <span className="font-bold text-foreground">💡 Explanation & Key Insight:</span>
                  <p className="leading-relaxed">
                    {currentQ.explanation || 'Review the correct answer above to reinforce your understanding.'}
                  </p>
                </div>
              )}

              {/* Action Button */}
              {hasAnswered && (
                <div className="flex justify-end pt-2 border-t border-border/40">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold cursor-pointer transition-all shadow-md"
                  >
                    {currentIndex + 1 < questions.length ? 'Next Question →' : 'See Practice Summary'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Practice Summary */}
        {step === 'summary' && (
          <div className="bg-card border border-border rounded-2xl p-8 shadow-card flex flex-col items-center gap-6 text-center animate-in fade-in zoom-in duration-200">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
              Practice Completed
            </span>
            <div className="flex flex-col gap-2">
              <h2 className="text-3xl font-bold font-display text-foreground">Session Recap</h2>
              <p className="text-xs text-muted-foreground max-w-sm">
                Consistent practice builds deep mastery. Here is your result for this session.
              </p>
            </div>

            <div className="flex items-center gap-8 my-2">
              <div className="flex flex-col items-center">
                <span className="text-5xl font-black font-display text-primary">
                  {Math.round((correctCount / questions.length) * 100)}%
                </span>
                <span className="text-xs font-bold text-muted-foreground mt-1">Accuracy</span>
              </div>
              <div className="h-12 w-px bg-border/60"></div>
              <div className="flex flex-col items-center">
                <span className="text-5xl font-black font-display text-foreground">
                  {correctCount}/{questions.length}
                </span>
                <span className="text-xs font-bold text-muted-foreground mt-1">Correct Answers</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
              <button
                type="button"
                onClick={() => setStep('select')}
                className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold cursor-pointer shadow-md"
              >
                Practice Another Topic
              </button>
              <button
                type="button"
                onClick={() => navigate('/create')}
                className="px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-secondary text-foreground text-xs font-semibold cursor-pointer"
              >
                Create a Quiz
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Practice;
