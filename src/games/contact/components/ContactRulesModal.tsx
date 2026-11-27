'use client';

import React from 'react';
import { X, HelpCircle, ShieldAlert, Zap, Trophy, Lightbulb, Target } from 'lucide-react';

interface ContactRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ContactRulesModal({ isOpen, onClose }: ContactRulesModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#0B2F30] p-6 sm:p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-5 text-left text-[#D2D6EF]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#4B5358]/40 pb-3">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-6 h-6 text-[#70A37F]" />
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-wide">
              How to Play Contact
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#104547] hover:bg-[#70A37F] hover:text-[#104547] border-2 border-[#082122] transition-colors cursor-pointer"
            aria-label="Close rules"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm">
          <div className="bg-[#104547] p-4 rounded-2xl border-2 border-[#082122] space-y-1.5">
            <div className="font-black text-[#70A37F] uppercase text-xs tracking-wider">
              1. Roles & Secret Word
            </div>
            <p className="font-bold text-[#D2D6EF]/90">
              One player is the <strong>Word Master</strong> and chooses a secret word. Only the first letter is revealed to the <strong>Guessers</strong>.
            </p>
          </div>

          <div className="bg-[#104547] p-4 rounded-2xl border-2 border-[#082122] space-y-1.5">
            <div className="font-black text-[#70A37F] uppercase text-xs tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" />
              <span>2. Propose & Vote on a Theme</span>
            </div>
            <p className="font-bold text-[#D2D6EF]/90">
              Guessers propose clue themes (e.g. &quot;FRUIT&quot;) and vote. When all Guessers agree on the same theme, the round advances. Guessers can also vote to <strong>Change Theme</strong> to return and reset the blocked pool.
            </p>
          </div>

          <div className="bg-[#104547] p-4 rounded-2xl border-2 border-[#082122] space-y-1.5">
            <div className="font-black text-amber-400 uppercase text-xs tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>3. Master Block vs. Contact!</span>
            </div>
            <p className="font-bold text-[#D2D6EF]/90">
              Both Guessers and the Word Master must think of words starting with the <strong>revealed prefix</strong>. The Master can block obvious words into the <strong>Unavailable Word Pool</strong> (except the secret word itself!).
            </p>
          </div>

          <div className="bg-[#104547] p-4 rounded-2xl border-2 border-[#082122] space-y-1.5">
            <div className="font-black text-[#70A37F] uppercase text-xs tracking-wider flex items-center gap-1.5">
              <Zap className="w-4 h-4" />
              <span>4. Unlock Letters & Direct Final Guess</span>
            </div>
            <p className="font-bold text-[#D2D6EF]/90">
              If all Guessers submit the <strong>exact same unblocked word</strong> starting with the prefix, the next letter is unlocked! Guessers can also use <Target className="w-3.5 h-3.5 inline text-[#70A37F]" /> <strong>Direct Final Guess</strong> at any time to win immediately.
            </p>
          </div>

          <div className="bg-[#104547] p-4 rounded-2xl border-2 border-[#082122] space-y-1.5">
            <div className="font-black text-[#70A37F] uppercase text-xs tracking-wider flex items-center gap-1.5">
              <Trophy className="w-4 h-4" />
              <span>5. Scoring (Across Matches)</span>
            </div>
            <p className="font-bold text-[#D2D6EF]/90">
              <strong>+1 pt</strong> to Guessers per unlocked letter • <strong>+1 pt</strong> to the Word Master per blocked or mismatched round • <strong>+3 pts</strong> bonus to Guessers on Victory!
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full bg-[#70A37F] hover:bg-[#81B691] text-[#104547] font-black text-base py-3.5 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-0.5 uppercase cursor-pointer"
        >
          Got It!
        </button>
      </div>
    </div>
  );
}
