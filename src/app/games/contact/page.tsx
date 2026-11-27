'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Users, Play, QrCode, ArrowRight, Zap, HelpCircle } from 'lucide-react';
import { ContactRulesModal } from '@/games/contact/components/ContactRulesModal';

export default function ContactLandingPage() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState('');
  const [showRules, setShowRules] = useState(false);

  const handleJoinGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCode.trim()) {
      router.push(`/games/contact/play/${roomCode.trim().toUpperCase()}`);
    }
  };

  const handleHostGame = () => {
    const roomId = Math.random().toString(36).substring(2, 6).toUpperCase();
    router.push(`/games/contact/host/${roomId}`);
  };

  return (
    <div className="min-h-screen bg-[#104547] text-[#D2D6EF] flex flex-col justify-between p-6 lg:p-12 relative selection:bg-[#70A37F] selection:text-[#104547]">
      
      {/* Top Header Nav */}
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between pb-6 border-b-2 border-[#4B5358]/40">
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-2 bg-[#0B2F30] hover:bg-[#104547] text-[#D2D6EF] font-black text-sm px-5 py-2.5 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer uppercase"
        >
          <span>← Back to Arcade Hub</span>
        </button>

        <button
          onClick={() => setShowRules(true)}
          className="flex items-center gap-2 bg-[#0B2F30] hover:bg-[#104547] text-[#70A37F] font-black text-sm px-4 py-2.5 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-0.5 transition-all cursor-pointer uppercase"
        >
          <HelpCircle className="w-4 h-4" />
          <span>How to Play</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto flex flex-col xl:flex-row items-center justify-between gap-12 xl:gap-24 my-auto py-8">
        
        {/* Left Side: Hero Section */}
        <div className="flex-1 text-center xl:text-left flex flex-col items-center xl:items-start w-full space-y-6">
          
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0B2F30] border-2 border-[#082122] shadow-[4px_4px_0px_0px_#082122]">
            <Zap className="w-4 h-4 text-[#70A37F]" />
            <span className="text-xs font-black uppercase tracking-wider text-[#70A37F]">
              Social Word Game • 3 to 10 Players
            </span>
          </div>

          <h1 className="text-[14vw] sm:text-7xl md:text-8xl xl:text-[8rem] font-black text-[#D2D6EF] tracking-tight drop-shadow-[6px_6px_0px_#082122] rotate-[-2deg] uppercase">
            CONTACT
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-[#70A37F] font-bold max-w-lg xl:max-w-2xl leading-relaxed">
            One Word Master. A secret word. Guessers agree on themes, signal "CONTACT!", and shout words simultaneously to force letter reveals!
          </p>

          <div className="pt-2 flex flex-wrap justify-center xl:justify-start gap-4 text-xs font-black text-[#D2D6EF]">
            <span className="bg-[#0B2F30] px-4 py-2 rounded-xl border border-[#70A37F]/30">
              ✓ Word Master Blocking Phase
            </span>
            <span className="bg-[#0B2F30] px-4 py-2 rounded-xl border border-[#70A37F]/30">
              ✓ 3-2-1 Simultaneous Shouts
            </span>
          </div>
        </div>

        {/* Right Side: Game Launcher Card */}
        <div className="w-full max-w-md xl:max-w-xl space-y-8 flex flex-col justify-center">
          
          {/* Join Party Form */}
          <div className="w-full bg-[#0B2F30] p-8 rounded-3xl border-4 border-[#082122] shadow-[8px_8px_0px_0px_#082122] space-y-4">
            <h2 className="text-2xl sm:text-3xl font-black text-[#D2D6EF] text-center uppercase">
              Join a Contact Room
            </h2>
            <form onSubmit={handleJoinGame} className="relative flex items-center justify-center">
              <input
                type="text"
                placeholder="ROOM CODE"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                maxLength={6}
                className="w-full text-center bg-[#104547] text-[#D2D6EF] font-black text-2xl pr-16 pl-6 py-4 rounded-2xl border-3 border-[#082122] focus:outline-none focus:border-[#70A37F] uppercase tracking-wider placeholder:text-[#4B5358]"
              />
              <button
                type="submit"
                disabled={!roomCode.trim()}
                className="absolute right-3 p-3 bg-[#70A37F] hover:bg-[#81B691] text-[#104547] rounded-xl border-2 border-[#082122] shadow-[2px_2px_0px_0px_#082122] active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50 cursor-pointer"
              >
                <ArrowRight className="w-6 h-6" />
              </button>
            </form>
          </div>

          {/* Local Mode & Host Action Buttons */}
          <div className="w-full space-y-4">
            <button
              onClick={() => router.push('/games/contact/local')}
              className="w-full flex items-center justify-center gap-3 bg-[#70A37F] hover:bg-[#81B691] text-[#104547] font-black text-2xl py-6 rounded-2xl border-4 border-[#082122] shadow-[6px_6px_0px_0px_#082122] active:translate-y-1 active:shadow-none transition-all uppercase cursor-pointer"
            >
              <Play className="w-8 h-8 fill-[#104547]" />
              <span>Pass & Play (Local Game)</span>
            </button>

            <button
              onClick={handleHostGame}
              className="w-full flex items-center justify-center gap-3 bg-[#0B2F30] hover:bg-[#104547] text-[#D2D6EF] font-black text-xl py-5 rounded-2xl border-3 border-[#082122] shadow-[4px_4px_0px_0px_#082122] active:translate-y-1 active:shadow-none transition-all uppercase cursor-pointer"
            >
              <QrCode className="w-7 h-7 text-[#70A37F]" />
              <span>Host Online Room</span>
            </button>
          </div>

        </div>
      </div>

      {/* Footer */}
      <div className="w-full max-w-7xl mx-auto text-center text-xs font-extrabold text-[#70A37F]/80 uppercase tracking-widest pt-4 border-t-2 border-[#4B5358]/30">
        CONTACT PARTY GAME • POWERED BY WAVE ARCADE
      </div>

      <ContactRulesModal isOpen={showRules} onClose={() => setShowRules(false)} />
    </div>
  );
}
