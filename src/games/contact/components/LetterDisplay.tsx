'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface LetterDisplayProps {
  word: string;
  revealedCount: number;
  showAll?: boolean;
}

export const LetterDisplay: React.FC<LetterDisplayProps> = ({
  word,
  revealedCount,
  showAll = false,
}) => {
  const letters = word ? word.split('') : ['?', '?', '?', '?'];

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 my-4">
      {letters.map((letter, idx) => {
        const isRevealed = showAll || idx < revealedCount;

        return (
          <motion.div
            key={idx}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: idx * 0.05, type: 'spring', stiffness: 300, damping: 20 }}
            className={`w-12 h-16 sm:w-16 sm:h-20 rounded-2xl border-4 flex items-center justify-center font-black text-2xl sm:text-4xl shadow-[4px_4px_0px_0px_#082122] transition-colors ${
              isRevealed
                ? 'bg-[#70A37F] text-[#104547] border-[#082122]'
                : 'bg-[#104547] text-[#4B5358] border-[#4B5358]/60 shadow-inner'
            }`}
          >
            {isRevealed ? letter : '?'}
          </motion.div>
        );
      })}
    </div>
  );
};
