import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Eye, RotateCw } from 'lucide-react';

export default function TarotCard({
  card,
  orientation = 'upright',
  isRevealed = true,
  deckNumber = null,
  isSelected = false,
  onClick = null,
  size = 'md', // 'sm', 'md', 'lg', 'xl'
  showBadges = true,
  className = '',
}) {
  const isReversed = orientation === 'reversed';

  // Size dimensions matching authentic Rider-Waite 300x527 (~0.57) aspect ratio
  const sizeClasses = {
    sm: 'w-24 h-[168px] text-xs',
    md: 'w-36 h-[253px] text-sm',
    lg: 'w-48 h-[337px] text-base',
    xl: 'w-64 h-[449px] text-lg',
  }[size] || 'w-36 h-[253px] text-sm';

  const cardImagePath = card?.image_path || (card?.id ? `/cards/${card.id}.jpg` : '/cards/card-back.svg');
  const cardBackPath = '/cards/card-back.svg';

  return (
    <div
      onClick={onClick}
      className={`relative perspective-1000 ${sizeClasses} select-none ${
        onClick ? 'cursor-pointer hover:scale-105 transition-transform duration-300' : ''
      } ${className}`}
    >
      <div
        className={`w-full h-full relative transform-style-3d transition-transform duration-700 ${
          isRevealed ? '' : 'rotate-y-180'
        }`}
      >
        {/* FRONT OF CARD (Revealed) */}
        <div
          className={`absolute inset-0 backface-hidden rounded-xl overflow-hidden shadow-2xl border-2 p-[3px] bg-gradient-to-br from-[#FFE79A]/70 via-[#0d0820] to-[#AA771C]/70 ${
            isSelected
              ? 'border-amber-300 shadow-gold-glow'
              : 'border-arcana-gold/50 hover:border-amber-300/90'
          } flex flex-col`}
        >
          {card ? (
            <div className="relative w-full h-full rounded-[9px] overflow-hidden bg-[#0b0a18] ring-1 ring-amber-400/25">
              {/* Authentic Rider-Waite-Smith card illustration */}
              <img
                src={cardImagePath}
                alt={card.name}
                className={`w-full h-full object-contain transition-transform duration-500 ${
                  isReversed ? 'rotate-180' : ''
                }`}
                loading="lazy"
              />

              {/* Subtle collector's sheen */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-amber-200/5 to-white/10" />

              {/* Compact Orientation Pill (bottom-right so top numeral stays unobstructed) */}
              {showBadges && isRevealed && (
                <div
                  className={`absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-full text-[8px] font-semibold tracking-wider flex items-center gap-0.5 shadow-lg backdrop-blur-sm ${
                    isReversed
                      ? 'bg-amber-950/90 text-amber-300 border border-amber-400/60'
                      : 'bg-indigo-950/85 text-indigo-100 border border-indigo-400/40'
                  }`}
                >
                  {isReversed ? (
                    <>
                      <RotateCw className="w-2 h-2" />
                      <span>REV</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-2 h-2 text-amber-300" />
                      <span>UP</span>
                    </>
                  )}
                </div>
              )}

              {/* Compact Arcana / Suit Tag (bottom-left) */}
              {showBadges && card.arcana && (
                <div className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-full text-[8px] font-serif bg-black/80 text-amber-200 border border-amber-400/35 backdrop-blur-sm">
                  {card.arcana === 'Major' ? 'MAJOR' : card.suit?.toUpperCase()}
                </div>
              )}
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-arcana-deep rounded-[9px]">
              <span className="text-arcana-gold text-xs font-serif">Mystic Card</span>
            </div>
          )}
        </div>

        {/* BACK OF CARD (Face-down) */}
        <div
          className={`absolute inset-0 backface-hidden rotate-y-180 rounded-xl overflow-hidden shadow-2xl border-2 ${
            isSelected
              ? 'border-amber-400 shadow-gold-glow scale-95 ring-2 ring-amber-400/50'
              : 'border-arcana-gold/40 hover:border-arcana-gold/80'
          } bg-arcana-deep`}
        >
          <img
            src={cardBackPath}
            alt="Tarot Card Back"
            className="w-full h-full object-cover"
            loading="lazy"
          />

          {/* Optional Deck Position Number (1-78) */}
          {deckNumber && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-10 h-10 rounded-full bg-arcana-deep/90 border border-amber-400/60 shadow-lg flex items-center justify-center">
                <span className="font-serif font-bold text-amber-300 text-sm">{deckNumber}</span>
              </div>
            </div>
          )}

          {isSelected && (
            <div className="absolute inset-0 bg-amber-500/10 backdrop-brightness-125 flex items-center justify-center">
              <div className="bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded-full text-xs shadow-lg animate-pulse">
                Selected
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
