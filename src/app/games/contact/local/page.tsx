'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useContactStore } from '@/games/contact/store/useContactStore';
import { LetterDisplay } from '@/games/contact/components/LetterDisplay';
import { ContactRulesModal } from '@/games/contact/components/ContactRulesModal';
import {
  isSoundMuted,
  setSoundMuted,
  playLetterRevealSound,
  playBlockSound,
  playContactSignalSound,
  playVictorySound,
} from '@/games/contact/utils/sound';
import {
  ShieldAlert,
  Zap,
  Trophy,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Ban,
  Lightbulb,
  ThumbsUp,
  HelpCircle,
  Volume2,
  VolumeX,
  Plus,
  X,
} from 'lucide-react';

export default function ContactLocalPage() {
  const router = useRouter();
  const {
    phase,
    players,
    secretWord,
    revealedCount,
    currentTheme,
    blockedWords,
    proposedThemes,
    lastResult,
    setupGame,
    setSecretWord,
    proposeTheme,
    agreeToTheme,
    submitTheme,
    cancelThemeSelection,
    attemptMasterBlock,
    submitGuesserWord,
    evaluateRound,
    nextRound,
    playAgainSamePlayers,
    resetGame,
  } = useContactStore();

  // Local Form Inputs
  const [masterName, setMasterName] = useState('Alex (Word Master)');
  const [guesserNames, setGuesserNames] = useState<string[]>(['Sam (Guesser)', 'Taylor (Guesser)']);
  const [secretInput, setSecretInput] = useState('');
  const [themeInput, setThemeInput] = useState('');
  const [selectedProposerId, setSelectedProposerId] = useState('player-2');
  const [blockInput, setBlockInput] = useState('');
  const [guesserInputs, setGuesserInputs] = useState<Record<string, string>>({});
  const [blockError, setBlockError] = useState('');
  const [guessError, setGuessError] = useState('');
  const [timer, setTimer] = useState(10);
  const [showRules, setShowRules] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(isSoundMuted());
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  // Sound feedback on phase/reveal changes
  const prevPhaseRef = useRef(phase);
  const prevRevealedRef = useRef(revealedCount);
  useEffect(() => {
    if (phase === 'game_over' && prevPhaseRef.current !== 'game_over') {
      playVictorySound();
    } else if (phase === 'master_block' && prevPhaseRef.current !== 'master_block') {
      playContactSignalSound();
    } else if (phase === 'round_result' && prevPhaseRef.current !== 'round_result') {
      if (lastResult?.success) {
        playLetterRevealSound();
      } else {
        playBlockSound();
      }
    } else if (revealedCount > prevRevealedRef.current && phase !== 'setup') {
      playLetterRevealSound();
    }
    prevPhaseRef.current = phase;
    prevRevealedRef.current = revealedCount;
  }, [phase, revealedCount, lastResult]);

  const guessers = players.filter((p) => p.role === 'guesser');
  const currentPrefix = secretWord ? secretWord.substring(0, revealedCount) : '';

  // Handle Game Setup
  const handleStartSetup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedGuessers = guesserNames.map((n, i) => ({ name: n.trim() || `Guesser #${i + 1}` }));
    setupGame([{ name: masterName.trim() || 'Word Master' }, ...cleanedGuessers]);
    setSelectedProposerId('player-2');
    setGuesserInputs({});
  };

  // Handle Word Selection
  const handleSetSecretWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (secretInput.trim()) {
      setSecretWord(secretInput.trim());
      setSecretInput('');
    }
  };

  // Handle Clue Debate Proposal (with per-guesser voting)
  const handleProposeTheme = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTheme = themeInput.trim().toUpperCase();
    if (!cleanTheme) return;

    const proposerId = guessers.some((g) => g.id === selectedProposerId)
      ? selectedProposerId
      : guessers[0]?.id || 'player-2';

    proposeTheme(proposerId, cleanTheme);
    setThemeInput('');

    const updated = useContactStore.getState().proposedThemes[cleanTheme] || [];
    if (updated.length >= Math.max(1, guessers.length)) {
      submitTheme(cleanTheme);
    }
  };

  // Toggle vote for a guesser on a proposed theme
  const handleToggleGuesserVote = (guesserId: string, theme: string) => {
    agreeToTheme(guesserId, theme);
    const updated = useContactStore.getState().proposedThemes[theme] || [];
    if (updated.length >= Math.max(1, guessers.length)) {
      submitTheme(theme);
    }
  };

  // Handle Master Block Attempt
  const handleMasterBlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBlockError('');
    const cleanBlock = blockInput.trim().toUpperCase();
    if (!cleanBlock) return;

    if (currentPrefix && !cleanBlock.startsWith(currentPrefix)) {
      setBlockError(`"${cleanBlock}" must start with "${currentPrefix}"!`);
      return;
    }

    if (secretWord && cleanBlock === secretWord) {
      setBlockError('You cannot block your own secret word!');
      return;
    }

    if (blockedWords.includes(cleanBlock)) {
      setBlockError(`"${cleanBlock}" is already in the Unavailable Word Pool!`);
      return;
    }

    const success = attemptMasterBlock(cleanBlock);
    if (success) {
      setBlockInput('');
    }
  };

  // Handle Guesser Simultaneous Reveal
  const handleGuesserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGuessError('');

    for (const g of guessers) {
      const val = (guesserInputs[g.id] || '').trim().toUpperCase();
      if (!val) {
        setGuessError(`Please enter a word for ${g.name}.`);
        return;
      }
      if (currentPrefix && !val.startsWith(currentPrefix)) {
        setGuessError(`${g.name}'s word "${val}" must start with "${currentPrefix}"!`);
        return;
      }
      if (blockedWords.includes(val)) {
        setGuessError(`"${val}" is in the Unavailable Word Pool! Pick a different word.`);
        return;
      }
    }

    guessers.forEach((g) => {
      submitGuesserWord(g.id, guesserInputs[g.id].trim());
    });
    evaluateRound(players);
    setGuesserInputs({});
  };

  // Master Block Phase Countdown Timer
  useEffect(() => {
    if (phase === 'master_block') {
      setTimer(10);
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            useContactStore.setState({ phase: 'simultaneous_reveal' });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [phase]);

  const proposedThemesList = Object.entries(proposedThemes || {});

  return (
    <div className="min-h-screen bg-[#104547] text-[#D2D6EF] flex flex-col justify-between p-4 sm:p-8 relative selection:bg-[#70A37F] selection:text-[#104547]">
      {/* Header Bar */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between gap-2 pb-4 border-b-2 border-[#4B5358]/40">
        <button
          onClick={() => router.push('/games/contact')}
          className="bg-[#0B2F30] hover:bg-[#104547] text-[#D2D6EF] font-black text-xs sm:text-sm px-4 py-2 rounded-xl border-2 border-[#082122] shadow-[3px_3px_0px_0px_#082122] active:translate-y-0.5 active:shadow-none transition-all uppercase cursor-pointer"
        >
          ← Exit Game
        </button>

        <h1 className="text-lg sm:text-2xl font-black text-[#D2D6EF] tracking-tight uppercase">
          CONTACT <span className="text-[#70A37F]">PASS &amp; PLAY</span>
        </h1>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowRules(true)}
            className="p-2 bg-[#0B2F30] hover:bg-[#104547] text-[#70A37F] rounded-xl border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122] active:translate-y-0.5 cursor-pointer"
            title="How to Play"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
          <button
            onClick={toggleMute}
            className="p-2 bg-[#0B2F30] hover:bg-[#104547] text-[#70A37F] rounded-xl border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122] active:translate-y-0.5 cursor-pointer"
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <button
            onClick={resetGame}
            className="p-2 bg-[#0B2F30] hover:bg-[#104547] text-[#70A37F] rounded-xl border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122] active:translate-y-0.5 cursor-pointer"
            title="Reset to Setup"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Game Stage */}
      <div className="w-full max-w-3xl mx-auto my-auto py-6 space-y-6">
        {/* PHASE 1: SETUP PLAYERS */}
        {phase === 'setup' && (
          <div className="bg-[#0B2F30] p-6 sm:p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-black text-[#D2D6EF] uppercase">
                SETUP LOCAL PLAYERS
              </h2>
              <p className="text-sm font-bold text-[#70A37F]">
                1 Word Master and 2–4 Guessers on the same device.
              </p>
            </div>

            <form onSubmit={handleStartSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-[#70A37F] uppercase mb-1">
                  Word Master (Secret Word Keeper)
                </label>
                <input
                  type="text"
                  value={masterName}
                  onChange={(e) => setMasterName(e.target.value)}
                  className="w-full bg-[#104547] text-[#D2D6EF] font-bold px-4 py-3 rounded-xl border-2 border-[#082122] focus:outline-none focus:border-[#70A37F]"
                  required
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-[#D2D6EF] uppercase">
                    Guessers ({guesserNames.length})
                  </span>
                  {guesserNames.length < 4 && (
                    <button
                      type="button"
                      onClick={() =>
                        setGuesserNames((prev) => [...prev, `Guesser #${prev.length + 1}`])
                      }
                      className="flex items-center gap-1 text-xs font-black text-[#104547] bg-[#70A37F] hover:bg-[#81B691] px-2.5 py-1 rounded-lg border border-[#082122] cursor-pointer uppercase"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Guesser</span>
                    </button>
                  )}
                </div>

                {guesserNames.map((gName, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={gName}
                      onChange={(e) =>
                        setGuesserNames((prev) =>
                          prev.map((item, i) => (i === idx ? e.target.value : item))
                        )
                      }
                      placeholder={`Guesser #${idx + 1}`}
                      className="flex-1 bg-[#104547] text-[#D2D6EF] font-bold px-4 py-3 rounded-xl border-2 border-[#082122] focus:outline-none focus:border-[#70A37F]"
                      required
                    />
                    {guesserNames.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setGuesserNames((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-3 bg-[#104547] hover:text-red-400 rounded-xl border-2 border-[#082122] cursor-pointer"
                        aria-label="Remove guesser"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="submit"
                className="w-full bg-[#70A37F] hover:bg-[#81B691] text-[#104547] font-black text-xl py-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 active:shadow-none transition-all uppercase cursor-pointer"
              >
                START GAME
              </button>
            </form>
          </div>
        )}

        {/* CUMULATIVE SCOREBOARD BAR (ALL ACTIVE PHASES) */}
        {phase !== 'setup' && players.length > 0 && (
          <div className="flex flex-wrap gap-2 justify-center">
            {players.map((p) => (
              <div
                key={p.id}
                className={`px-3.5 py-1.5 rounded-xl font-black text-xs border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122] flex items-center gap-2 ${
                  p.role === 'word_master'
                    ? 'bg-[#70A37F] text-[#104547]'
                    : 'bg-[#0B2F30] text-[#D2D6EF]'
                }`}
              >
                <span>{p.name}</span>
                <span className="px-1.5 py-0.5 rounded-md bg-[#082122] text-[#70A37F] text-[10px]">
                  {p.score || 0} pts
                </span>
              </div>
            ))}
          </div>
        )}

        {/* PHASE 2: WORD SELECTION (WORD MASTER) */}
        {phase === 'word_selection' && (
          <div className="bg-[#0B2F30] p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-6 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#104547] border border-[#70A37F]/40 text-xs font-black text-[#70A37F]">
              WORD MASTER: {players[0]?.name}
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-[#D2D6EF] uppercase">
              CHOOSE THE SECRET WORD
            </h2>
            <p className="text-sm font-bold text-gray-300">
              Pass the device to {players[0]?.name}. Secretly type your word below!
            </p>

            <form onSubmit={handleSetSecretWord} className="space-y-4 max-w-md mx-auto">
              <input
                type="password"
                placeholder="ENTER SECRET WORD (E.G. PLANET)"
                value={secretInput}
                onChange={(e) => setSecretInput(e.target.value)}
                className="w-full text-center bg-[#104547] text-[#D2D6EF] font-black text-2xl px-6 py-4 rounded-2xl border-3 border-[#082122] focus:outline-none focus:border-[#70A37F] uppercase tracking-wider placeholder:text-[#4B5358] placeholder:normal-case placeholder:text-sm"
                required
              />

              <button
                type="submit"
                className="w-full bg-[#70A37F] hover:bg-[#81B691] text-[#104547] font-black text-xl py-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 active:shadow-none transition-all uppercase cursor-pointer"
              >
                LOCK SECRET WORD
              </button>
            </form>
          </div>
        )}

        {/* ACTIVE GAME BOARD & DISPLAY TILES */}
        {phase !== 'setup' && phase !== 'word_selection' && (
          <div className="space-y-6">
            {/* Top Status & Revealed Letters */}
            <div className="bg-[#0B2F30] p-6 sm:p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] text-center space-y-4">
              <span className="text-xs font-black text-[#70A37F] uppercase tracking-widest">
                REVEALED LETTERS OF SECRET WORD
              </span>

              <LetterDisplay word={secretWord} revealedCount={revealedCount} />

              <div className="text-sm font-black text-[#D2D6EF] uppercase">
                CURRENT PREFIX:{' '}
                <span className="text-[#70A37F] font-black text-xl">"{currentPrefix}"</span>
              </div>
            </div>

            {/* UNAVAILABLE WORD POOL */}
            {blockedWords.length > 0 && (
              <div className="bg-[#0B2F30] p-4 rounded-2xl border-2 border-amber-500/50 space-y-2 text-center">
                <div className="text-xs font-black uppercase text-amber-400 flex items-center gap-1.5 justify-center">
                  <ShieldAlert className="w-4 h-4" />
                  <span>UNAVAILABLE WORD POOL ({blockedWords.length})</span>
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {blockedWords.map((word, i) => (
                    <span
                      key={i}
                      className="bg-amber-950/80 text-amber-300 border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122] text-xs font-black px-3 py-1.5 rounded-xl uppercase flex items-center gap-1.5"
                    >
                      <Ban className="w-3.5 h-3.5 text-amber-400" />
                      <span>{word}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* PHASE 3: CLUE DEBATE (THEME PROPOSALS & VOTING) */}
            {phase === 'clue_debate' && (
              <div className="bg-[#0B2F30] p-6 sm:p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-6">
                <div className="text-center space-y-1">
                  <h2 className="text-2xl sm:text-3xl font-black text-[#D2D6EF] uppercase">
                    GUESSERS: PROPOSE &amp; VOTE ON A THEME
                  </h2>
                  <p className="text-sm font-bold text-[#70A37F]">
                    Propose themes and vote unanimously ({guessers.length}/{guessers.length}) to lock a theme!
                  </p>
                </div>

                {proposedThemesList.length > 0 && (
                  <div className="bg-[#104547] p-4 rounded-2xl border-2 border-[#70A37F]/40 space-y-3">
                    <div className="text-xs font-black uppercase text-[#70A37F] flex items-center justify-center gap-1.5">
                      <Lightbulb className="w-4 h-4" />
                      <span>PROPOSED THEMES (TAP GUESSERS TO VOTE)</span>
                    </div>
                    <div className="space-y-2.5">
                      {proposedThemesList.map(([tWord, agreedPids]) => (
                        <div
                          key={tWord}
                          className="bg-[#0B2F30] p-3 rounded-xl border-2 border-[#082122] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2 font-black text-sm text-[#D2D6EF] uppercase">
                            <span>💡 &quot;{tWord}&quot;</span>
                            <span className="text-[11px] bg-[#104547] text-[#70A37F] px-2 py-0.5 rounded-md border border-[#70A37F]/30 flex items-center gap-1">
                              <ThumbsUp className="w-3 h-3" />
                              {agreedPids.length}/{guessers.length}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {guessers.map((g) => {
                              const hasVoted = agreedPids.includes(g.id);
                              return (
                                <button
                                  key={g.id}
                                  type="button"
                                  onClick={() => handleToggleGuesserVote(g.id, tWord)}
                                  className={`text-[11px] font-black px-2.5 py-1 rounded-lg border border-[#082122] uppercase cursor-pointer transition-colors ${
                                    hasVoted
                                      ? 'bg-[#70A37F] text-[#104547]'
                                      : 'bg-[#104547] text-[#D2D6EF] hover:bg-[#70A37F]/30'
                                  }`}
                                >
                                  {g.name} {hasVoted ? '✓' : ''}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <form onSubmit={handleProposeTheme} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="text-xs font-black uppercase text-[#70A37F]">
                      Proposing as:
                    </span>
                    {guessers.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setSelectedProposerId(g.id)}
                        className={`text-xs font-black px-3 py-1.5 rounded-xl border-2 border-[#082122] uppercase cursor-pointer ${
                          selectedProposerId === g.id
                            ? 'bg-[#70A37F] text-[#104547]'
                            : 'bg-[#104547] text-[#D2D6EF]'
                        }`}
                      >
                        {g.name}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    placeholder='E.G. "FRUIT" OR "ANIMAL"'
                    value={themeInput}
                    onChange={(e) => setThemeInput(e.target.value)}
                    className="w-full text-center bg-[#104547] text-[#D2D6EF] font-black text-xl px-6 py-4 rounded-2xl border-3 border-[#082122] focus:outline-none focus:border-[#70A37F] uppercase placeholder:text-[#4B5358] placeholder:normal-case placeholder:text-sm"
                    required
                  />

                  <button
                    type="submit"
                    className="w-full bg-[#70A37F] hover:bg-[#81B691] text-[#104547] font-black text-xl py-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 active:shadow-none transition-all uppercase cursor-pointer"
                  >
                    ADD THEME TO POOL 💡
                  </button>
                </form>
              </div>
            )}

            {/* PHASE 4: SIMULTANEOUS MASTER BLOCK & CONTACT */}
            {phase === 'master_block' && (
              <div className="bg-[#0B2F30] p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-6 text-center">
                <div className="inline-flex items-center gap-2 bg-[#70A37F] text-[#104547] font-black text-sm px-4 py-1.5 rounded-full border-2 border-[#082122]">
                  <Zap className="w-4 h-4 fill-[#104547]" />
                  &quot;CONTACT!&quot; ACTIVE
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-black uppercase text-[#70A37F] tracking-widest">
                    CURRENT CLUE THEME
                  </span>
                  <div className="text-2xl sm:text-3xl font-black text-[#D2D6EF] bg-[#104547] py-4 px-6 rounded-2xl border-2 border-[#082122]">
                    &quot;{currentTheme}&quot;
                  </div>

                  <button
                    type="button"
                    onClick={cancelThemeSelection}
                    className="bg-[#104547] text-[#70A37F] hover:text-[#D2D6EF] font-black text-xs px-4 py-2 rounded-xl border border-[#70A37F]/30 uppercase cursor-pointer transition-colors"
                  >
                    🔄 CHANGE THEME (RESETS BLOCKED POOL)
                  </button>
                </div>

                <div className="space-y-6 pt-2">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs font-black text-[#70A37F] uppercase tracking-widest">
                      WORD MASTER BLOCKING TIMER
                    </span>
                    <span className="text-5xl font-black text-[#70A37F] animate-pulse">
                      00:{timer < 10 ? `0${timer}` : timer}
                    </span>
                  </div>

                  <form onSubmit={handleMasterBlockSubmit} className="space-y-4 max-w-md mx-auto">
                    <div className="text-sm font-bold text-[#D2D6EF]">
                      Word Master ({players[0]?.name}): Block obvious words starting with &quot;{currentPrefix}&quot;!
                    </div>

                    <input
                      type="text"
                      placeholder={`TRY TO BLOCK (STARTS WITH "${currentPrefix}")`}
                      value={blockInput}
                      onChange={(e) => {
                        setBlockInput(e.target.value);
                        setBlockError('');
                      }}
                      className="w-full text-center bg-[#104547] text-[#D2D6EF] font-black text-xl px-4 py-3.5 rounded-2xl border-3 border-[#082122] focus:outline-none focus:border-[#70A37F] uppercase placeholder:text-[#4B5358] placeholder:normal-case placeholder:text-xs"
                    />

                    {blockError && (
                      <div className="text-xs font-black text-red-400 bg-red-950/60 p-3 rounded-xl border border-red-500/40">
                        ⚠ {blockError}
                      </div>
                    )}

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="flex-1 bg-[#70A37F] text-[#104547] font-black text-lg py-3 rounded-xl border-2 border-[#082122] shadow-[3px_3px_0px_0px_#082122] active:translate-y-0.5 uppercase cursor-pointer"
                      >
                        BLOCK WORD!
                      </button>
                      <button
                        type="button"
                        onClick={() => useContactStore.setState({ phase: 'simultaneous_reveal' })}
                        className="bg-[#104547] text-[#D2D6EF] font-black text-sm px-4 py-3 rounded-xl border-2 border-[#082122] uppercase cursor-pointer"
                      >
                        CONTINUE →
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* PHASE 5: SIMULTANEOUS REVEAL (GUESSERS SUBMIT) */}
            {phase === 'simultaneous_reveal' && (
              <div className="bg-[#0B2F30] p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-6 text-center">
                <div className="inline-flex items-center gap-2 bg-[#70A37F] text-[#104547] font-black text-sm px-4 py-1.5 rounded-full border-2 border-[#082122]">
                  3... 2... 1... REVEAL!
                </div>

                <h2 className="text-3xl font-black text-[#D2D6EF] uppercase">
                  SIMULTANEOUS GUESS REVEAL
                </h2>
                <p className="text-sm font-bold text-[#70A37F]">
                  Theme was: <strong>&quot;{currentTheme}&quot;</strong>. Type each guesser&apos;s word below!
                </p>

                <form onSubmit={handleGuesserSubmit} className="space-y-4 max-w-md mx-auto text-left">
                  {guessers.map((g) => (
                    <div key={g.id}>
                      <label className="block text-xs font-black text-[#D2D6EF] uppercase mb-1">
                        {g.name}&apos;s Word:
                      </label>
                      <input
                        type="text"
                        placeholder={`Starts with "${currentPrefix}"`}
                        value={guesserInputs[g.id] || ''}
                        onChange={(e) => {
                          setGuesserInputs((prev) => ({ ...prev, [g.id]: e.target.value }));
                          setGuessError('');
                        }}
                        className="w-full text-center bg-[#104547] text-[#D2D6EF] font-black text-xl px-4 py-3 rounded-xl border-2 border-[#082122] focus:outline-none focus:border-[#70A37F] uppercase"
                        required
                      />
                    </div>
                  ))}

                  {guessError && (
                    <div className="text-xs font-black text-amber-400 bg-amber-950/60 p-3 rounded-xl border border-amber-500/40 text-center">
                      ⚠ {guessError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-[#70A37F] hover:bg-[#81B691] text-[#104547] font-black text-2xl py-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 uppercase cursor-pointer"
                  >
                    COMPARE WORDS!
                  </button>
                </form>
              </div>
            )}

            {/* PHASE 6: ROUND RESULT */}
            {phase === 'round_result' && lastResult && (
              <div className="bg-[#0B2F30] p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] text-center space-y-6">
                {lastResult.reason === 'blocked' && (
                  <div className="space-y-4">
                    <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 border-2 border-amber-400 flex items-center justify-center mx-auto">
                      <ShieldAlert className="w-10 h-10" />
                    </div>
                    <h2 className="text-3xl font-black text-amber-400 uppercase">
                      WORD MASTER BLOCKED THE CLUE!
                    </h2>
                    <p className="text-base font-bold text-[#D2D6EF]">
                      <strong>&quot;{lastResult.blockedWord}&quot;</strong> was in the Unavailable Word Pool! (+1 pt to Word Master)
                    </p>
                  </div>
                )}

                {lastResult.reason === 'matched' && (
                  <div className="space-y-4">
                    <div className="w-16 h-16 rounded-full bg-[#70A37F]/20 text-[#70A37F] border-2 border-[#70A37F] flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h2 className="text-3xl font-black text-[#70A37F] uppercase">
                      SUCCESSFUL CONTACT!
                    </h2>
                    <p className="text-base font-bold text-[#D2D6EF]">
                      All guessers shouted <strong>&quot;{lastResult.guesserWords?.[0]}&quot;</strong>! Letter unlocked:{' '}
                      <span className="text-[#70A37F] font-black text-2xl">
                        &quot;{lastResult.unlockedLetter}&quot;
                      </span>{' '}
                      (+1 pt to Guessers)
                    </p>
                  </div>
                )}

                {lastResult.reason === 'mismatched' && (
                  <div className="space-y-4">
                    <div className="w-16 h-16 rounded-full bg-red-500/20 text-red-400 border-2 border-red-400 flex items-center justify-center mx-auto">
                      <XCircle className="w-10 h-10" />
                    </div>
                    <h2 className="text-3xl font-black text-red-400 uppercase">
                      WORDS MISMATCHED!
                    </h2>
                    <p className="text-base font-bold text-[#D2D6EF]">
                      Guessers gave different words! Letter remains locked. (+1 pt to Word Master)
                    </p>
                  </div>
                )}

                <button
                  onClick={nextRound}
                  className="w-full bg-[#70A37F] text-[#104547] font-black text-2xl py-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 uppercase cursor-pointer"
                >
                  NEXT ROUND →
                </button>
              </div>
            )}

            {/* PHASE 7: GAME OVER */}
            {phase === 'game_over' && (
              <div className="bg-[#0B2F30] p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] text-center space-y-6">
                <div className="w-20 h-20 rounded-full bg-[#70A37F] text-[#104547] border-4 border-[#082122] flex items-center justify-center mx-auto shadow-[4px_4px_0px_0px_#082122]">
                  <Trophy className="w-12 h-12" />
                </div>

                <h2 className="text-4xl font-black text-[#D2D6EF] uppercase">
                  VICTORY! SECRET WORD REVEALED!
                </h2>

                <div className="text-5xl font-black text-[#70A37F] tracking-widest bg-[#104547] py-6 px-8 rounded-3xl border-3 border-[#082122] shadow-inner uppercase">
                  &quot;{secretWord}&quot;
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={playAgainSamePlayers}
                    className="flex-1 bg-[#70A37F] text-[#104547] font-black text-xl py-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 uppercase cursor-pointer"
                  >
                    PLAY AGAIN (KEEP SCORES) ↺
                  </button>
                  <button
                    onClick={resetGame}
                    className="bg-[#104547] text-[#D2D6EF] font-black text-base px-6 py-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 uppercase cursor-pointer"
                  >
                    NEW SETUP
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <ContactRulesModal isOpen={showRules} onClose={() => setShowRules(false)} />
    </div>
  );
}
