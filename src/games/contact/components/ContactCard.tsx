'use client';

import React from 'react';
import Link from 'next/link';
import { Users, ArrowRight, Zap, Radio } from 'lucide-react';

export const ContactCard: React.FC = () => {
  return (
    <Link href="/games/contact" className="block focus:outline-none group w-full h-full">
      <div className="relative w-full h-full flex flex-col justify-between p-6 sm:p-8 rounded-3xl bg-[#104547] border-4 border-[#082122] shadow-[10px_10px_0px_0px_#082122] group-hover:shadow-[16px_16px_0px_0px_#082122] group-hover:-translate-y-1.5 active:translate-x-1 active:translate-y-1 active:shadow-none transition-all duration-200 ease-out overflow-hidden">
        
        {/* Top Badges */}
        <div className="relative z-10 flex items-center justify-between gap-4 mb-4">
          <span className="rotate-[-2deg] bg-[#70A37F] text-[#104547] text-xs font-black uppercase px-4 py-1.5 rounded-xl border-2 border-[#082122] shadow-[3px_3px_0px_0px_#082122]">
            ★ PLAY NOW ★
          </span>
          <span className="rotate-[2deg] bg-[#0B2F30] text-[#D2D6EF] text-xs font-black uppercase px-4 py-1.5 rounded-xl border-2 border-[#082122] shadow-[3px_3px_0px_0px_#082122] flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#70A37F]" />
            3-10 PLAYERS
          </span>
        </div>

        {/* Visual Mini Letter & Contact Signal Graphic */}
        <div className="relative z-10 my-4 flex flex-col items-center justify-center">
          <div className="w-full max-w-[280px] bg-[#0B2F30] p-4 rounded-3xl border-3 border-[#70A37F]/40 flex flex-col items-center gap-3 shadow-inner">
            
            {/* Letter Tiles Preview */}
            <div className="flex gap-2">
              <div className="w-10 h-12 rounded-xl bg-[#70A37F] text-[#104547] border-2 border-[#082122] font-black text-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#082122]">
                D
              </div>
              <div className="w-10 h-12 rounded-xl bg-[#70A37F] text-[#104547] border-2 border-[#082122] font-black text-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#082122]">
                O
              </div>
              <div className="w-10 h-12 rounded-xl bg-[#104547] text-[#4B5358] border-2 border-[#4B5358] font-black text-xl flex items-center justify-center">
                ?
              </div>
            </div>

            {/* "CONTACT!" Signal Bar */}
            <div className="w-full flex items-center justify-between bg-[#70A37F] text-[#104547] text-[11px] font-black uppercase px-3 py-1.5 rounded-xl border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122]">
              <span className="flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 fill-[#104547]" />
                CLUE: REPTILE
              </span>
              <span>"CONTACT!"</span>
            </div>

          </div>
        </div>

        {/* Title */}
        <div className="relative z-10 text-center sm:text-left mt-2">
          <h3 className="text-4xl sm:text-5xl font-black text-[#D2D6EF] tracking-tight uppercase drop-shadow-[4px_4px_0px_#082122] rotate-[-1deg]">
            CONTACT
          </h3>
          <p className="text-xs font-bold uppercase text-[#70A37F] tracking-widest mt-1">
            Word deduction & simultaneous guessing
          </p>
        </div>

        {/* Big Chunky Play Button */}
        <div className="relative z-10 mt-6">
          <div className="w-full flex items-center justify-center gap-3 bg-[#70A37F] group-hover:bg-[#81B691] border-b-6 border-[#4B5358] text-[#104547] font-black text-xl sm:text-2xl px-6 py-4 rounded-2xl shadow-[4px_4px_0px_0px_#082122] group-hover:shadow-[6px_6px_0px_0px_#082122] active:border-b-0 active:translate-y-1.5 transition-all">
            <span>PLAY CONTACT</span>
            <ArrowRight className="w-7 h-7 transform group-hover:translate-x-2 transition-transform" />
          </div>
        </div>

      </div>
    </Link>
  );
};
