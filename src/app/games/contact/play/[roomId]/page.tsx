'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useRoomSync } from '@/hooks/useRoomSync';
import { ShieldAlert, Zap, CheckCircle2, UserCheck, Loader2, Sparkles, Trophy, Target, X, Ban, Lightbulb, ThumbsUp, Clock, Undo2, HelpCircle } from 'lucide-react';
import { ContactRulesModal } from '@/games/contact/components/ContactRulesModal';

function ContactPlayContent() {
  const router = useRouter();
  const params = useParams();
  const roomId = (params?.roomId as string) || 'ROOM1';

  const [playerId, setPlayerId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  const [roomState, setRoomState] = useState<any>({
    phase: 'setup',
    players: [],
    secretWord: '',
    revealedCount: 1,
    currentTheme: '',
    blockedWords: [],
    guesserWords: {},
    proposedThemes: {},
    themeProposers: {},
    contactSignaledPlayers: [],
    changeThemeVotes: [],
  });

  // Local Inputs & Error Messages
  const [secretInput, setSecretInput] = useState('');
  const [themeInput, setThemeInput] = useState('');
  const [blockInput, setBlockInput] = useState('');
  const [guessInput, setGuessInput] = useState('');
  const [directGuessInput, setDirectGuessInput] = useState('');
  const [guessError, setGuessError] = useState('');
  const [showDirectGuessModal, setShowDirectGuessModal] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [masterBlockSuccessMsg, setMasterBlockSuccessMsg] = useState('');
  const [masterBlockError, setMasterBlockError] = useState('');

  const { channel, isConnected, broadcastMessage } = useRoomSync(roomId);

  // Maintain phase ref to avoid stale closures in broadcast listener
  const phaseRef = useRef(roomState.phase);
  useEffect(() => {
    phaseRef.current = roomState.phase;
  }, [roomState.phase]);

  // Initialize unique session Player ID per tab/window
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storageKey = `contact_pid_${roomId}`;
      let pid = sessionStorage.getItem(storageKey);
      if (!pid) {
        pid = `p_${Math.random().toString(36).substring(2, 7)}`;
        sessionStorage.setItem(storageKey, pid);
      }
      setPlayerId(pid);
    }
  }, [roomId]);

  // Listen to Broadcast Events from Host
  useEffect(() => {
    if (!channel) return;

    const handleBroadcast = (payload: any) => {
      const { event, payload: data } = payload;
      if (event === 'CONTACT_ROOM_STATE') {
        setRoomState(data);
        if (data.phase !== phaseRef.current) {
          setSubmitted(false);
          setGuessError('');
          setMasterBlockSuccessMsg('');
          setMasterBlockError('');
          setThemeInput('');
        }
      }
    };

    channel.on('broadcast', { event: '*' }, handleBroadcast);
    if (isConnected) {
      broadcastMessage('REQUEST_STATE', {});
    }
  }, [channel, isConnected]);

  // Join Room Form
  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim() || !playerId) return;
    setHasJoined(true);
    broadcastMessage('PLAYER_JOIN', { id: playerId, name: playerName.trim() });
  };

  // Submit Secret Word (Master)
  const handleSetSecretWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (secretInput.trim()) {
      broadcastMessage('SUBMIT_SECRET_WORD', { word: secretInput.trim() });
      setSecretInput('');
    }
  };

  // Propose Clue Theme (Guesser)
  const handleProposeTheme = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTheme = themeInput.trim().toUpperCase();
    if (cleanTheme) {
      broadcastMessage('PROPOSE_THEME', { playerId, theme: cleanTheme });
      setThemeInput('');
    }
  };

  // Agree / Vote on an existing proposed theme
  const handleAgreeTheme = (theme: string) => {
    const cleanTheme = theme.trim().toUpperCase();
    if (cleanTheme) {
      broadcastMessage('AGREE_THEME', { playerId, theme: cleanTheme });
    }
  };

  // Vote to change selected theme (Guessers only)
  const handleVoteChangeTheme = () => {
    if (isMaster) return;
    broadcastMessage('VOTE_CHANGE_THEME', { playerId });
  };

  // Signal Contact (Guesser)
  const handleSignalContact = () => {
    broadcastMessage('SIGNAL_CONTACT', { playerId });
  };

  // Submit Master Block
  const handleMasterBlock = (e: React.FormEvent) => {
    e.preventDefault();
    setMasterBlockError('');
    setMasterBlockSuccessMsg('');
    const cleanWord = blockInput.trim().toUpperCase();
    if (!cleanWord) return;

    if (currentPrefix && !cleanWord.startsWith(currentPrefix)) {
      setMasterBlockError(`"${cleanWord}" must start with "${currentPrefix}"!`);
      return;
    }

    if (roomState.secretWord && cleanWord === roomState.secretWord.trim().toUpperCase()) {
      setMasterBlockError('You cannot block the secret word!');
      return;
    }

    if (roomState.blockedWords && roomState.blockedWords.includes(cleanWord)) {
      setMasterBlockError(`"${cleanWord}" is already in the Unavailable Word Pool!`);
      return;
    }

    broadcastMessage('MASTER_BLOCK', { word: cleanWord });
    setMasterBlockSuccessMsg(`Blocked "${cleanWord}"! Added to Pool.`);
    setBlockInput('');
    setTimeout(() => setMasterBlockSuccessMsg(''), 3000);
  };

  // Submit Guesser Word with Blocked Word & Prefix Validation
  const handleGuesserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGuessError('');
    const cleanWord = guessInput.trim().toUpperCase();

    if (!cleanWord) return;

    if (currentPrefix && !cleanWord.startsWith(currentPrefix)) {
      setGuessError(`"${cleanWord}" must start with "${currentPrefix}"!`);
      return;
    }

    // Check if word is already in blockedWords pool
    if (roomState.blockedWords && roomState.blockedWords.includes(cleanWord)) {
      setGuessError(`"${cleanWord}" is in the Unavailable Word Pool! Pick a different word.`);
      return;
    }

    broadcastMessage('SUBMIT_GUESSER_WORD', { playerId, word: cleanWord });
    setSubmitted(true);
    setGuessInput('');
  };

  // Submit Direct Final Guess (Guesser)
  const handleDirectFinalGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (directGuessInput.trim()) {
      broadcastMessage('DIRECT_FINAL_GUESS', { playerId, playerName, word: directGuessInput.trim() });
      setDirectGuessInput('');
      setShowDirectGuessModal(false);
    }
  };

  const myPlayer = roomState.players?.find((p: any) => p.id === playerId);
  const isMaster = myPlayer ? myPlayer.role === 'word_master' : false;
  const currentPrefix = roomState.secretWord ? roomState.secretWord.substring(0, roomState.revealedCount || 1) : '';

  const mySubmittedWord = roomState.guesserWords ? roomState.guesserWords[playerId] : undefined;
  const isGuesserSubmitted = submitted || !!mySubmittedWord;

  const activeGuessers = roomState.players?.filter((p: any) => p.role === 'guesser') || [];
  const totalGuessers = activeGuessers.length || Math.max(1, (roomState.players?.length || 1) - 1);
  const proposedThemesList = Object.entries(roomState.proposedThemes || {});
  const currentSignaledList = roomState.contactSignaledPlayers || [];
  const isMyContactSignaled = currentSignaledList.includes(playerId);
  const currentChangeVotesList = roomState.changeThemeVotes || [];
  const hasVotedChange = currentChangeVotesList.includes(playerId);

  const renderOutcomeCard = () => {
    if (roomState.phase === 'game_over') {
      return (
        <div className="space-y-4 py-2">
          <Trophy className="w-12 h-12 text-[#70A37F] mx-auto" />
          <h2 className="text-2xl font-black text-[#D2D6EF] uppercase">
            VICTORY! SECRET WORD REVEALED!
          </h2>
          {roomState.secretWord && (
            <div className="text-3xl font-black text-[#70A37F] tracking-widest uppercase">
              "{roomState.secretWord}"
            </div>
          )}
          {roomState.lastResult?.guesserSubmissions && roomState.lastResult.guesserSubmissions.length > 0 && (
            <div className="bg-[#104547] p-3 rounded-2xl border border-[#082122] space-y-2 text-left">
              <div className="text-[10px] font-black uppercase text-[#70A37F] text-center border-b border-[#4B5358]/30 pb-1.5">
                WINNING SUBMISSION
              </div>
              <div className="space-y-1.5">
                {roomState.lastResult.guesserSubmissions.map((sub: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center bg-[#0B2F30] px-3 py-2 rounded-xl text-xs border border-[#082122]">
                    <span className="font-bold text-[#D2D6EF]">{sub.playerName}:</span>
                    <span className="font-black text-[#70A37F] uppercase">"{sub.word}"</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <p className="text-xs font-bold text-[#70A37F] uppercase">
            Waiting for host to start a new game...
          </p>
        </div>
      );
    }

    if (roomState.phase === 'round_result') {
      return (
        <div className="space-y-4 py-2">
          <Trophy className="w-10 h-10 text-[#70A37F] mx-auto" />
          <h2 className="text-2xl font-black text-[#D2D6EF] uppercase">
            ROUND RESULTS
          </h2>

          {roomState.lastResult?.reason === 'matched' && (
            <div className="text-sm font-black text-[#70A37F] bg-[#104547] px-3 py-2 rounded-xl border border-[#70A37F]/40 uppercase">
              ✓ SUCCESSFUL CONTACT! Unlocked "{roomState.lastResult.unlockedLetter}"
            </div>
          )}
          {roomState.lastResult?.reason === 'blocked' && (
            <div className="text-sm font-black text-amber-400 bg-amber-950/60 px-3 py-2 rounded-xl border border-amber-500/40 uppercase">
              ✕ BLOCKED BY WORD MASTER! ("{roomState.lastResult.blockedWord}")
            </div>
          )}
          {roomState.lastResult?.reason === 'mismatched' && (
            <div className="text-sm font-black text-red-400 bg-red-950/50 px-3 py-2 rounded-xl border border-red-500/40 uppercase">
              ✕ WORDS MISMATCHED! Letter remains locked.
            </div>
          )}

          {roomState.lastResult?.guesserSubmissions && roomState.lastResult.guesserSubmissions.length > 0 && (
            <div className="bg-[#104547] p-3 rounded-2xl border border-[#082122] space-y-2 text-left">
              <div className="text-[10px] font-black uppercase text-[#70A37F] text-center border-b border-[#4B5358]/30 pb-1.5">
                ALL SUBMITTED GUESSES
              </div>
              <div className="space-y-1.5">
                {roomState.lastResult.guesserSubmissions.map((sub: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center bg-[#0B2F30] px-3 py-2 rounded-xl text-xs border border-[#082122]">
                    <span className="font-bold text-[#D2D6EF]">{sub.playerName}:</span>
                    <span className="font-black text-[#70A37F] uppercase">"{sub.word}"</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  if (!hasJoined) {
    return (
      <div className="w-full min-h-[100dvh] bg-[#104547] text-[#D2D6EF] flex flex-col justify-center items-center p-6 selection:bg-[#70A37F] selection:text-[#104547]">
        <div className="w-full max-w-md bg-[#0B2F30] p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#70A37F] text-[#104547] border-3 border-[#082122] flex items-center justify-center mx-auto shadow-[4px_4px_0px_0px_#082122]">
            <UserCheck className="w-8 h-8" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-black uppercase text-[#D2D6EF]">
            JOIN CONTACT ROOM ({roomId})
          </h1>

          <p className="text-xs font-bold text-[#70A37F] uppercase tracking-wider">
            First player to join becomes the Word Master!
          </p>

          <form onSubmit={handleJoin} className="space-y-4">
            <input
              type="text"
              placeholder="ENTER YOUR NAME"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="w-full text-center bg-[#104547] text-[#D2D6EF] font-black text-xl px-4 py-4 rounded-2xl border-3 border-[#082122] focus:outline-none focus:border-[#70A37F] uppercase"
              required
            />

            <button
              type="submit"
              className="w-full bg-[#70A37F] text-[#104547] font-black text-xl py-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 uppercase cursor-pointer"
            >
              ENTER GAME
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[100dvh] bg-[#104547] text-[#D2D6EF] flex flex-col justify-between items-center p-4 sm:p-6 selection:bg-[#70A37F] selection:text-[#104547] relative">
      
      <div className="w-full max-w-md flex flex-col justify-between min-h-[100dvh] space-y-4">
        
        {/* Header Bar */}
        <div className="w-full flex items-center justify-between gap-2 pb-4 border-b-2 border-[#4B5358]/40 pt-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase text-[#70A37F]">
              PLAYER: {playerName}
            </span>
            <span className="text-[10px] font-black uppercase bg-[#0B2F30] text-[#70A37F] px-2 py-0.5 rounded-md border border-[#70A37F]/30">
              {myPlayer?.score || 0} PTS
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-black uppercase bg-[#0B2F30] px-3 py-1 rounded-lg border border-[#082122]">
              {isMaster ? '★ WORD MASTER' : 'GUESSER'}
            </span>
            <button
              type="button"
              onClick={() => setShowRules(true)}
              className="p-1.5 bg-[#0B2F30] hover:bg-[#104547] text-[#70A37F] rounded-lg border border-[#082122] cursor-pointer"
              title="How to Play"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Controller Body Area */}
        <div className="my-auto w-full space-y-4">
          
          {/* HIGH-CLARITY PROMINENT SELECTED THEME BANNER FOR ALL PLAYERS */}
          {roomState.currentTheme && roomState.phase !== 'setup' && roomState.phase !== 'word_selection' && (
            <div className="bg-[#0B2F30] p-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] text-center space-y-2 my-2">
              <div className="text-[10px] font-black uppercase text-[#70A37F] tracking-widest flex items-center justify-center gap-1.5">
                <Zap className="w-4 h-4 fill-[#70A37F]" />
                <span>SELECTED CLUE THEME</span>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-[#D2D6EF] tracking-wider uppercase">
                "{roomState.currentTheme}"
              </div>

              {roomState.phase === 'master_block' && !isMaster && (
                <button
                  type="button"
                  disabled={hasVotedChange}
                  onClick={handleVoteChangeTheme}
                  className={`font-black text-[11px] px-3.5 py-1.5 rounded-xl border border-[#082122] shadow-[2px_2px_0px_0px_#082122] transition-transform active:translate-y-0.5 uppercase cursor-pointer disabled:opacity-90 inline-flex items-center gap-1.5 ${
                    hasVotedChange
                      ? 'bg-[#104547] text-[#70A37F] border-[#70A37F]/40'
                      : 'bg-[#70A37F] text-[#104547] hover:bg-[#81B691]'
                  }`}
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>
                    {hasVotedChange ? 'VOTED TO CHANGE THEME' : 'REQUEST CHANGE THEME'} ({currentChangeVotesList.length}/{totalGuessers})
                  </span>
                </button>
              )}
            </div>
          )}

          {/* FLOATING PROPOSED THEMES SECTION (DURING CLUE DEBATE) */}
          {proposedThemesList.length > 0 && roomState.phase === 'clue_debate' && (
            <div className="w-full space-y-2 text-center py-1">
              <div className="text-[11px] font-black uppercase text-[#70A37F] flex items-center justify-center gap-1.5 tracking-wider drop-shadow-[1px_1px_0px_#082122]">
                <Lightbulb className="w-4 h-4 text-[#70A37F]" />
                <span>PROPOSED THEMES (VOTE TO AGREE)</span>
              </div>

              <div className="flex flex-wrap gap-2 justify-center">
                {proposedThemesList.map(([tWord, agreedPids]: [string, any]) => {
                  const hasAgreed = (agreedPids || []).includes(playerId);
                  const isFullyAgreed = (agreedPids || []).length >= totalGuessers;
                  return (
                    <button
                      key={tWord}
                      type="button"
                      disabled={isMaster}
                      onClick={() => handleAgreeTheme(tWord)}
                      className={`text-xs font-black px-3.5 py-1.5 rounded-xl uppercase flex items-center gap-2 border-2 border-[#082122] shadow-[3px_3px_0px_0px_#082122] transition-transform active:translate-y-0.5 cursor-pointer disabled:opacity-90 ${
                        isFullyAgreed
                          ? 'bg-[#70A37F] text-[#104547]'
                          : hasAgreed
                          ? 'bg-[#0B2F30] text-[#70A37F] border-[#70A37F]/60'
                          : 'bg-[#104547] text-[#D2D6EF] hover:bg-[#70A37F] hover:text-[#104547]'
                      }`}
                    >
                      <span>💡 "{tWord}"</span>
                      <span className="text-[10px] bg-[#082122] text-[#D2D6EF] px-1.5 py-0.5 rounded-md flex items-center gap-1">
                        <ThumbsUp className="w-3 h-3 text-[#70A37F]" />
                        {(agreedPids || []).length}/{totalGuessers}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* FLOATING BLOCKED WORD POOL (SLEEK LUCIDE BAN ICON) ABOVE MAIN CARD */}
          {roomState.blockedWords && roomState.blockedWords.length > 0 && roomState.phase !== 'setup' && roomState.phase !== 'word_selection' && (
            <div className="w-full space-y-2 text-center py-1">
              <div className="text-[11px] font-black uppercase text-amber-400 flex items-center justify-center gap-1.5 tracking-wider drop-shadow-[1px_1px_0px_#082122]">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>UNAVAILABLE WORD POOL ({roomState.blockedWords.length})</span>
              </div>

              <div className="flex flex-wrap gap-2 justify-center">
                {roomState.blockedWords.map((word: string, i: number) => (
                  <span
                    key={i}
                    className="bg-amber-950/90 text-amber-300 border-2 border-[#082122] shadow-[3px_3px_0px_0px_#082122] text-xs font-black px-3.5 py-1.5 rounded-xl uppercase flex items-center gap-1.5"
                  >
                    <Ban className="w-3.5 h-3.5 text-amber-400" />
                    <span>{word}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* WORD MASTER CONTROLLER CARD */}
          {isMaster && (
            <div className="bg-[#0B2F30] p-6 sm:p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-6 text-center">
              
              {roomState.phase === 'setup' && (
                <div className="space-y-4 py-4">
                  <Sparkles className="w-10 h-10 text-[#70A37F] mx-auto animate-pulse" />
                  <h2 className="text-2xl font-black text-[#D2D6EF] uppercase">
                    YOU ARE THE WORD MASTER!
                  </h2>
                  <p className="text-sm font-bold text-[#70A37F]">
                    Waiting for the host to click "START GAME"...
                  </p>
                </div>
              )}

              {roomState.phase === 'word_selection' && (
                <form onSubmit={handleSetSecretWord} className="space-y-4">
                  <h2 className="text-2xl font-black text-[#D2D6EF] uppercase">
                    CHOOSE SECRET WORD
                  </h2>
                  <input
                    type="password"
                    placeholder="ENTER SECRET WORD (E.G. DOG)"
                    value={secretInput}
                    onChange={(e) => setSecretInput(e.target.value)}
                    className="w-full text-center bg-[#104547] text-[#D2D6EF] font-black text-xl px-4 py-4 rounded-2xl border-3 border-[#082122] focus:outline-none focus:border-[#70A37F] uppercase"
                    required
                  />
                  <button
                    type="submit"
                    className="w-full bg-[#70A37F] text-[#104547] font-black text-xl py-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 uppercase cursor-pointer"
                  >
                    LOCK SECRET WORD
                  </button>
                </form>
              )}

              {roomState.phase === 'master_block' && (
                <form onSubmit={handleMasterBlock} className="space-y-4">
                  <div className="flex items-center justify-center gap-2 text-amber-400 font-black text-sm uppercase">
                    <ShieldAlert className="w-6 h-6" />
                    <span>BLOCK OBVIOUS WORDS!</span>
                  </div>

                  {/* MASTER SUBMISSION READINESS BADGES */}
                  <div className="flex flex-wrap gap-1.5 justify-center py-1">
                    {activeGuessers.map((g: any) => {
                      const isSubmitted = !!(roomState.guesserWords && roomState.guesserWords[g.id]);
                      return (
                        <span key={g.id} className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border border-[#082122] ${isSubmitted ? 'bg-[#70A37F] text-[#104547]' : 'bg-[#104547] text-[#D2D6EF]'}`}>
                          {g.name}: {isSubmitted ? 'SUBMITTED ✓' : 'TYPING...'}
                        </span>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    placeholder={`MUST START WITH "${currentPrefix}"`}
                    value={blockInput}
                    onChange={(e) => {
                      setBlockInput(e.target.value);
                      setMasterBlockError('');
                    }}
                    className="w-full text-center bg-[#104547] text-[#D2D6EF] font-black text-xl px-4 py-4 rounded-2xl border-3 border-[#082122] focus:outline-none focus:border-[#70A37F] uppercase"
                    required
                  />

                  {masterBlockError && (
                    <div className="text-xs font-black text-red-400 bg-red-950/60 p-3 rounded-xl border border-red-500/40 flex items-center justify-center gap-2">
                      <Ban className="w-4 h-4 text-red-400 shrink-0" />
                      <span>{masterBlockError}</span>
                    </div>
                  )}

                  {masterBlockSuccessMsg && (
                    <div className="text-xs font-black text-amber-400 bg-amber-950/60 p-3 rounded-xl border border-amber-500/40 animate-pulse flex items-center justify-center gap-2">
                      <Ban className="w-4 h-4 text-amber-400" />
                      <span>{masterBlockSuccessMsg}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-[#70A37F] text-[#104547] font-black text-xl py-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 uppercase cursor-pointer flex items-center justify-center gap-2.5"
                  >
                    <Ban className="w-6 h-6 text-[#104547]" />
                    <span>BLOCK THIS WORD!</span>
                  </button>
                </form>
              )}

              {roomState.phase === 'clue_debate' && (
                <div className="space-y-4 py-6">
                  <Loader2 className="w-10 h-10 text-[#70A37F] mx-auto animate-spin" />
                  <h2 className="text-xl font-black text-[#D2D6EF] uppercase">
                    GUESSERS ARE DEBATING A CLUE...
                  </h2>
                </div>
              )}

              {(roomState.phase === 'round_result' || roomState.phase === 'game_over') && renderOutcomeCard()}

            </div>
          )}

          {/* GUESSER CONTROLLER CARD */}
          {!isMaster && (
            <div className="space-y-4">
              <div className="bg-[#0B2F30] p-6 sm:p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-6 text-center">
                
                {roomState.phase === 'setup' && (
                  <div className="space-y-4 py-4">
                    <Sparkles className="w-10 h-10 text-[#70A37F] mx-auto animate-pulse" />
                    <h2 className="text-2xl font-black text-[#D2D6EF] uppercase">
                      YOU ARE A GUESSER!
                    </h2>
                    <p className="text-sm font-bold text-[#70A37F]">
                      Waiting for the host to start the game...
                    </p>
                  </div>
                )}

                {roomState.phase === 'word_selection' && (
                  <div className="space-y-4 py-6">
                    <Loader2 className="w-10 h-10 text-[#70A37F] mx-auto animate-spin" />
                    <h2 className="text-xl font-black text-[#D2D6EF] uppercase">
                      WORD MASTER IS CHOOSING A WORD...
                    </h2>
                    <p className="text-sm font-bold text-[#70A37F]">
                      Get ready to debate clue themes!
                    </p>
                  </div>
                )}

                {roomState.phase === 'clue_debate' && (
                  <form onSubmit={handleProposeTheme} className="space-y-4">
                    <div className="text-xs font-black uppercase text-[#70A37F] tracking-widest">
                      WORD STARTS WITH: <span className="text-[#D2D6EF] text-xl font-black">"{currentPrefix}"</span>
                    </div>
                    <h2 className="text-2xl font-black text-[#D2D6EF] uppercase">
                      PROPOSE CLUE THEME
                    </h2>
                    <input
                      type="text"
                      placeholder='E.G. "REPTILE"'
                      value={themeInput}
                      onChange={(e) => setThemeInput(e.target.value)}
                      className="w-full text-center bg-[#104547] text-[#D2D6EF] font-black text-xl px-4 py-4 rounded-2xl border-3 border-[#082122] focus:outline-none focus:border-[#70A37F] uppercase placeholder:text-[#4B5358]"
                      required
                    />
                    <button
                      type="submit"
                      className="w-full bg-[#70A37F] hover:bg-[#81B691] text-[#104547] font-black text-xl py-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 uppercase cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>PROPOSE THEME 💡</span>
                    </button>
                  </form>
                )}

                {/* GUESSERS TYPE GUESS WORD DURING MASTER_BLOCK PHASE */}
                {roomState.phase === 'master_block' && !isGuesserSubmitted && (
                  <form onSubmit={handleGuesserSubmit} className="space-y-4">
                    <div className="flex items-center justify-center gap-2 text-[#70A37F] font-black text-sm uppercase">
                      <Zap className="w-5 h-5 fill-[#70A37F]" />
                      <span>TYPE YOUR GUESS & SIGNAL CONTACT!</span>
                    </div>

                    {/* READINESS BADGES FOR SUBMISSION */}
                    <div className="flex flex-wrap gap-1.5 justify-center py-1">
                      {activeGuessers.map((g: any) => {
                        const isSub = !!(roomState.guesserWords && roomState.guesserWords[g.id]);
                        return (
                          <span key={g.id} className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border border-[#082122] ${isSub ? 'bg-[#70A37F] text-[#104547]' : 'bg-[#104547] text-[#D2D6EF]'}`}>
                            {g.name}: {isSub ? 'SUBMITTED ✓' : 'TYPING...'}
                          </span>
                        );
                      })}
                    </div>

                    <input
                      type="text"
                      placeholder={`MUST START WITH "${currentPrefix}"`}
                      value={guessInput}
                      onChange={(e) => {
                        setGuessInput(e.target.value);
                        setGuessError('');
                      }}
                      className="w-full text-center bg-[#104547] text-[#D2D6EF] font-black text-xl px-4 py-4 rounded-2xl border-3 border-[#082122] focus:outline-none focus:border-[#70A37F] uppercase"
                      required
                    />

                    {guessError && (
                      <div className="text-xs font-black text-amber-400 bg-amber-950/60 p-3 rounded-xl border border-amber-500/40 animate-pulse flex items-center justify-center gap-2">
                        <Ban className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>{guessError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-[#70A37F] text-[#104547] font-black text-2xl py-5 rounded-2xl border-4 border-[#082122] shadow-[6px_6px_0px_0px_#082122] active:translate-y-1 uppercase cursor-pointer flex items-center justify-center gap-2.5"
                    >
                      <Zap className="w-6 h-6 fill-[#104547]" />
                      <span>SIGNAL "CONTACT!" ⚡</span>
                    </button>
                  </form>
                )}

                {!isMaster && isGuesserSubmitted && roomState.phase === 'master_block' && (
                  <div className="text-base font-black text-[#70A37F] flex flex-col items-center gap-3 py-6">
                    <CheckCircle2 className="w-12 h-12 text-[#70A37F]" />
                    <div className="text-xl font-black text-[#D2D6EF] uppercase">
                      ✓ "CONTACT!" SIGNALED!
                    </div>
                    {mySubmittedWord && (
                      <span className="text-sm bg-[#104547] px-4 py-1.5 rounded-xl border border-[#70A37F]/40 font-black text-[#70A37F] uppercase">
                        YOUR WORD: "{mySubmittedWord}"
                      </span>
                    )}
                    <span className="text-xs font-bold text-[#70A37F]">
                      WAITING FOR ALL GUESSERS TO SUBMIT...
                    </span>
                  </div>
                )}

                {(roomState.phase === 'round_result' || roomState.phase === 'game_over') && renderOutcomeCard()}

              </div>

              {/* DIRECT FINAL GUESS BUTTON FOR GUESSERS (ONLY AFTER WORD MASTER LOCKS A WORD) */}
              {roomState.phase !== 'setup' && roomState.phase !== 'word_selection' && roomState.phase !== 'game_over' && (
                <button
                  onClick={() => setShowDirectGuessModal(true)}
                  className="w-full bg-[#0B2F30] hover:bg-[#104547] text-[#70A37F] font-black text-sm py-3.5 rounded-2xl border-3 border-[#082122] shadow-[3px_3px_0px_0px_#082122] active:translate-y-0.5 uppercase cursor-pointer flex items-center justify-center gap-2"
                >
                  <Target className="w-5 h-5 text-[#70A37F]" />
                  <span>🎯 GUESS SECRET WORD DIRECTLY</span>
                </button>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="w-full text-center text-[10px] font-black text-[#70A37F]/60 uppercase tracking-widest pb-2">
          CONTACT CONTROLLER • ROOM {roomId}
        </div>

      </div>

      {/* DIRECT FINAL GUESS MODAL */}
      {showDirectGuessModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#0B2F30] p-6 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-4 text-center">
            <div className="flex justify-between items-center border-b border-[#4B5358]/40 pb-2">
              <h3 className="text-lg font-black text-[#D2D6EF] uppercase flex items-center gap-2">
                <Target className="w-5 h-5 text-[#70A37F]" />
                <span>DIRECT FINAL GUESS</span>
              </h3>
              <button
                onClick={() => setShowDirectGuessModal(false)}
                className="text-[#D2D6EF] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs font-bold text-[#70A37F]">
              Know the secret word? Type it below to try to win the game immediately!
            </p>

            <form onSubmit={handleDirectFinalGuess} className="space-y-4">
              <input
                type="text"
                placeholder="TYPE FULL SECRET WORD"
                value={directGuessInput}
                onChange={(e) => setDirectGuessInput(e.target.value)}
                className="w-full text-center bg-[#104547] text-[#D2D6EF] font-black text-xl px-4 py-3.5 rounded-2xl border-3 border-[#082122] focus:outline-none focus:border-[#70A37F] uppercase"
                required
              />

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-[#70A37F] text-[#104547] font-black text-sm py-3 rounded-xl border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122] uppercase cursor-pointer"
                >
                  SUBMIT GUESS
                </button>
                <button
                  type="button"
                  onClick={() => setShowDirectGuessModal(false)}
                  className="bg-[#104547] text-[#D2D6EF] font-black text-xs px-4 py-3 rounded-xl border-2 border-[#082122] uppercase cursor-pointer"
                >
                  CANCEL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ContactRulesModal isOpen={showRules} onClose={() => setShowRules(false)} />
    </div>
  );
}

export default function ContactPlayPage() {
  return (
    <Suspense fallback={<div className="w-full min-h-[100dvh] bg-[#104547] flex items-center justify-center text-[#D2D6EF] font-black">Loading Controller...</div>}>
      <ContactPlayContent />
    </Suspense>
  );
}
