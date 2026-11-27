'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import QRCode from 'react-qr-code';
import { useRoomSync } from '@/hooks/useRoomSync';
import { useContactStore } from '@/games/contact/store/useContactStore';
import { LetterDisplay } from '@/games/contact/components/LetterDisplay';
import { Users, ArrowLeft, Copy, Check, Play, Zap, ShieldAlert, Trophy, RefreshCw, X, Eye, EyeOff, Target, Ban, Lightbulb, ThumbsUp, CheckCircle2, Clock, Undo2, HelpCircle, Volume2, VolumeX } from 'lucide-react';
import { ContactRulesModal } from '@/games/contact/components/ContactRulesModal';
import {
  isSoundMuted,
  setSoundMuted,
  playLetterRevealSound,
  playBlockSound,
  playContactSignalSound,
  playVictorySound,
} from '@/games/contact/utils/sound';

interface ContactRoomPlayer {
  id: string;
  name: string;
  role: 'word_master' | 'guesser';
  score: number;
}

function ContactHostContent() {
  const router = useRouter();
  const params = useParams();
  const roomId = (params?.roomId as string) || 'ROOM1';

  const {
    phase,
    secretWord,
    revealedCount,
    currentTheme,
    blockedWords,
    guesserWords,
    proposedThemes,
    contactSignaledPlayers,
    changeThemeVotes,
    lastResult,
    setPhase,
    setSecretWord,
    submitTheme,
    cancelThemeSelection,
    voteChangeTheme,
    proposeTheme,
    agreeToTheme,
    signalContact,
    playerSignalContact,
    attemptMasterBlock,
    evaluateRound,
    nextRound,
    resetGame,
  } = useContactStore();

  const [players, setPlayers] = useState<ContactRoomPlayer[]>([]);
  const [joinUrl, setJoinUrl] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [showJoinDetails, setShowJoinDetails] = useState(true);
  const [directGuessNotification, setDirectGuessNotification] = useState<string | null>(null);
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

  const { channel, isConnected, broadcastMessage } = useRoomSync(roomId);

  const playersRef = useRef(players);
  useEffect(() => {
    playersRef.current = players;
    if (typeof window !== 'undefined') {
      localStorage.setItem(`contact_room_${roomId}`, JSON.stringify({ players }));
    }
  }, [players, roomId]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setJoinUrl(`${window.location.origin}/games/contact/play/${roomId}`);
      const stored = localStorage.getItem(`contact_room_${roomId}`);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed.players) setPlayers(parsed.players);
        } catch (e) {}
      }
    }
  }, [roomId]);

  // Ground truth broadcast state constructor
  const getBroadcastState = (overrides: Record<string, any> = {}) => {
    const store = useContactStore.getState();
    return {
      players: playersRef.current,
      phase: store.phase,
      secretWord: store.secretWord,
      revealedCount: store.revealedCount,
      currentTheme: store.currentTheme,
      masterBlockWord: store.masterBlockWord,
      blockedWords: store.blockedWords,
      guesserWords: store.guesserWords,
      proposedThemes: store.proposedThemes,
      themeProposers: store.themeProposers,
      contactSignaledPlayers: store.contactSignaledPlayers,
      changeThemeVotes: store.changeThemeVotes,
      lastResult: store.lastResult,
      ...overrides,
    };
  };

  // Handle Broadcast Events from Controllers
  useEffect(() => {
    if (!channel) return;

    const handleBroadcast = (payload: any) => {
      const { event, payload: data } = payload;
      const store = useContactStore.getState();

      if (event === 'REQUEST_STATE') {
        broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState());
      } else if (event === 'PLAYER_JOIN') {
        setPlayers((prev) => {
          const existing = prev.find((p) => p.id === data.id);
          const role = existing ? existing.role : (prev.length === 0 ? 'word_master' : 'guesser');
          const score = existing ? (existing.score || 0) : 0;
          const newPlayer: ContactRoomPlayer = { id: data.id, name: data.name, role, score };
          const updated = existing ? prev.map((p) => (p.id === data.id ? newPlayer : p)) : [...prev, newPlayer];
          playersRef.current = updated;
          broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState({ players: updated }));
          return updated;
        });
      } else if (event === 'SUBMIT_SECRET_WORD') {
        store.setSecretWord(data.word);
        broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState());
      } else if (event === 'PROPOSE_THEME') {
        store.proposeTheme(data.playerId, data.theme);

        const currentPlayers = playersRef.current;
        const activeGuessers = currentPlayers.filter((p) => p.role === 'guesser');
        const targetGuesserCount = activeGuessers.length > 0 ? activeGuessers.length : Math.max(1, currentPlayers.length - 1);

        const cleanTheme = data.theme ? data.theme.trim().toUpperCase() : '';
        const updatedThemes = useContactStore.getState().proposedThemes;
        const agreedList = updatedThemes[cleanTheme] || [];

        if (agreedList.length >= targetGuesserCount) {
          store.submitTheme(cleanTheme);
        }

        broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState());
      } else if (event === 'AGREE_THEME') {
        const cleanTheme = (data.theme || '').trim().toUpperCase();
        if (cleanTheme) {
          store.agreeToTheme(data.playerId, cleanTheme);

          const currentPlayers = playersRef.current;
          const activeGuessers = currentPlayers.filter((p) => p.role === 'guesser');
          const targetGuesserCount = activeGuessers.length > 0 ? activeGuessers.length : Math.max(1, currentPlayers.length - 1);

          const updatedThemes = useContactStore.getState().proposedThemes;
          const agreedList = updatedThemes[cleanTheme] || [];

          if (agreedList.length >= targetGuesserCount) {
            store.submitTheme(cleanTheme);
          }

          broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState());
        }
      } else if (event === 'VOTE_CHANGE_THEME') {
        const sender = playersRef.current.find((p) => p.id === data.playerId);
        if (!sender || sender.role === 'guesser') {
          if (data.playerId) store.voteChangeTheme(data.playerId);
          const currentPlayers = playersRef.current;
          const activeGuessers = currentPlayers.filter((p) => p.role === 'guesser');
          const targetGuesserCount = activeGuessers.length > 0 ? activeGuessers.length : Math.max(1, currentPlayers.length - 1);
          const updatedVotes = useContactStore.getState().changeThemeVotes || [];

          if (updatedVotes.length >= targetGuesserCount) {
            store.cancelThemeSelection();
          }
          broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState());
        }
      } else if (event === 'SIGNAL_CONTACT') {
        store.playerSignalContact(data.playerId);

        const currentPlayers = playersRef.current;
        const activeGuessers = currentPlayers.filter((p) => p.role === 'guesser');
        const targetGuesserCount = activeGuessers.length > 0 ? activeGuessers.length : Math.max(1, currentPlayers.length - 1);

        const updatedSignaled = useContactStore.getState().contactSignaledPlayers || [];
        if (updatedSignaled.length >= targetGuesserCount) {
          store.signalContact();
        }

        broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState());
      } else if (event === 'MASTER_BLOCK') {
        store.attemptMasterBlock(data.word);
        broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState());
      } else if (event === 'SUBMIT_GUESSER_WORD') {
        store.submitGuesserWord(data.playerId, data.word);

        const currentPlayers = playersRef.current;
        const activeGuessers = currentPlayers.filter((p) => p.role === 'guesser');
        const targetGuesserCount = activeGuessers.length > 0 ? activeGuessers.length : Math.max(1, currentPlayers.length - 1);

        const updatedGuesserWords = useContactStore.getState().guesserWords;
        const submittedCount = Object.keys(updatedGuesserWords).length;

        if (submittedCount >= targetGuesserCount) {
          store.evaluateRound(currentPlayers);
          const evalState = useContactStore.getState();
          if (evalState.lastResult) {
            const deltaRole = evalState.lastResult.success ? 'guesser' : 'word_master';
            const deltaPts = evalState.lastResult.success
              ? evalState.phase === 'game_over'
                ? 3
                : 1
              : 1;
            const scoredPlayers = currentPlayers.map((p) =>
              p.role === deltaRole ? { ...p, score: (p.score || 0) + deltaPts } : p
            );
            playersRef.current = scoredPlayers;
            setPlayers(scoredPlayers);
            broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState({ players: scoredPlayers }));
            return;
          }
        }

        broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState());
      } else if (event === 'DIRECT_FINAL_GUESS') {
        const guessWord = data.word ? data.word.trim().toUpperCase() : '';
        const correctSecret = store.secretWord ? store.secretWord.trim().toUpperCase() : '';
        if (guessWord && guessWord === correctSecret) {
          const scoredPlayers = playersRef.current.map((p) => {
            if (p.id === data.playerId) return { ...p, score: (p.score || 0) + 3 };
            if (p.role === 'guesser') return { ...p, score: (p.score || 0) + 1 };
            return p;
          });
          playersRef.current = scoredPlayers;
          setPlayers(scoredPlayers);

          useContactStore.setState({
            phase: 'game_over',
            revealedCount: store.secretWord.length,
            lastResult: {
              success: true,
              reason: 'matched',
              guesserWords: [guessWord],
              guesserSubmissions: [
                {
                  playerId: data.playerId || 'direct-guess',
                  playerName: data.playerName || 'Guesser',
                  word: guessWord,
                },
              ],
            },
          });
          setDirectGuessNotification(`🎯 PERFECT DIRECT GUESS! ${data.playerName} correctly guessed "${store.secretWord}"!`);
          broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState({ players: scoredPlayers }));
        } else {
          setDirectGuessNotification(`❌ Incorrect Direct Guess by ${data.playerName}: "${data.word}"`);
          setTimeout(() => setDirectGuessNotification(null), 4000);
        }
      }
    };

    channel.on('broadcast', { event: '*' }, handleBroadcast);
  }, [channel, roomId]);

  // Broadcast state updates on changes
  useEffect(() => {
    if (isConnected) {
      broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState());
    }
  }, [phase, secretWord, revealedCount, currentTheme, blockedWords, guesserWords, proposedThemes, contactSignaledPlayers, changeThemeVotes, players, lastResult, isConnected]);

  // Sound feedback on key phase/reveal transitions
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

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomId);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleStartGame = () => {
    setPhase('word_selection');
    broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState({ phase: 'word_selection' }));
  };

  const handleNextRound = () => {
    nextRound();
    broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState());
  };

  const handleKickPlayer = (id: string) => {
    const updated = players.filter((p) => p.id !== id);
    setPlayers(updated);
    playersRef.current = updated;
    broadcastMessage('CONTACT_ROOM_STATE', getBroadcastState({ players: updated }));
  };

  const currentStoreGuesserWords = guesserWords || {};
  const guesserWordsCount = Object.keys(currentStoreGuesserWords).length;
  const activeGuessers = players.filter((p) => p.role === 'guesser');
  const totalGuessers = activeGuessers.length || Math.max(1, players.length - 1);
  const proposedThemesList = Object.entries(proposedThemes || {});
  const currentSignaledList = contactSignaledPlayers || [];
  const currentChangeVotesList = changeThemeVotes || [];

  return (
    <div className="min-h-screen bg-[#104547] text-[#D2D6EF] flex flex-col justify-between p-6 lg:p-12 relative selection:bg-[#70A37F] selection:text-[#104547]">
      
      {/* Top Header */}
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between pb-6 border-b-2 border-[#4B5358]/40">
        <button
          onClick={() => {
            broadcastMessage('ROOM_CLOSED', {});
            localStorage.removeItem(`contact_room_${roomId}`);
            router.push('/games/contact');
          }}
          className="flex items-center gap-2 bg-[#0B2F30] hover:bg-[#104547] text-[#D2D6EF] font-black text-xs sm:text-sm px-4 py-2.5 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-0.5 uppercase cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Leave Room</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowRules(true)}
            className="flex items-center gap-1.5 bg-[#0B2F30] hover:bg-[#104547] text-[#70A37F] font-black text-xs px-3 py-2 rounded-xl border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122] active:translate-y-0.5 uppercase cursor-pointer"
            title="How to Play"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Rules</span>
          </button>

          <button
            onClick={toggleMute}
            className="p-2 bg-[#0B2F30] hover:bg-[#104547] text-[#70A37F] rounded-xl border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122] cursor-pointer"
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Hide/Show QR & Room Code Toggle Button */}
          <button
            onClick={() => setShowJoinDetails(!showJoinDetails)}
            className="flex items-center gap-2 bg-[#0B2F30] hover:bg-[#104547] text-[#70A37F] font-black text-xs px-3.5 py-2 rounded-xl border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122] active:translate-y-0.5 uppercase cursor-pointer"
            title="Toggle Room Code & QR Code visibility"
          >
            {showJoinDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{showJoinDetails ? 'Hide Join Info' : 'Show Join Info'}</span>
          </button>

          <span className="text-xs font-black uppercase text-[#70A37F] tracking-widest bg-[#0B2F30] px-4 py-2 rounded-xl border border-[#70A37F]/30">
            ROOM: {showJoinDetails ? roomId : '••••'}
          </span>

          <button
            onClick={resetGame}
            className="p-2 bg-[#0B2F30] text-[#70A37F] rounded-xl border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122]"
            title="Reset Game"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Direct Final Guess Banner */}
      {directGuessNotification && (
        <div className="w-full max-w-4xl mx-auto my-3 p-4 bg-[#0B2F30] border-3 border-[#70A37F] rounded-2xl text-[#D2D6EF] font-black text-center text-lg shadow-[6px_6px_0px_0px_#082122] flex items-center justify-center gap-3">
          <Target className="w-6 h-6 text-[#70A37F]" />
          <span>{directGuessNotification}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto flex flex-col xl:flex-row gap-12 xl:gap-24 my-auto py-8">
        
        {/* Left Side: Room Code & QR Display (Toggled Together) */}
        <div className="flex-1 flex flex-col items-center xl:items-start text-center xl:text-left space-y-8">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-[#70A37F] mb-2 flex items-center justify-center xl:justify-start gap-2">
              <span>SCAN OR ENTER ROOM CODE</span>
              {showJoinDetails && (
                <button
                  onClick={handleCopyCode}
                  className="p-1.5 bg-[#0B2F30] text-[#D2D6EF] hover:text-[#70A37F] rounded-lg border border-[#082122]"
                >
                  {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              )}
            </h2>

            <div
              onClick={showJoinDetails ? handleCopyCode : undefined}
              className="text-7xl sm:text-8xl font-black text-[#D2D6EF] tracking-widest drop-shadow-[6px_6px_0px_#082122] cursor-pointer"
            >
              {showJoinDetails ? roomId : '••••'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border-6 border-[#082122] shadow-[8px_8px_0px_0px_#082122] inline-block">
            {showJoinDetails ? (
              joinUrl ? (
                <QRCode value={joinUrl} size={220} className="w-44 h-44 sm:w-56 sm:h-56" />
              ) : (
                <div className="w-44 h-44 bg-gray-200 animate-pulse flex items-center justify-center">
                  <span className="text-gray-400 font-bold">Generating...</span>
                </div>
              )
            ) : (
              <div className="w-44 h-44 sm:w-56 sm:h-56 bg-[#0B2F30] text-[#70A37F] flex flex-col items-center justify-center gap-2 p-4 text-center rounded-2xl">
                <EyeOff className="w-10 h-10" />
                <span className="text-xs font-black uppercase">QR Code Hidden</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Game TV Host Display & Player Roster */}
        <div className="flex-1 w-full bg-[#0B2F30] p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-6">
          
          {/* Player Roster Header */}
          <div className="flex justify-between items-center border-b-2 border-[#4B5358]/30 pb-4">
            <h3 className="text-2xl font-black text-[#D2D6EF] flex items-center gap-3 uppercase">
              <Users className="w-7 h-7 text-[#70A37F]" />
              <span>CONNECTED PLAYERS ({players.length})</span>
            </h3>
          </div>

          {/* Roster List */}
          <div className="flex flex-wrap gap-3">
            {players.length === 0 ? (
              <div className="w-full text-center py-6 text-[#70A37F] font-bold text-sm uppercase">
                Waiting for players to scan QR code...
              </div>
            ) : (
              players.map((p, idx) => (
                <div
                  key={p.id}
                  className={`px-4 py-2 rounded-xl font-black text-sm border-2 shadow-[2px_2px_0px_0px_#082122] flex items-center gap-2 ${
                    idx === 0
                      ? 'bg-[#70A37F] text-[#104547] border-[#082122]'
                      : 'bg-[#104547] text-[#D2D6EF] border-[#082122]'
                  }`}
                >
                  <span>{p.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-black ${idx === 0 ? 'bg-[#082122]/30 text-[#104547]' : 'bg-[#082122] text-[#70A37F]'}`}>
                    {p.score || 0} pts
                  </span>
                  {idx === 0 ? (
                    <span className="text-[10px] bg-[#104547] text-[#70A37F] px-2 py-0.5 rounded-md uppercase">MASTER</span>
                  ) : (
                    <button onClick={() => handleKickPlayer(p.id)} className="hover:text-red-400">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          {/* START GAME BUTTON IN LOBBY PHASE */}
          {phase === 'setup' && (
            <button
              onClick={handleStartGame}
              disabled={players.length < 2}
              className="w-full bg-[#70A37F] hover:bg-[#81B691] disabled:opacity-50 disabled:cursor-not-allowed text-[#104547] font-black text-2xl py-5 rounded-2xl border-4 border-[#082122] shadow-[6px_6px_0px_0px_#082122] active:translate-y-1 uppercase cursor-pointer flex items-center justify-center gap-3"
            >
              <Play className="w-7 h-7 fill-[#104547]" />
              <span>START CONTACT GAME</span>
            </button>
          )}

          {/* TV Host Board Display */}
          {phase !== 'setup' && secretWord && (
            <div className="pt-4 border-t-2 border-[#4B5358]/30 text-center space-y-4">
              <span className="text-xs font-black uppercase tracking-widest text-[#70A37F]">
                SECRET WORD PROGRESS
              </span>

              <LetterDisplay word={secretWord} revealedCount={revealedCount} />

              {/* HIGH-CLARITY PROMINENT SELECTED THEME BANNER */}
              {currentTheme && phase !== 'clue_debate' && (
                <div className="bg-[#104547] p-6 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-3 my-4 text-center">
                  <div className="text-xs font-black uppercase text-[#70A37F] tracking-widest flex items-center justify-center gap-2">
                    <Zap className="w-5 h-5 fill-[#70A37F]" />
                    <span>SELECTED CLUE THEME</span>
                  </div>
                  <div className="text-4xl sm:text-5xl font-black text-[#D2D6EF] tracking-wide uppercase drop-shadow-[2px_2px_0px_#082122]">
                    "{currentTheme}"
                  </div>

                  {phase === 'master_block' && (
                    <div className="pt-1">
                      <span className="bg-[#0B2F30] text-[#70A37F] font-black text-xs px-4 py-2 rounded-xl border border-[#082122] uppercase inline-flex items-center gap-2">
                        <Undo2 className="w-4 h-4" />
                        <span>CHANGE THEME VOTES: {currentChangeVotesList.length} / {totalGuessers}</span>
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* DYNAMIC PROPOSED THEMES SECTION */}
              {phase === 'clue_debate' && proposedThemesList.length > 0 && (
                <div className="bg-[#104547] p-4 rounded-2xl border-2 border-[#70A37F]/50 space-y-2">
                  <div className="text-xs font-black uppercase text-[#70A37F] flex items-center gap-1.5 justify-center">
                    <Lightbulb className="w-4 h-4 text-[#70A37F]" />
                    <span>PROPOSED THEMES (NEED {totalGuessers} GUESSER AGREEMENTS)</span>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {proposedThemesList.map(([tWord, agreedPids]) => (
                      <span
                        key={tWord}
                        className={`text-sm font-black px-3.5 py-1.5 rounded-xl border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122] uppercase flex items-center gap-2 ${
                          agreedPids.length >= totalGuessers
                            ? 'bg-[#70A37F] text-[#104547]'
                            : 'bg-[#0B2F30] text-[#D2D6EF]'
                        }`}
                      >
                        <Lightbulb className="w-4 h-4" />
                        <span>"{tWord}"</span>
                        <span className="text-xs opacity-90">({agreedPids.length}/{totalGuessers})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* MASTER BLOCK RACE PHASE READINESS INDICATORS */}
              {phase === 'master_block' && (
                <div className="p-5 bg-amber-950/40 border-3 border-amber-500/50 rounded-3xl space-y-3 shadow-[4px_4px_0px_0px_#082122]">
                  <div className="text-xs font-black uppercase text-amber-400 tracking-widest flex items-center justify-center gap-2">
                    <ShieldAlert className="w-5 h-5" />
                    <span>GUESSER SUBMISSIONS ({guesserWordsCount} / {totalGuessers} SUBMITTED)</span>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center pt-1">
                    {activeGuessers.map((g) => {
                      const isSubmitted = !!currentStoreGuesserWords[g.id];
                      return (
                        <div
                          key={g.id}
                          className={`px-4 py-2 rounded-xl text-xs font-black uppercase border-2 shadow-[2px_2px_0px_0px_#082122] flex items-center gap-2 ${
                            isSubmitted
                              ? 'bg-[#70A37F] text-[#104547] border-[#082122]'
                              : 'bg-[#104547] text-[#D2D6EF] border-[#082122]'
                          }`}
                        >
                          {isSubmitted ? <CheckCircle2 className="w-4 h-4 text-[#104547]" /> : <Clock className="w-4 h-4 text-amber-400 animate-spin" />}
                          <span>{g.name} {isSubmitted ? 'SUBMITTED ✓' : 'TYPING...'}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* UNAVAILABLE WORD POOL */}
              {blockedWords && blockedWords.length > 0 && (
                <div className="bg-[#104547] p-4 rounded-2xl border-2 border-amber-500/50 space-y-2">
                  <div className="text-xs font-black uppercase text-amber-400 flex items-center gap-1.5 justify-center">
                    <ShieldAlert className="w-4 h-4" />
                    <span>UNAVAILABLE WORD POOL ({blockedWords.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {blockedWords.map((word, i) => (
                      <span key={i} className="bg-amber-950/80 text-amber-300 border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122] text-sm font-black px-3.5 py-1.5 rounded-xl uppercase flex items-center gap-2">
                        <Ban className="w-4 h-4 text-amber-400" />
                        <span>{word}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {phase === 'round_result' && lastResult && (
                <div className="p-5 bg-[#104547] border-3 border-[#082122] rounded-3xl space-y-4 shadow-[4px_4px_0px_0px_#082122]">
                  {/* Outcome Banner */}
                  {lastResult.reason === 'matched' && (
                    <div className="text-[#70A37F] font-black text-2xl uppercase tracking-wide">
                      ✓ SUCCESSFUL CONTACT! Letter unlocked: "{lastResult.unlockedLetter}"
                    </div>
                  )}
                  {lastResult.reason === 'blocked' && (
                    <div className="text-amber-400 font-black text-2xl uppercase tracking-wide flex items-center justify-center gap-2">
                      <Ban className="w-7 h-7 text-amber-400" />
                      <span>BLOCKED BY WORD MASTER! ("{lastResult.blockedWord}")</span>
                    </div>
                  )}
                  {lastResult.reason === 'mismatched' && (
                    <div className="text-red-400 font-black text-2xl uppercase tracking-wide">
                      ✕ WORDS MISMATCHED! Letter remains locked.
                    </div>
                  )}

                  {/* Breakdown of Each Guesser's Submitted Word */}
                  {lastResult.guesserSubmissions && lastResult.guesserSubmissions.length > 0 && (
                    <div className="bg-[#0B2F30] p-4 rounded-2xl border-2 border-[#082122] space-y-2 text-left">
                      <div className="text-xs font-black uppercase text-[#70A37F] text-center border-b border-[#4B5358]/30 pb-2">
                        GUESSERS' SUBMITTED WORDS
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {lastResult.guesserSubmissions.map((sub, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-[#104547] px-4 py-2.5 rounded-xl border border-[#082122] shadow-[2px_2px_0px_0px_#082122]">
                            <span className="font-bold text-[#D2D6EF] text-sm">{sub.playerName}:</span>
                            <span className="font-black text-[#70A37F] text-base tracking-wider uppercase">"{sub.word}"</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleNextRound}
                    className="w-full bg-[#70A37F] hover:bg-[#81B691] text-[#104547] font-black text-xl py-4 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 uppercase cursor-pointer"
                  >
                    TRY NEW CLUE / NEXT ROUND →
                  </button>
                </div>
              )}

              {phase === 'game_over' && (
                <div className="p-6 bg-[#70A37F]/20 border-3 border-[#70A37F] rounded-3xl text-center space-y-4">
                  <Trophy className="w-12 h-12 text-[#70A37F] mx-auto" />
                  <h3 className="text-3xl font-black text-[#D2D6EF] uppercase">
                    VICTORY! SECRET WORD REVEALED!
                  </h3>
                  <div className="text-4xl font-black text-[#70A37F]">"{secretWord}"</div>
                  <button
                    onClick={resetGame}
                    className="w-full bg-[#70A37F] text-[#104547] font-black text-xl py-3.5 rounded-xl border-2 border-[#082122] uppercase cursor-pointer"
                  >
                    PLAY AGAIN ↺
                  </button>
                </div>
              )}

            </div>
          )}

        </div>

      </div>

      <ContactRulesModal isOpen={showRules} onClose={() => setShowRules(false)} />
    </div>
  );
}

export default function ContactHostPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#104547] flex items-center justify-center text-[#D2D6EF] font-black">Loading Room...</div>}>
      <ContactHostContent />
    </Suspense>
  );
}
