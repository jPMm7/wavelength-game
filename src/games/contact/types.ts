export type ContactPhase = 
  | 'setup'               // Setup players & teams
  | 'word_selection'      // Word Master enters secret word
  | 'clue_debate'         // Guessers debate theme/clue concept
  | 'contact_signaled'    // "CONTACT!" declared, 10s countdown starts
  | 'master_block'        // Word Master attempts to block a word
  | 'simultaneous_reveal' // 3-2-1 reveal of guessers' words
  | 'round_result'        // Reveal if letter is unlocked or blocked
  | 'game_over';          // Word fully revealed or won

export interface ContactPlayer {
  id: string;
  name: string;
  role: 'word_master' | 'guesser';
  score: number;
  avatarColor?: string;
}

export interface ContactRoundResult {
  success: boolean;
  unlockedLetter?: string;
  reason: 'matched' | 'blocked' | 'mismatched' | 'invalid_block';
  blockedWord?: string;
  guesserWords?: string[];
  guesserSubmissions?: Array<{ playerId: string; playerName?: string; word: string }>;
}

export interface ContactState {
  phase: ContactPhase;
  players: ContactPlayer[];
  wordMasterId: string | null;
  secretWord: string;
  revealedCount: number;
  currentTheme: string;
  masterBlockWord: string;
  blockedWords: string[];
  guesserWords: Record<string, string>; // playerId -> word
  proposedThemes: Record<string, string[]>; // theme -> playerIds who agreed
  themeProposers: Record<string, string>; // theme -> original proposer playerId
  contactSignaledPlayers: string[]; // playerIds who signaled CONTACT!
  changeThemeVotes: string[]; // playerIds who voted to change theme
  countdown: number;
  lastResult: ContactRoundResult | null;
  
  // Actions
  setPhase: (phase: ContactPhase) => void;
  setupGame: (players: Array<{ name: string }>) => void;
  setSecretWord: (word: string) => void;
  submitTheme: (theme: string) => void;
  cancelThemeSelection: () => void;
  voteChangeTheme: (playerId: string) => void;
  proposeTheme: (playerId: string, theme: string) => void;
  agreeToTheme: (playerId: string, theme: string) => void;
  signalContact: () => void;
  playerSignalContact: (playerId: string) => void;
  attemptMasterBlock: (blockWord: string) => boolean; // returns true if blocked valid word
  submitGuesserWord: (playerId: string, word: string) => void;
  evaluateRound: (playersList?: Array<{ id: string; name: string }>) => void;
  nextRound: () => void;
  playAgainSamePlayers: () => void;
  resetGame: () => void;
}
