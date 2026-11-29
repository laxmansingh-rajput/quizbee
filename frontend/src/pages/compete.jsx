import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import SectionHeader from '../components/SectionHeader';

const Compete = () => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000/';
  const wsBaseUrl = backendUrl.replace(/^http/, 'ws');

  // Mode: "host" | "join"
  const [activeTab, setActiveTab] = useState('join');

  // Host Form State
  const [hostTitle, setHostTitle] = useState('');
  const [hostQuizCode, setHostQuizCode] = useState('');
  const [timeLimit, setTimeLimit] = useState(20);

  // Join Form State
  const [roomCode, setRoomCode] = useState('');
  const [playerName, setPlayerName] = useState('');

  // Live Game State
  const [isInRoom, setIsInRoom] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [activeRoomCode, setActiveRoomCode] = useState('');
  const [gameState, setGameState] = useState('LOBBY'); // LOBBY, QUESTION, LEADERBOARD, FINISHED
  const [players, setPlayers] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [timer, setTimer] = useState(20);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [myScore, setMyScore] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [correctAnswers, setCorrectAnswers] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const wsRef = useRef(null);

  // Clean up WebSocket on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // Demo state for presentation snapshots
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const demoMode = params.get('demo');
    if (demoMode === 'lobby') {
      setIsInRoom(true);
      setIsHost(true);
      setActiveRoomCode('739204');
      setGameState('LOBBY');
      setPlayers([
        { name: 'Laxman Singh Rajput', score: 0 },
        { name: 'Lakshya Kale', score: 0 },
        { name: 'Lokesh Pund', score: 0 },
        { name: 'Prof. Shimpy Goyal (Host)', score: 0 }
      ]);
    } else if (demoMode === 'podium' || demoMode === 'finished') {
      setIsInRoom(true);
      setIsHost(false);
      setActiveRoomCode('739204');
      setGameState('FINISHED');
      setLeaderboard([
        { name: 'Laxman Singh Rajput', score: 2850 },
        { name: 'Lakshya Kale', score: 2620 },
        { name: 'Lokesh Pund', score: 2410 }
      ]);
    }
  }, [location.search]);

  // Timer countdown during QUESTION state
  useEffect(() => {
    if (gameState !== 'QUESTION' || timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(interval);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState, timer]);

  const connectWebSocket = (code, name, hostFlag) => {
    const wsUrl = `${wsBaseUrl}compete/ws/${code}?player_name=${encodeURIComponent(name)}&is_host=${hostFlag}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsInRoom(true);
      setIsHost(hostFlag);
      setActiveRoomCode(code);
      setError('');
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        handleWsMessage(msg);
      } catch (err) {
        console.error('WS message error:', err);
      }
    };

    ws.onerror = (err) => {
      console.error('WebSocket error:', err);
      setError('Connection to live match server failed.');
    };

    ws.onclose = () => {
      console.log('WebSocket closed.');
    };
  };

  const handleWsMessage = (msg) => {
    switch (msg.type) {
      case 'HOST_CONNECTED':
      case 'JOIN_SUCCESS':
        setGameState(msg.state || 'LOBBY');
        if (msg.players) setPlayers(msg.players);
        break;

      case 'ROSTER_UPDATE':
        if (msg.players) setPlayers(msg.players);
        break;

      case 'QUESTION_START':
        setGameState('QUESTION');
        setCurrentQuestion({
          question: msg.question,
          options: msg.options,
          question_type: msg.question_type,
        });
        setCurrentQIndex(msg.index);
        setTotalQuestions(msg.total);
        setTimer(msg.time_limit || 20);
        setHasAnswered(false);
        setSelectedOptions([]);
        setAnsweredCount(0);
        break;

      case 'ANSWER_COUNT_UPDATE':
        setAnsweredCount(msg.answered_count);
        break;

      case 'ROUND_RESULT':
        setGameState('LEADERBOARD');
        setCorrectAnswers(msg.correct_option || []);
        if (msg.leaderboard) {
          setLeaderboard(msg.leaderboard);
          setPlayers(msg.leaderboard);
          const me = msg.leaderboard.find((p) => p.name === playerName);
          if (me) setMyScore(me.score);
        }
        break;

      case 'GAME_FINISHED':
        setGameState('FINISHED');
        if (msg.final_leaderboard) {
          setLeaderboard(msg.final_leaderboard);
        }
        break;

      case 'ERROR':
        setError(msg.message || 'An error occurred');
        break;

      default:
        break;
    }
  };

  const handleCreateHostRoom = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await axios.post(`${backendUrl}compete/create_room`, {
        host_name: 'Host',
        quiz_title: hostTitle.trim() || 'Live Arena Match',
        quiz_code: hostQuizCode.trim() ? hostQuizCode.trim().toUpperCase() : null,
        time_limit: parseInt(timeLimit, 10),
      });

      if (res.data && res.data.success) {
        const code = res.data.room_code;
        connectWebSocket(code, 'Host', true);
      } else {
        setError('Failed to create match room.');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Unable to create live match room.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    if (!roomCode.trim()) {
      setError('Please enter a room code.');
      return;
    }
    if (!playerName.trim()) {
      setError('Please enter your nickname.');
      return;
    }
    setError('');
    connectWebSocket(roomCode.trim().toUpperCase(), playerName.trim(), false);
  };

  const handleHostStartGame = () => {
    if (wsRef.current) {
      wsRef.current.send(JSON.stringify({ action: 'START_GAME' }));
    }
  };

  const handleHostNextQuestion = () => {
    if (wsRef.current) {
      wsRef.current.send(JSON.stringify({ action: 'NEXT_QUESTION' }));
    }
  };

  const handleHostShowLeaderboard = () => {
    if (wsRef.current) {
      wsRef.current.send(JSON.stringify({ action: 'SHOW_LEADERBOARD' }));
    }
  };

  const handlePlayerSubmitAnswer = (option) => {
    if (hasAnswered || gameState !== 'QUESTION') return;
    const selected = [option];
    setSelectedOptions(selected);
    setHasAnswered(true);

    if (wsRef.current) {
      wsRef.current.send(
        JSON.stringify({
          action: 'SUBMIT_ANSWER',
          selected: selected,
        })
      );
    }
  };

  const handleLeaveRoom = () => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    setIsInRoom(false);
    setIsHost(false);
    setGameState('LOBBY');
    setPlayers([]);
    setCurrentQuestion(null);
  };

  return (
    <Layout curr="compete" flexCenter={false} ptClass="pt-20 pb-12">
      <div className="w-full max-w-4xl mx-auto px-5 text-start flex flex-col gap-6">
        {!isInRoom ? (
          /* Step 1: Join or Host Selection */
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">
            <SectionHeader
              title="Compete Arena"
              description="Join fast-paced live multiplayer quizzes or host a live match with synchronized questions, speed bonuses, and real-time leaderboards."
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

            {/* Mode Switcher */}
            <div className="flex items-center gap-3 bg-secondary/50 p-1.5 rounded-2xl border border-border w-fit">
              <button
                type="button"
                onClick={() => setActiveTab('join')}
                className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  activeTab === 'join'
                    ? 'bg-card text-foreground shadow-sm border border-border/80'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Join Live Match
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('host')}
                className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  activeTab === 'host'
                    ? 'bg-card text-foreground shadow-sm border border-border/80'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Host a Match
              </button>
            </div>

            {/* Join Form */}
            {activeTab === 'join' && (
              <form
                onSubmit={handleJoinRoom}
                className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-card flex flex-col gap-5 max-w-lg"
              >
                <h2 className="text-xl font-bold font-display text-foreground">Enter Live Match</h2>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Room Code (PIN)</label>
                  <input
                    type="text"
                    maxLength={8}
                    placeholder="e.g. 9QNNS8"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                    className="h-12 px-4 rounded-xl bg-input border border-border text-foreground font-mono font-bold tracking-widest text-center uppercase focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Your Nickname</label>
                  <input
                    type="text"
                    maxLength={20}
                    placeholder="e.g. Alex"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="h-12 px-4 rounded-xl bg-input border border-border text-foreground text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground font-semibold cursor-pointer transition-all shadow-md mt-2 text-sm"
                >
                  Join Match Arena
                </button>
              </form>
            )}

            {/* Host Form */}
            {activeTab === 'host' && (
              <form
                onSubmit={handleCreateHostRoom}
                className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-card flex flex-col gap-5 max-w-lg"
              >
                <h2 className="text-xl font-bold font-display text-foreground">Host a Live Quiz Session</h2>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Match Title / Topic</label>
                  <input
                    type="text"
                    placeholder="e.g. Algorithms Championship, General Tech"
                    value={hostTitle}
                    onChange={(e) => setHostTitle(e.target.value)}
                    className="h-12 px-4 rounded-xl bg-input border border-border text-foreground text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Optional: Link an Existing Quiz Publish Code
                  </label>
                  <input
                    type="text"
                    maxLength={8}
                    placeholder="e.g. F98P9Y (Leave blank to generate live questions)"
                    value={hostQuizCode}
                    onChange={(e) => setHostQuizCode(e.target.value.toUpperCase())}
                    className="h-12 px-4 rounded-xl bg-input border border-border text-foreground text-sm font-mono uppercase focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Time Limit Per Question</label>
                  <select
                    value={timeLimit}
                    onChange={(e) => setTimeLimit(e.target.value)}
                    className="h-12 px-4 rounded-xl bg-input border border-border text-foreground text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                  >
                    <option value="15">15 Seconds (Blitz)</option>
                    <option value="20">20 Seconds (Standard)</option>
                    <option value="30">30 Seconds (Thoughtful)</option>
                    <option value="45">45 Seconds (Complex)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground font-semibold cursor-pointer transition-all shadow-md mt-2 text-sm disabled:opacity-50"
                >
                  {isLoading ? 'Creating Room...' : 'Create Live Match Room'}
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Step 2: Live Room (Lobby / Question / Round Leaderboard / Finished) */
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">
            {/* Top Room Banner */}
            <div className="bg-card border border-border rounded-2xl p-5 shadow-soft flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-xl bg-primary/10 text-primary border border-primary/20 font-mono text-sm font-bold tracking-wider">
                  PIN: {activeRoomCode}
                </span>
                <span className="text-xs font-bold text-muted-foreground">
                  {players.length} {players.length === 1 ? 'Player' : 'Players'} Connected
                </span>
              </div>
              <button
                type="button"
                onClick={handleLeaveRoom}
                className="text-xs font-semibold text-destructive hover:underline cursor-pointer"
              >
                Leave Match
              </button>
            </div>

            {/* View A: LOBBY */}
            {gameState === 'LOBBY' && (
              <div className="bg-card border border-border rounded-2xl p-8 shadow-card flex flex-col items-center gap-6 text-center">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-scheduled/10 text-scheduled border border-scheduled/20">
                  Waiting for Match to Begin
                </span>

                <div className="flex flex-col gap-1">
                  <h2 className="text-3xl font-bold font-display text-foreground">
                    Room Code: <span className="font-mono text-primary">{activeRoomCode}</span>
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Share this code with other participants to join this match.
                  </p>
                </div>

                {/* Player List */}
                <div className="w-full max-w-md flex flex-col gap-2 mt-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground text-start">
                    Joined Contenders ({players.length})
                  </h3>
                  <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 bg-secondary/30 rounded-xl border border-border">
                    {players.length === 0 ? (
                      <span className="text-xs text-muted-foreground py-2 mx-auto">
                        Waiting for players to join...
                      </span>
                    ) : (
                      players.map((p, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-card border border-border rounded-lg text-xs font-semibold text-foreground shadow-sm flex items-center gap-1.5"
                        >
                          <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                          {p.name}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* Host Control */}
                {isHost ? (
                  <button
                    type="button"
                    onClick={handleHostStartGame}
                    className="w-full max-w-md h-12 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground font-semibold cursor-pointer shadow-md text-sm mt-4"
                  >
                    Start Match Now
                  </button>
                ) : (
                  <div className="text-xs text-muted-foreground animate-pulse font-medium">
                    The host will start the match shortly. Get ready!
                  </div>
                )}
              </div>
            )}

            {/* View B: QUESTION */}
            {gameState === 'QUESTION' && currentQuestion && (
              <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-card flex flex-col gap-6">
                <div className="flex items-center justify-between border-b border-border/60 pb-3">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Question {currentQIndex + 1} of {totalQuestions}
                  </span>
                  <div
                    className={`font-mono text-sm font-bold px-3 py-1 rounded-lg border flex items-center gap-1.5 ${
                      timer <= 5
                        ? 'bg-destructive/10 border-destructive/40 text-destructive animate-pulse'
                        : 'bg-secondary text-foreground border-border'
                    }`}
                  >
                    <span>⏱</span>
                    <span>{timer}s</span>
                  </div>
                </div>

                <h2 className="text-xl md:text-2xl font-bold font-display text-foreground leading-relaxed">
                  {currentQuestion.question}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                  {currentQuestion.options &&
                    currentQuestion.options.map((opt, idx) => {
                      const isSelected = selectedOptions.includes(opt);
                      return (
                        <div
                          key={idx}
                          onClick={() => !isHost && handlePlayerSubmitAnswer(opt)}
                          className={`p-5 rounded-2xl border text-sm font-semibold transition-all duration-150 flex items-center justify-between shadow-soft select-none ${
                            isHost
                              ? 'bg-secondary/40 border-border text-foreground'
                              : isSelected
                              ? 'bg-primary/20 border-primary text-foreground ring-1 ring-primary'
                              : hasAnswered
                              ? 'opacity-40 bg-secondary/20 border-border text-muted-foreground cursor-not-allowed'
                              : 'bg-secondary/40 border-border hover:bg-secondary cursor-pointer text-foreground'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="h-7 w-7 rounded-lg bg-card border border-border flex items-center justify-center text-xs font-bold text-muted-foreground">
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span>{opt}</span>
                          </div>
                          {isSelected && <span className="text-primary font-bold">✓ Selected</span>}
                        </div>
                      );
                    })}
                </div>

                {/* Status & Host Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-border/40 text-xs text-muted-foreground">
                  <div>
                    <span className="font-bold text-foreground">{answeredCount}</span> of{' '}
                    <span className="font-bold text-foreground">{players.length}</span> players answered
                  </div>
                  {isHost && (
                    <button
                      type="button"
                      onClick={handleHostShowLeaderboard}
                      className="px-5 py-2 rounded-xl bg-primary text-primary-foreground font-bold cursor-pointer hover:bg-primary/90 shadow-md"
                    >
                      Show Round Leaderboard
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* View C: ROUND LEADERBOARD */}
            {gameState === 'LEADERBOARD' && (
              <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-card flex flex-col gap-6">
                <div className="flex items-center justify-between border-b border-border/60 pb-3">
                  <h2 className="text-xl font-bold font-display text-foreground">
                    Round {currentQIndex + 1} Results & Leaderboard
                  </h2>
                  {isHost && (
                    <button
                      type="button"
                      onClick={handleHostNextQuestion}
                      className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold cursor-pointer hover:bg-primary/90 shadow-md"
                    >
                      {currentQIndex + 1 < totalQuestions ? 'Next Question →' : 'Final Rankings →'}
                    </button>
                  )}
                </div>

                {correctAnswers.length > 0 && (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-800 dark:text-emerald-300">
                    <span className="font-bold">Correct Answer: </span>
                    {correctAnswers.join(', ')}
                  </div>
                )}

                {/* Scoreboard Table */}
                <div className="flex flex-col gap-2">
                  {leaderboard.map((player, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl border flex items-center justify-between text-sm transition-all shadow-sm ${
                        idx === 0
                          ? 'bg-amber-500/10 border-amber-500/30 font-bold'
                          : 'bg-secondary/40 border-border'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center font-mono font-bold text-muted-foreground">
                          #{idx + 1}
                        </span>
                        <span className="text-foreground">{player.name}</span>
                        {player.name === playerName && (
                          <span className="text-[10px] uppercase font-bold bg-primary/20 text-primary px-2 py-0.5 rounded">
                            You
                          </span>
                        )}
                      </div>
                      <span className="font-mono font-bold text-foreground">{player.score} pts</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* View D: FINISHED / PODIUM */}
            {gameState === 'FINISHED' && (
              <div className="bg-card border border-border rounded-2xl p-8 shadow-card flex flex-col items-center gap-6 text-center animate-in fade-in zoom-in duration-200">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
                  🏆 Match Complete!
                </span>

                <h2 className="text-3xl font-bold font-display text-foreground">Final Match Standings</h2>

                <div className="w-full max-w-md flex flex-col gap-3 my-2">
                  {leaderboard.map((player, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl border flex items-center justify-between text-base font-bold shadow-soft ${
                        idx === 0
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-900 dark:text-amber-300 scale-102'
                          : idx === 1
                          ? 'bg-slate-500/15 border-slate-500/40 text-slate-900 dark:text-slate-300'
                          : idx === 2
                          ? 'bg-amber-800/15 border-amber-800/40 text-amber-900 dark:text-amber-400'
                          : 'bg-secondary/40 border-border text-foreground'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span>{idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}</span>
                        <span>{player.name}</span>
                      </div>
                      <span className="font-mono">{player.score} pts</span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleLeaveRoom}
                  className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold cursor-pointer shadow-md mt-2"
                >
                  Play Another Match
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Compete;
