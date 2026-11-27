'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, QrCode } from 'lucide-react';

export const QuickJoinBar: React.FC = () => {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState('');

  const handleJoinGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCode.trim()) {
      router.push(`/play/${roomCode.trim().toUpperCase()}`);
    }
  };

  return (
    <form 
      onSubmit={handleJoinGame} 
      className="w-full bg-[#021d58] p-4 sm:p-5 rounded-3xl border-4 border-[#010f2c] shadow-[8px_8px_0px_0px_#010f2c] flex flex-col sm:flex-row gap-3"
    >
      <div className="relative flex-1">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#1a8fe3]">
          <QrCode className="w-6 h-6" />
        </div>
        <input
          type="text"
          placeholder="ENTER ROOM CODE"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value)}
          maxLength={6}
          className="w-full text-center sm:text-left bg-[#010f2c] text-[#ebefbf] font-black text-xl pl-12 pr-6 py-3.5 rounded-2xl border-3 border-[#1a8fe3]/40 focus:outline-none focus:border-[#1a8fe3] uppercase tracking-wider placeholder:text-[#1a8fe3]/60 placeholder:normal-case placeholder:font-bold placeholder:text-sm shadow-inner"
        />
      </div>

      <button
        type="submit"
        disabled={!roomCode.trim()}
        className="flex items-center justify-center gap-2 bg-[#ebefbf] hover:bg-[#eff2cb] disabled:bg-gray-800 disabled:text-gray-600 disabled:border-gray-900 disabled:shadow-none text-[#010f2c] font-black text-lg px-8 py-3.5 rounded-2xl border-3 border-[#010f2c] shadow-[4px_4px_0px_0px_#010f2c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all uppercase tracking-wider cursor-pointer whitespace-nowrap"
      >
        <span>JOIN PARTY</span>
        <ArrowRight className="w-5 h-5" />
      </button>
    </form>
  );
};
