'use client';

import React from 'react';
import Link from 'next/link';
import { QuickJoinBar } from '@/components/hub/QuickJoinBar';
import { WavelengthCard } from '@/components/hub/game-cards/WavelengthCard';
import { ContactCard } from '@/games/contact/components/ContactCard';
import { GamePlaceholderCard } from '@/components/hub/game-cards/GamePlaceholderCard';
import { Gamepad2 } from 'lucide-react';

export default function PlatformHub() {
  return (
    <div className="min-h-[100dvh] bg-[#010f2c] text-[#ebefbf] selection:bg-[#1a8fe3] selection:text-white relative overflow-hidden flex flex-col justify-between p-4 sm:p-6">
      
      {/* Crisp Retro Arcade Dot Grid Background (Anti-Slop) */}
      <div className="absolute inset-0 bg-[radial-gradient(#1a8fe3_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none -z-0" />

      {/* Top Header Nav */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-2 py-4 flex items-center justify-start">
        <Link href="/" className="flex items-center gap-3 group focus:outline-none">
          <div className="p-2.5 bg-[#ebefbf] rounded-2xl border-3 border-[#010f2c] shadow-[3px_3px_0px_0px_#010f2c] group-hover:scale-105 transition-transform">
            <Gamepad2 className="w-6 h-6 text-[#010f2c]" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight uppercase text-[#ebefbf] group-hover:text-[#1a8fe3] transition-colors drop-shadow-[2px_2px_0px_#010f2c]">
              WAVE <span className="text-[#1a8fe3]">ARCADE</span>
            </h1>
          </div>
        </Link>
      </header>

      {/* Main Game Launcher Container */}
      <main className="relative z-10 max-w-7xl w-full mx-auto px-2 py-4 my-auto space-y-8">
        
        {/* Quick Join Bar Widget */}
        <div className="max-w-2xl mx-auto w-full">
          <QuickJoinBar />
        </div>

        {/* Minimal Game Grid (Wavelength & Contact Side-by-Side) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          <WavelengthCard />
          <ContactCard />
          <GamePlaceholderCard slotNumber="03" title="NEXT GAME" />
        </div>

      </main>

      {/* Retro Footer */}
      <footer className="relative z-10 max-w-7xl w-full mx-auto px-2 py-4 text-center text-xs font-black text-[#1a8fe3]/80 uppercase tracking-widest">
        WAVE ARCADE • MULTIPLAYER PARTY GAMES PLATFORM
      </footer>

    </div>
  );
}
