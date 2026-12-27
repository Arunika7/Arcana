import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, RotateCw, Briefcase, Coins, Users, Compass } from 'lucide-react';

export default function CardModal({ card, orientation = 'upright', onClose }) {
  if (!card) return null;

  const isReversed = orientation === 'reversed';
  const cardImagePath = card.image_path || `/cards/${card.id}.jpg`;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-3xl glass-panel-glow rounded-3xl overflow-hidden border-amber-400/40 my-8 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-arcana-deep/80 border border-amber-400/40 text-amber-200 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8">
            {/* Left Column: Card Artwork & Badges */}
            <div className="md:col-span-5 flex flex-col items-center">
              <div className="w-56 sm:w-64 aspect-[300/527] rounded-2xl overflow-hidden shadow-2xl border-2 border-amber-400/60 p-1 bg-gradient-to-br from-[#FFE79A]/70 via-[#0d0820] to-[#AA771C]/70 relative">
                <div className="w-full h-full rounded-[12px] overflow-hidden bg-[#0b0a18] ring-1 ring-amber-400/25">
                  <img
                    src={cardImagePath}
                    alt={card.name}
                    className={`w-full h-full object-contain transition-transform duration-500 ${
                      isReversed ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-serif bg-purple-950/80 text-purple-200 border border-purple-500/40">
                  {card.arcana} Arcana
                </span>
                {card.suit && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-serif bg-amber-950/80 text-amber-200 border border-amber-500/40">
                    {card.suit}
                  </span>
                )}
                {card.rank && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-slate-900 text-slate-300 border border-slate-700">
                    Rank {card.rank}
                  </span>
                )}
              </div>
            </div>

            {/* Right Column: Detailed Meanings & Domains */}
            <div className="md:col-span-7 flex flex-col justify-between space-y-5">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-100 flex items-center gap-2">
                  <span>{card.name}</span>
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-amber-300 font-serif uppercase tracking-widest">
                    {isReversed ? 'Orientation: Reversed' : 'Orientation: Upright'}
                  </span>
                </div>
              </div>

              {/* Upright & Reversed Core Meanings */}
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30">
                  <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-indigo-300 uppercase tracking-wider mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Upright Meaning</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {card.upright_meaning}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30">
                  <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-amber-300 uppercase tracking-wider mb-1">
                    <RotateCw className="w-3.5 h-3.5 text-amber-400" />
                    <span>Reversed Meaning</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {card.reversed_meaning}
                  </p>
                </div>
              </div>

              {/* Domain Interpretations */}
              <div className="space-y-2 pt-2 border-t border-amber-400/20">
                <div className="text-[11px] font-serif uppercase tracking-wider text-amber-400/90 font-bold mb-2">
                  Reflective Lenses
                </div>

                {card.career_interpretation && (
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <Briefcase className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-blue-200">Career & Craft: </strong>
                      {card.career_interpretation}
                    </div>
                  </div>
                )}

                {card.finance_interpretation && (
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <Coins className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-emerald-200">Resources & Finance: </strong>
                      {card.finance_interpretation}
                    </div>
                  </div>
                )}

                {card.collaboration_interpretation && (
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <Users className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-purple-200">Collaboration &amp; Dynamics: </strong>
                      {card.collaboration_interpretation}
                    </div>
                  </div>
                )}

                {card.general_life_interpretation && (
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <Compass className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-amber-200">Broader Perspective: </strong>
                      {card.general_life_interpretation}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
