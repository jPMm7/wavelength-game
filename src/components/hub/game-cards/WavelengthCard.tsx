'use client';

import React from 'react';
import Link from 'next/link';
import { HeroDial } from '@/components/wheel/HeroDial';
import { Users, ArrowRight } from 'lucide-react';

export const WavelengthCard: React.FC = () => {
  return (
    <Link href="/wavelength" className="block focus:outline-none group w-full h-full">
      <div className="relative w-full h-full flex flex-col justify-between p-6 sm:p-10 rounded-3xl bg-[#021d58] border-4 border-[#010f2c] shadow-[10px_10px_0px_0px_#010f2c] group-hover:shadow-[16px_16px_0px_0px_#010f2c] group-hover:-translate-y-1.5 active:translate-x-1 active:translate-y-1 active:shadow-none transition-all duration-200 ease-out overflow-hidden">
        
        {/* Top Badges */}
        <div className="relative z-10 flex items-center justify-between gap-4 mb-4">
          <span className="rotate-[-2deg] bg-[#ebefbf] text-[#010f2c] text-xs font-black uppercase px-4 py-1.5 rounded-xl border-2 border-[#010f2c] shadow-[3px_3px_0px_0px_#010f2c]">
            ★ PLAY NOW ★
          </span>
          <span className="rotate-[2deg] bg-[#010f2c] text-[#ebefbf] text-xs font-black uppercase px-4 py-1.5 rounded-xl border-2 border-[#010f2c] shadow-[3px_3px_0px_0px_#010f2c] flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#1a8fe3]" />
            2-12 PLAYERS
          </span>
        </div>

        {/* Authentic HeroDial Component from Wavelength Game */}
        <div className="relative z-10 my-2 flex justify-center items-center w-full max-w-[280px] sm:max-w-[340px] mx-auto pointer-events-none">
          <HeroDial />
        </div>

        {/* Title */}
        <div className="relative z-10 text-center sm:text-left mt-2">
          <h3 className="text-4xl sm:text-6xl font-black text-[#ebefbf] tracking-tight uppercase drop-shadow-[4px_4px_0px_#010f2c] rotate-[-1deg]">
            WAVELENGTH
          </h3>
        </div>

        {/* Big Chunky Play Button */}
        <div className="relative z-10 mt-6">
          <div className="w-full flex items-center justify-center gap-3 bg-[#1a8fe3] group-hover:bg-[#48a6ea] border-b-6 border-[#0b3a5b] text-white font-black text-xl sm:text-2xl px-6 py-4 rounded-2xl shadow-[4px_4px_0px_0px_#010f2c] group-hover:shadow-[6px_6px_0px_0px_#010f2c] active:border-b-0 active:translate-y-1.5 transition-all">
            <span>PLAY WAVELENGTH</span>
            <ArrowRight className="w-7 h-7 transform group-hover:translate-x-2 transition-transform" />
          </div>
        </div>

      </div>
    </Link>
  );
};
