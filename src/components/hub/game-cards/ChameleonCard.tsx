'use client';

import React from 'react';
import { Users, Clock, Sparkles, Eye, ShieldAlert } from 'lucide-react';

export const ChameleonCard: React.FC = () => {
  return (
    <div className="relative w-full h-full flex flex-col justify-between p-6 sm:p-8 rounded-3xl bg-[#0C1F17] border-4 border-[#1E4D38] shadow-[10px_10px_0px_0px_#00E676] opacity-90 hover:opacity-100 transition-all duration-200 cubic-bezier(0.23,1,0.32,1) overflow-hidden group">
      
      {/* Camouflage Shifting Ambient Pattern */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#00E676]/15 rounded-full blur-3xl pointer-events-none -z-0" />

      {/* Top Bar: Gold Foil Badge & Meta stats */}
      <div className="relative z-10 flex items-center justify-between gap-4 mb-6">
        <div className="bg-[#FFD700] text-[#0C1F17] text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_#00E676]">
          🦎 BLUFF & DECEPTION
        </div>
        <div className="flex items-center gap-3 text-xs font-black text-[#00E676]">
          <span className="flex items-center gap-1.5 bg-[#050D0A] px-3 py-1.5 rounded-xl border border-[#00E676]/40">
            <Users className="w-4 h-4 text-[#FFD700]" />
            3-10 PLAYERS
          </span>
          <span className="flex items-center gap-1.5 bg-[#050D0A] px-3 py-1.5 rounded-xl border border-[#FFD700]/40">
            <Clock className="w-4 h-4 text-[#00E676]" />
            15 MIN
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="relative z-10 space-y-6 my-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Eye className="w-5 h-5 text-[#00E676] animate-pulse" />
              <span className="text-xs font-extrabold text-[#00E676] uppercase tracking-widest">
                Secret Roles & Camouflage
              </span>
            </div>
            <h3 className="text-4xl sm:text-5xl font-black text-white tracking-tight uppercase drop-shadow-[0_0_12px_rgba(0,230,118,0.3)]">
              CHAMELEON
            </h3>
          </div>
          
          <div className="p-3 bg-[#050D0A] rounded-2xl border-2 border-[#00E676] text-[#00E676]">
            <ShieldAlert className="w-8 h-8 text-[#FFD700]" />
          </div>
        </div>

        {/* Secret Identity Masked Preview */}
        <div className="bg-[#050D0A] p-4 rounded-2xl border-2 border-[#1E4D38] space-y-3">
          <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#FFD700]">
            <span>YOUR ROLE: CHAMELEON</span>
            <span className="text-[#00E676]">STATUS: HIDDEN</span>
          </div>

          <div className="bg-[#0C1F17] p-3 rounded-xl border border-[#00E676]/30 flex items-center justify-between">
            <span className="text-xs font-black text-gray-300">SECRET WORD:</span>
            <span className="text-sm font-black text-[#00E676] tracking-widest bg-[#050D0A] px-3 py-1 rounded border border-[#00E676]/50">
              █████████
            </span>
          </div>
          <p className="text-[10px] font-bold text-gray-400 text-center uppercase">
            Blend in with one-word clues without getting caught!
          </p>
        </div>

        <p className="text-gray-300 font-medium text-sm leading-relaxed">
          Everyone knows the secret word except the Chameleon. Give clever clues to prove your innocence or blend in!
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {['Bluffing', 'Deduction', 'Word Game', 'Secret Roles'].map((tag) => (
            <span
              key={tag}
              className="text-[11px] font-black uppercase text-[#00E676] bg-[#050D0A] px-3 py-1 rounded-lg border border-[#00E676]/30"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Coming Soon Footer */}
      <div className="relative z-10 mt-6 pt-4 border-t-2 border-[#1E4D38] flex items-center justify-center">
        <div className="w-full flex items-center justify-center gap-2 bg-[#050D0A] text-[#00E676] font-black text-base py-3.5 rounded-2xl border-2 border-[#00E676]/40 shadow-inner">
          <Sparkles className="w-5 h-5 text-[#FFD700]" />
          <span>COMING SOON • IN DEVELOPMENT</span>
        </div>
      </div>

    </div>
  );
};
