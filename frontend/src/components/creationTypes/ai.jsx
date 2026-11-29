import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@clerk/react';
import axios from 'axios';
import { saveQuiz } from '../../controller/addQuiz';

const Ai = () => {
  const navigate = useNavigate();
  const { getToken } = useAuth();

  // Mode: "topic" | "pdf"
  const [activeTab, setActiveTab] = useState('topic');

  // Form states
  const [topic, setTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState('Medium');
  const [questionType, setQuestionType] = useState('Single');

  // PDF file state
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileDragOver, setFileDragOver] = useState(false);

  // Status states
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [isSaved, setIsSaved] = useState(false);

  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000/';

  const handleFileDrop = (e) => {
    e.preventDefault();
    setFileDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.toLowerCase().endsWith('.pdf')) {
        setSelectedFile(file);
        setError('');
      } else {
        setError('Please drop a valid .pdf file.');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.toLowerCase().endsWith('.pdf')) {
        setSelectedFile(file);
        setError('');
      } else {
        setError('Please select a valid .pdf file.');
      }
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setGeneratedQuestions([]);
    setIsSaved(false);

    if (activeTab === 'topic' && !topic.trim()) {
      setError('Please enter a topic or subject for your quiz.');
      return;
    }

    if (activeTab === 'pdf' && !selectedFile) {
      setError('Please upload a PDF document first.');
      return;
    }

    setIsLoading(true);

    try {
      if (activeTab === 'topic') {
        setStatusMessage('Synthesizing questions with Google Gemini 2.5 Flash...');
        const res = await axios.post(`${backendUrl}ai/generate`, {
          topic: topic.trim(),
          num_questions: parseInt(numQuestions, 10),
          difficulty,
          question_type: questionType,
        });

        if (res.data && res.data.success && res.data.questions) {
          setGeneratedQuestions(res.data.questions);
        } else {
          setError(res.data?.message || 'Failed to generate questions.');
        }
      } else {
        setStatusMessage('Extracting PDF text, chunking & indexing with Qdrant...');
        const formData = new FormData();
        formData.append('file', selectedFile);
        if (topic.trim()) formData.append('topic', topic.trim());
        formData.append('num_questions', numQuestions);
        formData.append('difficulty', difficulty);
        formData.append('question_type', questionType);

        const res = await axios.post(`${backendUrl}ai/generate_from_pdf`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        if (res.data && res.data.success && res.data.questions) {
          setGeneratedQuestions(res.data.questions);
        } else {
          setError(res.data?.message || 'Failed to generate questions from PDF.');
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.response?.data?.message || err.message || 'Generation failed.');
    } finally {
      setIsLoading(false);
      setStatusMessage('');
    }
  };

  const handleEditInBuilder = () => {
    if (!generatedQuestions || generatedQuestions.length === 0) return;
    try {
      // Format questions for builder
      const formatted = generatedQuestions.map((q) => ({
        question: q.question,
        option: q.option || [],
        correct_option: q.correct_option || [],
        question_type: q.question_type || 'Single',
      }));
      localStorage.setItem('question_list', JSON.stringify(formatted));
      navigate('/workspace?type=Quiz');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveDirectly = async () => {
    if (!generatedQuestions || generatedQuestions.length === 0) return;
    setIsLoading(true);
    setError('');
    try {
      const token = await getToken();
      const quizTitle = topic.trim() || (selectedFile ? selectedFile.name.replace(/\.pdf$/i, '') : 'AI Generated Quiz');
      const formatted = generatedQuestions.map((q) => ({
        question: q.question,
        option: q.option || [],
        correct_option: q.correct_option || [],
        question_type: q.question_type || 'Single',
      }));

      const res = await saveQuiz(token, {
        title: `${quizTitle} (AI)`,
        quizData: formatted,
      });

      if (res && res.success) {
        setIsSaved(true);
        setTimeout(() => {
          navigate('/creation');
        }, 1200);
      } else {
        setError(res?.detail || res?.message || 'Failed to save quiz.');
      }
    } catch (err) {
      setError(err.message || 'Failed to save quiz.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-full max-w-5xl mx-auto p-4 md:p-8 flex flex-col gap-6 overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col gap-2 text-start border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
            Powered by Gemini 2.5 Flash & Qdrant RAG
          </span>
        </div>
        <h1 className="text-3xl font-bold font-display text-foreground">AI Quiz Generator</h1>
        <p className="text-sm text-muted-foreground">
          Instantly generate comprehensive, high-quality quizzes from any topic prompt or uploaded PDF document.
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="flex items-center gap-3 bg-secondary/50 p-1.5 rounded-2xl border border-border w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('topic')}
          className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
            activeTab === 'topic'
              ? 'bg-card text-foreground shadow-sm border border-border/80'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Prompt / Topic
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('pdf')}
          className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
            activeTab === 'pdf'
              ? 'bg-card text-foreground shadow-sm border border-border/80'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          PDF Document (Qdrant RAG)
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/30 text-destructive p-4 rounded-xl text-sm flex items-center justify-between text-start animate-in fade-in duration-200">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} className="font-bold ml-4 cursor-pointer">
            &times;
          </button>
        </div>
      )}

      {/* Success Banner */}
      {isSaved && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 p-4 rounded-xl text-sm font-semibold text-start animate-in fade-in duration-200">
          Quiz successfully saved to your creations! Redirecting...
        </div>
      )}

      {/* Main Generator Form */}
      <form onSubmit={handleGenerate} className="bg-card border border-border rounded-2xl p-6 shadow-soft flex flex-col gap-6 text-start">
        {activeTab === 'topic' ? (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-foreground">
              What topic should this quiz cover? <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Asynchronous Python, React 19 Server Components, Quantum Physics..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-input border border-border text-foreground placeholder:text-muted-foreground text-sm focus:ring-2 focus:ring-ring focus:outline-none"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <label className="text-sm font-semibold text-foreground">
              Upload PDF Asset <span className="text-destructive">*</span>
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setFileDragOver(true);
              }}
              onDragLeave={() => setFileDragOver(false)}
              onDrop={handleFileDrop}
              className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center transition-all cursor-pointer ${
                fileDragOver ? 'border-primary bg-primary/5' : 'border-border bg-secondary/30 hover:bg-secondary/60'
              }`}
              onClick={() => document.getElementById('pdf-file-input').click()}
            >
              <input
                id="pdf-file-input"
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={handleFileChange}
              />
              <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
                PDF
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">
                  {selectedFile ? selectedFile.name : 'Click or drag & drop PDF here'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {selectedFile
                    ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB - Ready for Qdrant indexing`
                    : 'Documents, syllabus notes, papers up to 25MB'}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-foreground">
                Optional Topic Focus / Concept Keyword
              </label>
              <input
                type="text"
                placeholder="Optional focus keyword to guide question retrieval..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full h-11 px-4 rounded-xl bg-input border border-border text-foreground placeholder:text-muted-foreground text-sm focus:ring-2 focus:ring-ring focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Options Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">Number of Questions</label>
            <select
              value={numQuestions}
              onChange={(e) => setNumQuestions(e.target.value)}
              className="h-11 px-3 rounded-xl bg-input border border-border text-foreground text-sm focus:ring-2 focus:ring-ring focus:outline-none"
            >
              <option value="3">3 Questions</option>
              <option value="5">5 Questions</option>
              <option value="8">8 Questions</option>
              <option value="10">10 Questions</option>
              <option value="15">15 Questions</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">Difficulty Level</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="h-11 px-3 rounded-xl bg-input border border-border text-foreground text-sm focus:ring-2 focus:ring-ring focus:outline-none"
            >
              <option value="Easy">Easy (Foundations)</option>
              <option value="Medium">Medium (Applied)</option>
              <option value="Hard">Hard (Expert / Advanced)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">Question Structure</label>
            <select
              value={questionType}
              onChange={(e) => setQuestionType(e.target.value)}
              className="h-11 px-3 rounded-xl bg-input border border-border text-foreground text-sm focus:ring-2 focus:ring-ring focus:outline-none"
            >
              <option value="Single">Single Choice (1 Correct)</option>
              <option value="Multiple">Multiple Choice (Multiple Correct)</option>
              <option value="Mixed">Mixed Types</option>
            </select>
          </div>
        </div>

        {/* Generate Action */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-12 bg-primary hover:bg-primary/95 text-primary-foreground font-semibold rounded-xl transition-all duration-200 cursor-pointer shadow-md disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
        >
          {isLoading ? (
            <>
              <span className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></span>
              <span>{statusMessage || 'Generating with Gemini...'}</span>
            </>
          ) : (
            <span>Generate Quiz with AI</span>
          )}
        </button>
      </form>

      {/* Generated Questions Preview Section */}
      {generatedQuestions.length > 0 && (
        <div className="flex flex-col gap-5 text-start animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-border pb-3">
            <div>
              <h2 className="text-2xl font-bold font-display text-foreground">
                Generated Questions ({generatedQuestions.length})
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Review questions generated by Gemini 2.5 Flash. You can save directly or transfer to the manual editor.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleEditInBuilder}
                className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-secondary text-foreground text-sm font-semibold transition-all cursor-pointer shadow-sm"
              >
                Open in Editor
              </button>
              <button
                type="button"
                onClick={handleSaveDirectly}
                disabled={isLoading}
                className="px-5 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold transition-all cursor-pointer shadow-md"
              >
                Save to My Quizzes
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {generatedQuestions.map((q, idx) => (
              <div key={idx} className="bg-card border border-border rounded-2xl p-6 shadow-soft flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Question {idx + 1}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-secondary text-foreground border border-border">
                    {q.question_type}
                  </span>
                </div>

                <h3 className="text-base md:text-lg font-bold text-foreground">{q.question}</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.option &&
                    q.option.map((opt, oIdx) => {
                      const isCorrect = q.correct_option && q.correct_option.includes(opt);
                      return (
                        <div
                          key={oIdx}
                          className={`p-3.5 rounded-xl border text-sm font-medium flex items-center justify-between transition-colors ${
                            isCorrect
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300 font-semibold'
                              : 'bg-secondary/40 border-border text-foreground'
                          }`}
                        >
                          <span>{opt}</span>
                          {isCorrect && (
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded">
                              Correct
                            </span>
                          )}
                        </div>
                      );
                    })}
                </div>

                {q.explanation && (
                  <div className="text-xs bg-muted/60 text-muted-foreground p-3 rounded-xl border border-border/40 mt-1">
                    <span className="font-semibold text-foreground">Explanation: </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Ai;
