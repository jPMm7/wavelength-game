'use client';

import React from 'react';
import { Users, Clock, Sparkles, Shield, Radar } from 'lucide-react';

export const SecretAgentCard: React.FC = () => {
  return (
    <div className="relative w-full h-full flex flex-col justify-between p-6 sm:p-8 rounded-3xl bg-[#18181B] border-4 border-[#3F3F46] shadow-[10px_10px_0px_0px_#FF2A2A] opacity-90 hover:opacity-100 transition-all duration-200 cubic-bezier(0.23,1,0.32,1) overflow-hidden group">
      
      {/* Dark Surveillance Ambient Grid */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF2A2A]/15 rounded-full blur-3xl pointer-events-none -z-0" />

      {/* Top Bar: TOP SECRET Stamp Badge & Meta stats */}
      <div className="relative z-10 flex items-center justify-between gap-4 mb-6">
        <div className="rotate-[4deg] bg-[#FF2A2A] text-white text-xs font-mono font-black uppercase tracking-widest px-4 py-1.5 rounded-lg border-2 border-black shadow-[3px_3px_0px_0px_#000000]">
          [TOP SECRET DOSSIER]
        </div>
        <div className="flex items-center gap-3 text-xs font-mono font-black text-[#FF2A2A]">
          <span className="flex items-center gap-1.5 bg-[#09090A] px-3 py-1.5 rounded-xl border border-[#FF2A2A]/40">
            <Users className="w-4 h-4 text-white" />
            4-10 PLAYERS
          </span>
          <span className="flex items-center gap-1.5 bg-[#09090A] px-3 py-1.5 rounded-xl border border-white/40">
            <Clock className="w-4 h-4 text-[#FF2A2A]" />
            20 MIN
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="relative z-10 space-y-6 my-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Radar className="w-5 h-5 text-[#FF2A2A] animate-spin" style={{ animationDuration: '6s' }} />
              <span className="text-xs font-mono font-extrabold text-[#FF2A2A] uppercase tracking-widest">
                Classified Interrogation
              </span>
            </div>
            <h3 className="text-4xl sm:text-5xl font-black text-white tracking-tight uppercase drop-shadow-[0_0_10px_rgba(255,42,42,0.4)]">
              SECRET AGENT
            </h3>
          </div>
          
          <div className="p-3 bg-[#09090A] rounded-2xl border-2 border-[#FF2A2A] text-[#FF2A2A]">
            <Shield className="w-8 h-8 text-[#FF2A2A]" />
          </div>
        </div>

        {/* Classified Dossier Preview */}
        <div className="bg-[#09090A] p-4 rounded-2xl border-2 border-[#3F3F46] space-y-2 font-mono">
          <div className="flex items-center justify-between text-[11px] font-bold text-gray-400">
            <span>FILE: #AGENT-882</span>
            <span className="text-[#FF2A2A]">CLEARANCE: RED</span>
          </div>

          <div className="p-2.5 bg-[#18181B] rounded-xl border border-[#FF2A2A]/30 space-y-1">
            <div className="text-[10px] text-gray-400">MISSION GOAL:</div>
            <div className="text-xs font-extrabold text-white tracking-wider">
              INTERROGATE SUSPECTS • IDENTIFY THE SPY
            </div>
          </div>
        </div>

        <p className="text-gray-300 font-medium text-sm leading-relaxed">
          One player is an undercover spy intercepting secret codes. Ask probing questions to catch the agent before they escape!
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 font-mono">
          {['Spy', 'Party', 'Interrogation', 'Social'].map((tag) => (
            <span
              key={tag}
              className="text-[11px] font-bold uppercase text-[#FF2A2A] bg-[#09090A] px-3 py-1 rounded-lg border border-[#FF2A2A]/30"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Coming Soon Footer */}
      <div className="relative z-10 mt-6 pt-4 border-t-2 border-[#3F3F46] flex items-center justify-center">
        <div className="w-full flex items-center justify-center gap-2 bg-[#09090A] text-white font-mono font-black text-base py-3.5 rounded-2xl border-2 border-[#FF2A2A]/40 shadow-inner">
          <Sparkles className="w-5 h-5 text-[#FF2A2A]" />
          <span>CLASSIFIED • COMING SOON</span>
        </div>
      </div>

    </div>
  );
};
