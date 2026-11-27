'use client';

import React from 'react';
import { Plus, Lock } from 'lucide-react';

interface GamePlaceholderCardProps {
  slotNumber: string;
  title?: string;
}

export const GamePlaceholderCard: React.FC<GamePlaceholderCardProps> = ({
  slotNumber,
  title = 'EXPANSION SLOT',
}) => {
  return (
    <div className="relative w-full h-full min-h-[260px] flex flex-col items-center justify-center p-8 rounded-3xl bg-[#021d58]/70 border-4 border-dashed border-[#1a8fe3]/40 shadow-[8px_8px_0px_0px_#010f2c] select-none">
      
      {/* Top status badges */}
      <div className="absolute top-6 left-6 flex items-center gap-1.5 rotate-[-2deg] bg-[#010f2c] text-[#ebefbf] text-[10px] font-black uppercase tracking-widest px-3.5 py-1.5 rounded-xl border-2 border-[#010f2c] shadow-[3px_3px_0px_0px_#010f2c]">
        <Lock className="w-3 h-3 text-[#1a8fe3]" />
        <span>LOCKED</span>
      </div>

      <div className="absolute top-6 right-6 rotate-[2deg] bg-[#010f2c] text-[#1a8fe3] text-xs font-black px-3 py-1 rounded-xl border-2 border-[#010f2c] shadow-[3px_3px_0px_0px_#010f2c] tracking-widest">
        #{slotNumber}
      </div>

      {/* Center Minimal Icon */}
      <div className="flex flex-col items-center gap-3 my-auto">
        <div className="w-16 h-16 rounded-2xl bg-[#010f2c] border-3 border-[#1a8fe3]/40 flex items-center justify-center text-[#1a8fe3] shadow-inner">
          <Plus className="w-8 h-8" />
        </div>
        <span className="text-xs font-black uppercase tracking-widest text-[#ebefbf]/70">
          {title}
        </span>
      </div>

    </div>
  );
};
