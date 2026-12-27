import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Trash2, ArrowRight, Calendar, Sparkles, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export default function HistoryView({ onReopenReading, onStartNewReading }) {
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchHistory = () => {
    setIsLoading(true);
    api.getReadingHistory()
      .then((data) => setHistory(data))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you wish to permanently delete this reading from your history?')) {
      return;
    }
    setDeletingId(id);
    try {
      await api.deleteReading(id);
      setHistory(history.filter((h) => h.id !== id));
    } catch (err) {
      alert(`Failed to delete reading: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (_) {
      return isoString;
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center space-y-2 mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-arcana-card border border-amber-400/30 text-amber-300 text-xs font-serif uppercase tracking-widest">
          <History className="w-3.5 h-3.5 text-amber-400" />
          <span>Saved Sessions</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-100">
          Your Reading History
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto font-light">
          Revisit past draws, inspect the card layouts, and review their generated notes.
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-amber-200 font-serif text-sm">
          Loading saved readings...
        </div>
      ) : history.length === 0 ? (
        /* Empty State */
        <div className="glass-panel p-10 rounded-3xl text-center max-w-md mx-auto space-y-4 border-amber-400/20">
          <div className="w-12 h-12 rounded-full bg-purple-950/60 border border-amber-400/30 flex items-center justify-center text-amber-300 mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-lg font-bold text-slate-100">
            No Saved Readings Yet
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your archive is empty. Start a new reading to save your first spread and generated reflection.
          </p>
          <button
            onClick={onStartNewReading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-serif font-bold text-xs uppercase tracking-wider shadow-gold-glow cursor-pointer transition-all"
          >
            Begin Your First Reading
          </button>
        </div>
      ) : (
        /* History List */
        <div className="space-y-4">
          {history.map((item) => (
            <motion.div
              key={item.id}
              whileHover={{ scale: 1.01 }}
              onClick={() => onReopenReading(item.id)}
              className="glass-panel p-5 sm:p-6 rounded-2xl border-amber-400/20 hover:border-amber-400/50 transition-all cursor-pointer group flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
            >
              {/* Left Details */}
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-serif font-bold text-amber-300 uppercase tracking-wider">
                    {item.category_name}
                  </span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-400">{item.spread_name}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-500 flex items-center gap-1 text-[11px]">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(item.created_at)}</span>
                  </span>
                </div>

                <h3 className="font-serif text-lg font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
                  "{item.question}"
                </h3>

                {/* Card Thumbnails Preview */}
                <div className="flex items-center gap-2 pt-1 overflow-x-auto">
                  {item.preview_cards?.map((card, i) => (
                      <div
                        key={i}
                        className="w-9 aspect-[300/527] rounded border border-amber-400/40 overflow-hidden relative shrink-0 shadow bg-[#0b0a18]"
                        title={`${card.name} (${card.orientation})`}
                      >
                        <img
                          src={card.image_path || `/cards/${card.card_id}.jpg`}
                          alt={card.name}
                          className={`w-full h-full object-contain ${
                            card.orientation === 'reversed' ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                  ))}
                  {item.preview_cards?.length === 0 && (
                    <span className="text-[11px] text-slate-500 italic">No cards revealed</span>
                  )}
                </div>
              </div>

              {/* Right Action Buttons */}
              <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                <button
                  onClick={(e) => handleDelete(item.id, e)}
                  disabled={deletingId === item.id}
                  title="Delete Reading"
                  className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="px-4 py-2 rounded-xl bg-amber-500/15 group-hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 font-serif text-xs font-bold flex items-center gap-1.5 transition-all">
                  <span>Reopen Reading</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
