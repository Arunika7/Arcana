import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Sparkles, BookOpen, Filter, RotateCw } from 'lucide-react';
import { api } from '../services/api';
import TarotCard from '../components/TarotCard';
import CardModal from '../components/CardModal';

export default function LibraryView() {
  const [cards, setCards] = useState([]);
  const [filteredCards, setFilteredCards] = useState([]);
  const [selectedArcana, setSelectedArcana] = useState('All'); // 'All', 'Major', 'Minor'
  const [selectedSuit, setSelectedSuit] = useState('All'); // 'All', 'Wands', 'Cups', 'Swords', 'Pentacles'
  const [searchQuery, setSearchQuery] = useState('');
  const [previewOrientation, setPreviewOrientation] = useState('upright'); // 'upright' | 'reversed'
  const [activeModalCard, setActiveModalCard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    api.getCards()
      .then((data) => {
        setCards(data);
        setFilteredCards(data);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    let result = cards;

    if (selectedArcana !== 'All') {
      result = result.filter((c) => c.arcana === selectedArcana);
    }

    if (selectedSuit !== 'All') {
      result = result.filter((c) => c.suit === selectedSuit);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.upright_meaning.toLowerCase().includes(q) ||
          c.reversed_meaning.toLowerCase().includes(q)
      );
    }

    setFilteredCards(result);
  }, [cards, selectedArcana, selectedSuit, searchQuery]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center space-y-2 mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-arcana-card border border-amber-400/30 text-amber-300 text-xs font-serif uppercase tracking-widest">
          <BookOpen className="w-3.5 h-3.5 text-amber-400" />
          <span>Rider-Waite-Smith Compendium</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-100">
          The 78 Cards of the Tarot
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto font-light">
          Explore the timeless archetypes, upright illuminations, and reversed shadow reflections
          of the complete deck.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl mb-8 border-amber-400/20 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by card name or meaning..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-arcana-deep border border-amber-400/30 focus:border-amber-400 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          {/* Orientation Toggle */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-serif">View Mode:</span>
            <button
              onClick={() =>
                setPreviewOrientation(previewOrientation === 'upright' ? 'reversed' : 'upright')
              }
              className="px-3 py-1.5 rounded-lg border border-amber-400/30 bg-arcana-deep text-amber-300 hover:text-white text-xs font-serif flex items-center gap-1.5 transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{previewOrientation === 'upright' ? 'Upright View' : 'Reversed View'}</span>
            </button>
          </div>
        </div>

        {/* Category & Suit Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-amber-400/10">
          <span className="text-xs text-slate-400 font-serif mr-1">Filter Arcana:</span>
          {['All', 'Major', 'Minor'].map((arcana) => (
            <button
              key={arcana}
              onClick={() => {
                setSelectedArcana(arcana);
                if (arcana === 'Major') setSelectedSuit('All');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-serif transition-all ${
                selectedArcana === arcana
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-gold-glow'
                  : 'bg-arcana-deep/80 text-slate-300 hover:text-amber-200 border border-amber-400/20'
              }`}
            >
              {arcana}
            </button>
          ))}

          {selectedArcana !== 'Major' && (
            <>
              <span className="text-xs text-slate-400 font-serif ml-3 mr-1">Suits:</span>
              {['All', 'Wands', 'Cups', 'Swords', 'Pentacles'].map((suit) => (
                <button
                  key={suit}
                  onClick={() => setSelectedSuit(suit)}
                  className={`px-3 py-1 rounded-lg text-xs font-serif transition-all ${
                    selectedSuit === suit
                      ? 'bg-purple-600 text-white font-bold border border-amber-400/50'
                      : 'bg-arcana-deep/80 text-slate-300 hover:text-amber-200 border border-amber-400/20'
                  }`}
                >
                  {suit}
                </button>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-400 mb-6 font-serif px-2">
        <span>Showing {filteredCards.length} of 78 cards</span>
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="text-amber-300 hover:underline"
          >
            Clear Search
          </button>
        )}
      </div>

      {/* Cards Grid */}
      {isLoading ? (
        <div className="text-center py-20 text-amber-200 font-serif text-sm">
          Loading the 78-card deck...
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6 justify-items-center">
          {filteredCards.map((card) => (
            <motion.div
              key={card.id}
              whileHover={{ y: -6, scale: 1.03 }}
              onClick={() => setActiveModalCard(card)}
              className="flex flex-col items-center cursor-pointer group"
            >
              <TarotCard
                card={card}
                orientation={previewOrientation}
                isRevealed={true}
                size="md"
                showBadges={false}
                className="shadow-xl group-hover:border-amber-400/80 transition-all"
              />
              <div className="mt-2.5 text-center max-w-[150px] space-y-0.5">
                <div className="font-serif text-xs font-bold text-slate-100 group-hover:text-amber-300 transition-colors truncate">
                  {card.name}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {card.arcana === 'Major' ? 'Major Arcana' : `${card.rank} of ${card.suit}`}
                </div>
                {previewOrientation === 'reversed' && (
                  <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-amber-950/80 text-amber-300 border border-amber-500/40">
                    <RotateCw className="w-2.5 h-2.5" />
                    <span>Reversed</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Card Detail Modal */}
      {activeModalCard && (
        <CardModal
          card={activeModalCard}
          orientation={previewOrientation}
          onClose={() => setActiveModalCard(null)}
        />
      )}
    </div>
  );
}
