'use client';

import React from 'react';
import Link from 'next/link';
import { Users, Clock, ArrowRight, Sparkles } from 'lucide-react';

export interface GameCardProps {
  id: string;
  title: string;
  tagline: string;
  description: string;
  players: string;
  duration: string;
  tags: string[];
  colorTheme: {
    badgeBg: string;
    badgeText: string;
    accentBg: string;
    accentBorder: string;
    glowColor?: string;
  };
  href?: string;
  isAvailable?: boolean;
  icon?: React.ReactNode;
}

export const GameCard: React.FC<GameCardProps> = ({
  title,
  tagline,
  description,
  players,
  duration,
  tags,
  colorTheme,
  href = '#',
  isAvailable = true,
  icon,
}) => {
  const content = (
    <div
      className={`relative group w-full h-full flex flex-col justify-between p-6 sm:p-8 rounded-3xl border-4 transition-all duration-200 cubic-bezier(0.23,1,0.32,1) ${
        isAvailable
          ? 'bg-[#161833] border-[#2A2B4A] hover:border-[#4B4E82] shadow-[8px_8px_0px_0px_#050612] hover:shadow-[12px_12px_0px_0px_#050612] hover:-translate-y-1 active:translate-x-1 active:translate-y-1 active:shadow-none'
          : 'bg-[#121326]/80 border-[#1F2140] opacity-85 shadow-[6px_6px_0px_0px_#050612] cursor-not-allowed'
      }`}
    >
      {/* Top Header: Badge + Status */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <span
          className={`px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider border-2 border-black/20 ${colorTheme.badgeBg} ${colorTheme.badgeText}`}
        >
          {isAvailable ? 'PLAY NOW' : 'COMING SOON'}
        </span>
        <div className="flex items-center gap-3 text-sm font-bold text-gray-300">
          <span className="flex items-center gap-1 bg-[#0B0C1B] px-3 py-1 rounded-xl border border-white/10">
            <Users className="w-4 h-4 text-[#FF5E7E]" />
            {players}
          </span>
          <span className="flex items-center gap-1 bg-[#0B0C1B] px-3 py-1 rounded-xl border border-white/10">
            <Clock className="w-4 h-4 text-[#FFB800]" />
            {duration}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="space-y-4 my-2">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="p-3 rounded-2xl bg-[#0B0C1B] border-2 border-white/10 text-white shadow-inner">
              {icon}
            </div>
          )}
          <div>
            <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase group-hover:text-[#00F0FF] transition-colors">
              {title}
            </h3>
            <p className="text-sm font-bold text-[#FFB800] uppercase tracking-wide">
              {tagline}
            </p>
          </div>
        </div>

        <p className="text-gray-300 text-base leading-relaxed font-medium">
          {description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 pt-2">
          {tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-xs font-bold text-gray-400 bg-[#0B0C1B]/80 px-3 py-1 rounded-lg border border-white/5"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-6 mt-4 border-t-2 border-white/5 flex items-center justify-between">
        {isAvailable ? (
          <div className="w-full flex items-center justify-between bg-[#FF5E7E] group-hover:bg-[#FF7592] text-white font-extrabold text-lg px-6 py-3.5 rounded-2xl border-2 border-black/30 shadow-[4px_4px_0px_0px_#050612] group-hover:shadow-[6px_6px_0px_0px_#050612] transition-all">
            <span>Play {title}</span>
            <ArrowRight className="w-6 h-6 transform group-hover:translate-x-1 transition-transform" />
          </div>
        ) : (
          <div className="w-full flex items-center justify-center gap-2 text-gray-500 font-bold text-sm bg-[#0B0C1B] py-3 rounded-2xl border border-white/5">
            <Sparkles className="w-4 h-4 text-[#FFB800]" />
            <span>In Active Development</span>
          </div>
        )}
      </div>
    </div>
  );

  if (isAvailable && href) {
    return (
      <Link href={href} className="block h-full focus:outline-none">
        {content}
      </Link>
    );
  }

  return content;
};
