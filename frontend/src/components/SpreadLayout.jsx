import React from 'react';
import { motion } from 'framer-motion';
import TarotCard from './TarotCard';
import { Sparkles, Eye, RotateCw } from 'lucide-react';

export default function SpreadLayout({
  spreadType,
  cards = [],
  onCardReveal,
  onCardInspect,
  revealingIndex = null,
}) {
  const isCelticCross = spreadType === 'celtic-cross';

  // Render a standard card slot
  const renderCardSlot = (cardItem, idx) => {
    const isRevealed = cardItem.is_revealed;
    const isCurrentlyRevealing = revealingIndex === cardItem.position;

    return (
      <motion.div
        key={cardItem.position}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: idx * 0.08 }}
        className="flex flex-col items-center"
      >
        {/* Position Title Header */}
        <div className="text-center mb-2.5 max-w-[150px]">
          <div className="text-[11px] font-serif uppercase tracking-widest text-amber-300 font-bold flex items-center justify-center gap-1">
            <span>{cardItem.position}. {cardItem.position_title}</span>
          </div>
          <div className="text-[10px] text-slate-400 truncate" title={cardItem.position_meaning}>
            {cardItem.position_meaning}
          </div>
        </div>

        {/* Card Component */}
        <div className="relative group">
          <TarotCard
            card={cardItem.card}
            orientation={cardItem.orientation}
            isRevealed={isRevealed}
            deckNumber={cardItem.position}
            showBadges={false}
            onClick={() => {
              if (!isRevealed && onCardReveal) {
                onCardReveal(cardItem.position);
              } else if (isRevealed && onCardInspect) {
                onCardInspect(cardItem);
              }
            }}
            size="md"
            className={isCurrentlyRevealing ? 'ring-4 ring-amber-400 rounded-xl' : ''}
          />

          {/* Action Overlay / Prompt */}
          {!isRevealed && (
            <button
              onClick={() => onCardReveal && onCardReveal(cardItem.position)}
              className="absolute inset-0 rounded-xl bg-purple-950/40 hover:bg-purple-900/60 transition-colors flex flex-col items-center justify-center p-2 text-center"
            >
              <div className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-serif font-bold text-xs shadow-gold-glow animate-bounce">
                Click to Reveal
              </div>
            </button>
          )}

          {isRevealed && (
            <button
              onClick={() => onCardInspect && onCardInspect(cardItem)}
              className="absolute inset-0 rounded-xl bg-black/0 group-hover:bg-black/35 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center"
            >
              <span className="px-2.5 py-1 rounded-full bg-black/85 text-[10px] font-serif text-amber-200 border border-amber-400/60 flex items-center gap-1 shadow-lg whitespace-nowrap">
                <Eye className="w-3 h-3" />
                <span>Inspect</span>
              </span>
            </button>
          )}
        </div>

        {/* Card Name Footer (if revealed) */}
        {isRevealed && cardItem.card && (
          <div className="mt-2 text-center max-w-[150px]">
            <div className="font-serif text-xs font-bold text-slate-100 truncate">
              {cardItem.card.name}
            </div>
            <div className="text-[10px] text-amber-300/80 flex items-center justify-center gap-1">
              {cardItem.orientation === 'reversed' ? (
                <>
                  <RotateCw className="w-2.5 h-2.5 text-amber-400" />
                  <span>Reversed</span>
                </>
              ) : (
                <span>Upright</span>
              )}
            </div>
          </div>
        )}
      </motion.div>
    );
  };

  if (isCelticCross && cards.length === 10) {
    // Authentic Celtic Cross Layout
    // cards[0]: Center, cards[1]: Cross, cards[2]: Root, cards[3]: Past, cards[4]: Crown, cards[5]: Future
    // cards[6]: Self, cards[7]: Environment, cards[8]: Hopes/Fears, cards[9]: Outcome
    return (
      <div className="w-full max-w-6xl mx-auto py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Celtic Cross Cross Formation (Left 8 Columns) */}
          <div className="lg:col-span-8 glass-panel p-6 rounded-3xl border-amber-400/20">
            <div className="text-center font-serif text-xs uppercase tracking-widest text-amber-300 mb-6">
              The Cross & Central Orbit
            </div>

            <div className="grid grid-cols-3 gap-4 items-center justify-items-center">
              {/* Top Row: Crown (Card 5) */}
              <div className="col-start-2">{renderCardSlot(cards[4], 4)}</div>

              {/* Middle Row: Past (Card 4), Center (Cards 1 & 2), Future (Card 6) */}
              <div className="col-start-1">{renderCardSlot(cards[3], 3)}</div>

              {/* Center Interlocking Slot (1 & 2) */}
              <div className="col-start-2 relative flex flex-col items-center">
                {renderCardSlot(cards[0], 0)}
                {/* Secondary Crossing Indicator */}
                <div className="mt-3">
                  <div className="text-[10px] text-amber-300/80 font-serif">Crossing Obstacle:</div>
                  {renderCardSlot(cards[1], 1)}
                </div>
              </div>

              <div className="col-start-3">{renderCardSlot(cards[5], 5)}</div>

              {/* Bottom Row: Root Foundation (Card 3) */}
              <div className="col-start-2">{renderCardSlot(cards[2], 2)}</div>
            </div>
          </div>

          {/* Right Column: The Staff / Pillar (Right 4 Columns) */}
          <div className="lg:col-span-4 glass-panel p-6 rounded-3xl border-amber-400/20 flex flex-col items-center">
            <div className="text-center font-serif text-xs uppercase tracking-widest text-amber-300 mb-4">
              The Ascending Pillar
            </div>

            <div className="flex flex-col gap-6 w-full items-center">
              {/* Ordered Outcome (10) down to Self (7) */}
              {[9, 8, 7, 6].map((i) => (
                <div key={i} className="w-full flex justify-center">
                  {renderCardSlot(cards[i], i)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Linear / Flexible Spread Layout (3, 5, 7 cards)
  return (
    <div className="w-full max-w-6xl mx-auto py-6">
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border-amber-400/20">
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8">
          {cards.map((cardItem, idx) => renderCardSlot(cardItem, idx))}
        </div>
      </div>
    </div>
  );
}
