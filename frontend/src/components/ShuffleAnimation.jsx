import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function ShuffleAnimation({ onComplete, onReshuffle }) {
  const [phase, setPhase] = useState('shuffling'); // 'shuffling', 'ready'
  const [shuffleStatus, setShuffleStatus] = useState('Starting cryptographic shuffle...');

  const messages = [
    'Drawing fresh entropy from secrets.SystemRandom...',
    'Shuffling all 78 Rider-Waite-Smith cards...',
    'Assigning upright & reversed orientations...',
    'Deck locked and ready—pick your cards.'
  ];

  useEffect(() => {
    let msgIndex = 0;
    const interval = setInterval(() => {
      msgIndex++;
      if (msgIndex < messages.length) {
        setShuffleStatus(messages[msgIndex]);
      } else {
        clearInterval(interval);
        setPhase('ready');
      }
    }, 900);

    return () => clearInterval(interval);
  }, []);

  const handleReshuffleClick = () => {
    setPhase('shuffling');
    setShuffleStatus('Running a fresh Fisher-Yates shuffle...');
    if (onReshuffle) onReshuffle();
    setTimeout(() => {
      setShuffleStatus('Deck locked and ready—pick your cards.');
      setPhase('ready');
    }, 2200);
  };

  return (
    <div className="flex flex-col items-center justify-center py-10 px-4 max-w-lg mx-auto text-center">
      {/* 3D Animated Shuffling Deck */}
      <div className="relative w-48 h-72 mb-8 perspective-1000 flex items-center justify-center">
        {/* Glow Halo */}
        <motion.div
          animate={{
            scale: [1, 1.25, 1],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
          className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-600/30 via-amber-400/20 to-indigo-600/30 blur-2xl pointer-events-none"
        />

        {/* Shuffling Cards Stack */}
        {[0, 1, 2, 3, 4].map((i) => {
          const isLeft = i % 2 === 0;
          return (
            <motion.div
              key={i}
              className="absolute w-36 h-56 rounded-xl overflow-hidden border border-amber-400/60 shadow-2xl bg-arcana-deep"
              initial={{ x: 0, y: 0, rotate: 0 }}
              animate={
                phase === 'shuffling'
                  ? {
                      x: [0, isLeft ? -70 : 70, isLeft ? -30 : 30, 0],
                      y: [0, -15, 15, 0],
                      rotate: [0, isLeft ? -18 : 18, isLeft ? -6 : 6, 0],
                      scale: [1, 1.05, 1],
                    }
                  : {
                      x: (i - 2) * 8,
                      y: (i - 2) * 2,
                      rotate: (i - 2) * 3,
                    }
              }
              transition={{
                repeat: phase === 'shuffling' ? Infinity : 0,
                duration: 1.8,
                delay: i * 0.15,
                ease: 'easeInOut',
              }}
            >
              <img
                src="/cards/card-back.svg"
                alt="Tarot Card Back"
                className="w-full h-full object-cover"
              />
            </motion.div>
          );
        })}
      </div>

      {/* Status indicator */}
      <div className="space-y-3 mb-8">
        <motion.div
          key={shuffleStatus}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-2 text-amber-200 text-sm font-medium"
        >
          {phase === 'shuffling' ? (
            <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          )}
          <span>{shuffleStatus}</span>
        </motion.div>

        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Every shuffle leverages cryptographic randomness. Card positions and orientations are
          now fixed securely on the server awaiting your intuition.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
        <button
          onClick={handleReshuffleClick}
          disabled={phase === 'shuffling'}
          className="px-4 py-2.5 rounded-lg border border-amber-400/40 text-amber-200 hover:bg-amber-400/10 transition-colors text-sm font-serif flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Reshuffle Deck</span>
        </button>

        <motion.button
          onClick={onComplete}
          disabled={phase === 'shuffling'}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-serif font-bold text-sm shadow-gold-glow flex items-center gap-2 transition-all disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          <span>Select Your Cards</span>
        </motion.button>
      </div>
    </div>
  );
}
