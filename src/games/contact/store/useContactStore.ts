import { create } from 'zustand';
import { ContactState, ContactPlayer } from '../types';

export const useContactStore = create<ContactState>((set, get) => ({
  phase: 'setup',
  players: [],
  wordMasterId: null,
  secretWord: '',
  revealedCount: 1,
  currentTheme: '',
  masterBlockWord: '',
  blockedWords: [],
  guesserWords: {},
  proposedThemes: {},
  themeProposers: {},
  contactSignaledPlayers: [],
  changeThemeVotes: [],
  countdown: 10,
  lastResult: null,

  setPhase: (phase) => set({ phase }),

  setupGame: (playerInputs) => {
    const players: ContactPlayer[] = playerInputs.map((p, idx) => ({
      id: `player-${idx + 1}`,
      name: p.name || `Player ${idx + 1}`,
      role: idx === 0 ? 'word_master' : 'guesser',
      score: 0,
      avatarColor: ['#70A37F', '#104547', '#4B5358', '#D2D6EF'][idx % 4],
    }));

    set({
      phase: 'word_selection',
      players,
      wordMasterId: players[0].id,
      secretWord: '',
      revealedCount: 1,
      currentTheme: '',
      masterBlockWord: '',
      blockedWords: [],
      guesserWords: {},
      proposedThemes: {},
      themeProposers: {},
      contactSignaledPlayers: [],
      changeThemeVotes: [],
      lastResult: null,
    });
  },

  setSecretWord: (word) => {
    const cleanWord = word.trim().toUpperCase();
    if (!cleanWord) return;

    set({
      secretWord: cleanWord,
      revealedCount: 1,
      phase: 'clue_debate',
      currentTheme: '',
      blockedWords: [],
      guesserWords: {},
      proposedThemes: {},
      themeProposers: {},
      contactSignaledPlayers: [],
      changeThemeVotes: [],
      lastResult: null,
    });
  },

  submitTheme: (theme) => {
    const cleanTheme = theme.trim().toUpperCase();
    set((state) => {
      const updatedProposers: Record<string, string> = { ...(state.themeProposers || {}) };
      const resetProposedThemes: Record<string, string[]> = {};

      Object.entries(state.proposedThemes || {}).forEach(([tWord, pids]) => {
        const proposer = updatedProposers[tWord] || (pids && pids[0]) || 'system';
        updatedProposers[tWord] = proposer;
        resetProposedThemes[tWord] = [proposer];
      });

      if (cleanTheme) {
        if (!updatedProposers[cleanTheme]) {
          updatedProposers[cleanTheme] = 'system';
        }
        if (!(cleanTheme in resetProposedThemes)) {
          resetProposedThemes[cleanTheme] = [updatedProposers[cleanTheme]];
        }
      }

      return {
        currentTheme: cleanTheme,
        phase: 'master_block',
        themeProposers: updatedProposers,
        proposedThemes: resetProposedThemes,
        blockedWords: [],
        guesserWords: {},
        contactSignaledPlayers: [],
        changeThemeVotes: [],
      };
    });
  },

  cancelThemeSelection: () => {
    set((state) => {
      const updatedProposers: Record<string, string> = { ...(state.themeProposers || {}) };
      const resetProposedThemes: Record<string, string[]> = {};

      Object.entries(state.proposedThemes || {}).forEach(([tWord, pids]) => {
        const proposer = updatedProposers[tWord] || (pids && pids[0]) || 'system';
        updatedProposers[tWord] = proposer;
        resetProposedThemes[tWord] = [proposer];
      });

      if (state.currentTheme && !(state.currentTheme in resetProposedThemes)) {
        const proposer = updatedProposers[state.currentTheme] || 'system';
        resetProposedThemes[state.currentTheme] = [proposer];
      }

      return {
        currentTheme: '',
        phase: 'clue_debate',
        themeProposers: updatedProposers,
        proposedThemes: resetProposedThemes,
        blockedWords: [],
        contactSignaledPlayers: [],
        changeThemeVotes: [],
        guesserWords: {},
      };
    });
  },

  voteChangeTheme: (playerId) => {
    set((state) => {
      const existing = state.changeThemeVotes || [];
      if (existing.includes(playerId)) return state;
      return {
        changeThemeVotes: [...existing, playerId],
      };
    });
  },

  proposeTheme: (playerId, theme) => {
    const cleanTheme = theme.trim().toUpperCase();
    if (!cleanTheme) return;

    set((state) => {
      const updatedProposers: Record<string, string> = { ...(state.themeProposers || {}) };
      if (!updatedProposers[cleanTheme]) {
        updatedProposers[cleanTheme] = playerId;
      }

      const newProposed: Record<string, string[]> = { ...(state.proposedThemes || {}) };

      // Initialize the newly proposed theme with its proposer's vote
      const existingForClean = newProposed[cleanTheme] || [];
      newProposed[cleanTheme] = existingForClean.includes(playerId)
        ? existingForClean
        : [...existingForClean, playerId];

      // Ensure EVERY theme in the pool retains at least its creator's vote
      Object.entries(newProposed).forEach(([tWord, pids]) => {
        const creator = updatedProposers[tWord] || (pids && pids[0]) || playerId;
        updatedProposers[tWord] = creator;
        if (!pids.includes(creator)) {
          newProposed[tWord] = [...pids, creator];
        }
      });

      return {
        themeProposers: updatedProposers,
        proposedThemes: newProposed,
      };
    });
  },

  agreeToTheme: (playerId, theme) => {
    const cleanTheme = theme.trim().toUpperCase();
    if (!cleanTheme) return;

    set((state) => {
      const updatedProposers: Record<string, string> = { ...(state.themeProposers || {}) };
      if (!updatedProposers[cleanTheme]) {
        updatedProposers[cleanTheme] = playerId;
      }

      const newProposed: Record<string, string[]> = { ...(state.proposedThemes || {}) };
      const currentAgreed = newProposed[cleanTheme] || [];
      const isCreator = updatedProposers[cleanTheme] === playerId;

      if (currentAgreed.includes(playerId)) {
        // Non-creators can toggle off; creators always keep their vote
        if (!isCreator) {
          newProposed[cleanTheme] = currentAgreed.filter((id) => id !== playerId);
        }
      } else {
        newProposed[cleanTheme] = [...currentAgreed, playerId];
      }

      // Ensure EVERY theme in the pool retains at least its creator's vote
      Object.entries(newProposed).forEach(([tWord, pids]) => {
        const creator = updatedProposers[tWord] || (pids && pids[0]) || playerId;
        updatedProposers[tWord] = creator;
        if (!pids.includes(creator)) {
          newProposed[tWord] = [...pids, creator];
        }
      });

      return {
        themeProposers: updatedProposers,
        proposedThemes: newProposed,
      };
    });
  },

  signalContact: () => {
    set({
      phase: 'master_block',
      masterBlockWord: '',
      guesserWords: {},
      contactSignaledPlayers: [],
      countdown: 10,
    });
  },

  playerSignalContact: (playerId) => {
    set((state) => {
      const existing = state.contactSignaledPlayers || [];
      if (existing.includes(playerId)) return state;
      return {
        contactSignaledPlayers: [...existing, playerId],
      };
    });
  },

  attemptMasterBlock: (blockWord) => {
    const { secretWord, revealedCount, blockedWords } = get();
    const cleanBlock = blockWord.trim().toUpperCase();
    const prefix = secretWord.substring(0, revealedCount);

    // Rule: Cannot block if it doesn't match revealed prefix
    if (!cleanBlock.startsWith(prefix)) {
      return false;
    }

    // Rule: Cannot block your own secret word!
    if (cleanBlock === secretWord) {
      return false;
    }

    // Instantly add to Unavailable Word Pool!
    const updatedBlocked = blockedWords.includes(cleanBlock) ? blockedWords : [...blockedWords, cleanBlock];
    set({ blockedWords: updatedBlocked });
    return true;
  },

  submitGuesserWord: (playerId, word) => {
    set((state) => ({
      guesserWords: {
        ...state.guesserWords,
        [playerId]: word.trim().toUpperCase(),
      },
    }));
  },

  evaluateRound: (playersList) => {
    const { secretWord, revealedCount, blockedWords, guesserWords, players } = get();
    const prefix = secretWord.substring(0, revealedCount);
    const wordList = Object.values(guesserWords);

    if (wordList.length === 0) return;

    const guesserSubmissions = Object.entries(guesserWords).map(([pid, word]) => {
      const p = playersList?.find((player) => player.id === pid) || players.find((player) => player.id === pid);
      return { playerId: pid, playerName: p ? p.name : pid, word };
    });

    const awardPoints = (role: 'word_master' | 'guesser', delta: number) =>
      players.map((p) => (p.role === role ? { ...p, score: (p.score || 0) + delta } : p));

    // 1. Check if any guesser submitted a word that was blocked by the Master
    const blockedSubmission = wordList.find((w) => blockedWords.includes(w));
    if (blockedSubmission) {
      set({
        phase: 'round_result',
        players: awardPoints('word_master', 1),
        lastResult: {
          success: false,
          reason: 'blocked',
          blockedWord: blockedSubmission,
          guesserWords: wordList,
          guesserSubmissions,
        },
      });
      return;
    }

    // 2. Evaluate if all guessers submitted matching valid words
    const firstWord = wordList[0];
    const allMatch = wordList.every((w) => w === firstWord);
    const validPrefix = firstWord.startsWith(prefix);

    if (allMatch && validPrefix) {
      const newRevealedCount = revealedCount + 1;
      const isGameOver = newRevealedCount >= secretWord.length || firstWord === secretWord;

      set({
        revealedCount: Math.min(newRevealedCount, secretWord.length),
        phase: isGameOver ? 'game_over' : 'round_result',
        players: awardPoints('guesser', isGameOver ? 3 : 1),
        lastResult: {
          success: true,
          unlockedLetter: secretWord[revealedCount],
          reason: 'matched',
          guesserWords: wordList,
          guesserSubmissions,
        },
      });
    } else {
      set({
        phase: 'round_result',
        players: awardPoints('word_master', 1),
        lastResult: {
          success: false,
          reason: 'mismatched',
          guesserWords: wordList,
          guesserSubmissions,
        },
      });
    }
  },

  nextRound: () => {
    const { secretWord, revealedCount, proposedThemes, themeProposers, currentTheme } = get();
    if (revealedCount >= secretWord.length) {
      set({ phase: 'game_over' });
    } else {
      const updatedProposers: Record<string, string> = { ...(themeProposers || {}) };
      const resetProposedThemes: Record<string, string[]> = {};
      
      // Preserve ALL proposed themes from this round!
      Object.entries(proposedThemes || {}).forEach(([tWord, pids]) => {
        const proposer = updatedProposers[tWord] || (pids && pids[0]) || 'system';
        updatedProposers[tWord] = proposer;
        resetProposedThemes[tWord] = [proposer];
      });

      if (currentTheme && !(currentTheme in resetProposedThemes)) {
        const proposer = updatedProposers[currentTheme] || 'system';
        resetProposedThemes[currentTheme] = [proposer];
      }

      set({
        phase: 'clue_debate',
        currentTheme: '',
        masterBlockWord: '',
        guesserWords: {},
        proposedThemes: resetProposedThemes,
        themeProposers: updatedProposers,
        contactSignaledPlayers: [],
        changeThemeVotes: [],
        lastResult: null,
      });
    }
  },

  playAgainSamePlayers: () => {
    set({
      phase: 'word_selection',
      secretWord: '',
      revealedCount: 1,
      currentTheme: '',
      masterBlockWord: '',
      blockedWords: [],
      guesserWords: {},
      proposedThemes: {},
      themeProposers: {},
      contactSignaledPlayers: [],
      changeThemeVotes: [],
      lastResult: null,
    });
  },

  resetGame: () => {
    set({
      phase: 'setup',
      players: [],
      wordMasterId: null,
      secretWord: '',
      revealedCount: 1,
      currentTheme: '',
      masterBlockWord: '',
      blockedWords: [],
      guesserWords: {},
      proposedThemes: {},
      lastResult: null,
    });
  },
}));
