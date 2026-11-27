'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Users, Clock, Sparkles, Zap, Trophy } from 'lucide-react';

export const TriviaClashCard: React.FC = () => {
  return (
    <div className="relative w-full h-full flex flex-col justify-between p-6 sm:p-8 rounded-3xl bg-[#120826] border-4 border-[#FF007A] shadow-[10px_10px_0px_0px_#00F0FF] opacity-90 hover:opacity-100 transition-all duration-200 cubic-bezier(0.23,1,0.32,1) overflow-hidden group">
      
      {/* Neon Ambient Grid Line Effect */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#00F0FF0A_1px,transparent_1px),linear-gradient(to_bottom,#00F0FF0A_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] pointer-events-none -z-0" />
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF007A]/20 rounded-full blur-3xl pointer-events-none -z-0" />

      {/* Top Bar: Badge & Meta stats */}
      <div className="relative z-10 flex items-center justify-between gap-4 mb-6">
        <div className="bg-[#FF007A] text-white text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_#00F0FF]">
          ⚡ QUIZ BATTLE ROYALE
        </div>
        <div className="flex items-center gap-3 text-xs font-black text-[#00F0FF]">
          <span className="flex items-center gap-1.5 bg-[#050110] px-3 py-1.5 rounded-xl border border-[#00F0FF]/40">
            <Users className="w-4 h-4 text-[#FF007A]" />
            2-8 PLAYERS
          </span>
          <span className="flex items-center gap-1.5 bg-[#050110] px-3 py-1.5 rounded-xl border border-[#FF007A]/40">
            <Clock className="w-4 h-4 text-[#00F0FF]" />
            15 MIN
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="relative z-10 space-y-6 my-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-5 h-5 text-[#00F0FF] animate-pulse" />
              <span className="text-xs font-extrabold text-[#00F0FF] uppercase tracking-widest">
                Category Showdown & Speed
              </span>
            </div>
            <h3 className="text-4xl sm:text-5xl font-black text-white tracking-tight uppercase drop-shadow-[0_0_12px_rgba(0,240,255,0.4)]">
              TRIVIA CLASH
            </h3>
          </div>
          
          <div className="p-3 bg-[#050110] rounded-2xl border-2 border-[#00F0FF] text-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.3)]">
            <Trophy className="w-8 h-8" />
          </div>
        </div>

        {/* Quiz Buzzer Interactive Preview */}
        <div className="bg-[#050110] p-4 rounded-2xl border-2 border-[#FF007A]/40 space-y-3">
          <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#00F0FF]">
            <span>CATEGORY: POP CULTURE</span>
            <span className="text-[#FF007A] animate-pulse">2X SCORE MULTIPLIER</span>
          </div>

          {/* 4 Buzzer Buttons */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'A. SYNTHWAVE', color: 'bg-[#FF007A]/20 border-[#FF007A] text-[#FF007A]' },
              { label: 'B. CYBERPUNK', color: 'bg-[#00F0FF]/20 border-[#00F0FF] text-[#00F0FF]' },
              { label: 'C. RETRO WAVE', color: 'bg-[#FFD700]/20 border-[#FFD700] text-[#FFD700]' },
              { label: 'D. ARCADE 80s', color: 'bg-purple-500/20 border-purple-500 text-purple-400' },
            ].map((buzzer, idx) => (
              <div
                key={idx}
                className={`p-2 rounded-xl border text-xs font-black text-center ${buzzer.color}`}
              >
                {buzzer.label}
              </div>
            ))}
          </div>
        </div>

        <p className="text-gray-300 font-medium text-sm leading-relaxed">
          Fast-paced trivia showdown! Choose category matchups, place secret bets, and buzz in before your friends!
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {['Quiz', 'Category', 'Speed', 'Betting'].map((tag) => (
            <span
              key={tag}
              className="text-[11px] font-black uppercase text-[#00F0FF] bg-[#050110] px-3 py-1 rounded-lg border border-[#00F0FF]/30"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Coming Soon Footer */}
      <div className="relative z-10 mt-6 pt-4 border-t-2 border-[#FF007A]/30 flex items-center justify-center">
        <div className="w-full flex items-center justify-center gap-2 bg-[#050110] text-[#00F0FF] font-black text-base py-3.5 rounded-2xl border-2 border-[#00F0FF]/50 shadow-inner">
          <Sparkles className="w-5 h-5 text-[#FF007A]" />
          <span>COMING SOON • IN DEVELOPMENT</span>
        </div>
      </div>

    </div>
  );
};
