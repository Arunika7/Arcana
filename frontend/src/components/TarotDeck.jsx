import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LayoutGrid, Layers, Lock, Sparkles, Check, AlertCircle } from 'lucide-react';
import TarotCard from './TarotCard';

export default function TarotDeck({
  requiredCount = 3,
  onLockSelection,
  isSubmitting = false,
  error = null,
}) {
  const [selectedPositions, setSelectedPositions] = useState([]);
  const [viewMode, setViewMode] = useState('visual'); // 'visual' | 'numbered'

  const totalCards = 78;
  const positionsArray = Array.from({ length: totalCards }, (_, i) => i + 1);

  const handleCardClick = (pos) => {
    if (selectedPositions.includes(pos)) {
      setSelectedPositions(selectedPositions.filter((p) => p !== pos));
    } else {
      if (selectedPositions.length < requiredCount) {
        setSelectedPositions([...selectedPositions, pos]);
      }
    }
  };

  const handleQuickAutoPick = () => {
    // Intuitive random pick for user if requested
    const available = positionsArray.filter((p) => !selectedPositions.includes(p));
    const needed = requiredCount - selectedPositions.length;
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    const added = shuffled.slice(0, needed);
    setSelectedPositions([...selectedPositions, ...added]);
  };

  const handleClear = () => {
    setSelectedPositions([]);
  };

  const isComplete = selectedPositions.length === requiredCount;

  return (
    <div className="w-full flex flex-col items-center">
      {/* Header & Controls Bar */}
      <div className="w-full max-w-4xl glass-panel p-4 rounded-xl mb-6 flex flex-wrap items-center justify-between gap-4 border-amber-400/20">
        <div>
          <h3 className="font-serif text-lg font-bold text-amber-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Pick Your Cards</span>
          </h3>
          <p className="text-xs text-slate-400">
            Center your mind on your question. Select {requiredCount} cards that call to your intuition.
          </p>
        </div>

        {/* View Mode Toggle & Status */}
        <div className="flex items-center gap-3">
          {/* Mode Switch */}
          <div className="bg-arcana-deep border border-amber-400/30 rounded-lg p-0.5 flex items-center text-xs">
            <button
              onClick={() => setViewMode('visual')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all ${
                viewMode === 'visual'
                  ? 'bg-amber-500/20 text-amber-300 font-medium border border-amber-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Face-Down Deck</span>
            </button>
            <button
              onClick={() => setViewMode('numbered')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all ${
                viewMode === 'numbered'
                  ? 'bg-amber-500/20 text-amber-300 font-medium border border-amber-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Numbers (1–78)</span>
            </button>
          </div>

          {/* Quick Clear & Auto-pick */}
          {selectedPositions.length > 0 && (
            <button
              onClick={handleClear}
              className="text-xs text-slate-400 hover:text-rose-300 underline transition-colors"
            >
              Reset
            </button>
          )}

          {!isComplete && (
            <button
              onClick={handleQuickAutoPick}
              className="text-xs text-amber-300/80 hover:text-amber-200 px-2 py-1 rounded border border-amber-400/30 hover:bg-amber-400/10 transition-colors"
            >
              Intuitive Fill
            </button>
          )}
        </div>
      </div>

      {/* Selected Positions Summary Bar */}
      <div className="w-full max-w-4xl glass-panel-glow p-3 rounded-xl mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs uppercase tracking-wider text-slate-400 font-serif">Selected:</span>
          <div className="flex items-center gap-2">
            {Array.from({ length: requiredCount }).map((_, idx) => {
              const pos = selectedPositions[idx];
              return (
                <div
                  key={idx}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center font-serif text-xs font-bold transition-all ${
                    pos
                      ? 'bg-amber-500/30 text-amber-200 border border-amber-400/60 shadow-gold-glow'
                      : 'border border-dashed border-slate-600 text-slate-600'
                  }`}
                >
                  {pos || `${idx + 1}`}
                </div>
              );
            })}
          </div>
          <span className="text-xs text-amber-300/90 font-medium ml-2">
            ({selectedPositions.length} of {requiredCount} chosen)
          </span>
        </div>

        {/* Lock Selection Button */}
        <button
          onClick={() => onLockSelection(selectedPositions)}
          disabled={!isComplete || isSubmitting}
          className={`px-5 py-2 rounded-lg font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all ${
            isComplete && !isSubmitting
              ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-gold-glow cursor-pointer'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>{isSubmitting ? 'Locking Selection...' : 'Lock Selection & Reveal'}</span>
        </button>
      </div>

      {error && (
        <div className="w-full max-w-4xl mb-4 p-3 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* VIEW MODE 1: VISUAL FACE-DOWN DECK */}
      {viewMode === 'visual' && (
        <div className="w-full max-w-5xl glass-panel p-6 rounded-2xl">
          <div className="text-center text-xs text-slate-400 mb-4 font-serif">
            Scroll across the deck and click the cards that resonate with your query
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-13 gap-2 justify-items-center max-h-[500px] overflow-y-auto p-2">
            {positionsArray.map((pos) => {
              const isSelected = selectedPositions.includes(pos);
              return (
                <motion.div
                  key={pos}
                  whileHover={{ y: -8, scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleCardClick(pos)}
                  className={`cursor-pointer rounded-lg overflow-hidden border transition-all duration-300 relative ${
                    isSelected
                      ? 'border-amber-400 shadow-gold-glow scale-105 z-10'
                      : 'border-amber-400/25 hover:border-amber-400/75 opacity-90 hover:opacity-100'
                  }`}
                  style={{ width: '56px', height: '94px' }}
                >
                  <img
                    src="/cards/card-back.svg"
                    alt={`Card ${pos}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  {isSelected && (
                    <div className="absolute inset-0 bg-amber-500/20 backdrop-brightness-125 flex items-center justify-center">
                      <div className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 font-bold flex items-center justify-center text-xs shadow-md">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    </div>
                  )}
                  <div className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-black/80 text-[8px] font-mono text-amber-200 border border-amber-400/30">
                    {pos}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW MODE 2: NUMBERED GRID (1-78) */}
      {viewMode === 'numbered' && (
        <div className="w-full max-w-5xl glass-panel p-6 rounded-2xl">
          <div className="text-center text-xs text-slate-400 mb-4 font-serif">
            Select {requiredCount} numbers from the 78 shuffled positions:
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-9 md:grid-cols-13 gap-2.5 max-h-[500px] overflow-y-auto p-2">
            {positionsArray.map((pos) => {
              const isSelected = selectedPositions.includes(pos);
              return (
                <button
                  key={pos}
                  type="button"
                  onClick={() => handleCardClick(pos)}
                  className={`h-11 rounded-lg font-serif text-sm font-semibold transition-all flex flex-col items-center justify-center border relative ${
                    isSelected
                      ? 'bg-gradient-to-b from-amber-400 to-amber-600 text-slate-950 border-amber-300 shadow-gold-glow scale-105 z-10 font-bold'
                      : 'bg-arcana-deep/90 text-amber-200/90 border-amber-400/30 hover:border-amber-400/80 hover:bg-arcana-card'
                  }`}
                >
                  <span>{pos}</span>
                  {isSelected && (
                    <span className="text-[9px] uppercase tracking-tighter text-slate-950 font-bold">
                      Pick
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
