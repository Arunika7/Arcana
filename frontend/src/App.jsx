import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingView from './pages/LandingView';
import ReadingWorkflowView from './pages/ReadingWorkflowView';
import LibraryView from './pages/LibraryView';
import HistoryView from './pages/HistoryView';
import SettingsModal from './components/SettingsModal';
import CardModal from './components/CardModal';
import { api } from './services/api';
import { Sparkles } from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState('landing'); // 'landing', 'reading', 'library', 'history'
  const [categories, setCategories] = useState([]);
  const [spreads, setSpreads] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [loadedReading, setLoadedReading] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [inspectedCardModal, setInspectedCardModal] = useState(null);

  useEffect(() => {
    // Fetch categories and spreads from backend API
    Promise.all([api.getCategories(), api.getSpreads()])
      .then(([cats, sps]) => {
        setCategories(cats);
        setSpreads(sps);
      })
      .catch((err) => {
        console.error('Failed to load categories/spreads:', err);
      });
  }, []);

  const handleStartNewReading = () => {
    setLoadedReading(null);
    setSelectedCategoryId(null);
    setActiveView('reading');
  };

  const handleSelectCategoryFromLanding = (catId) => {
    setLoadedReading(null);
    setSelectedCategoryId(catId);
    setActiveView('reading');
  };

  const handleReopenReading = async (readingId) => {
    try {
      const fullReading = await api.getReading(readingId);
      setLoadedReading(fullReading);
      setActiveView('reading');
    } catch (err) {
      alert(`Could not load reading: ${err.message}`);
    }
  };

  const handleInspectCard = (cardData) => {
    setInspectedCardModal(cardData);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#080411] text-slate-100">
      {/* Navigation Bar */}
      <Navbar
        activeView={activeView}
        setActiveView={(view) => {
          if (view === 'settings') {
            setIsSettingsOpen(true);
          } else {
            setActiveView(view);
          }
        }}
        onNewReading={handleStartNewReading}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full flex flex-col">
        {activeView === 'landing' && (
          <LandingView
            categories={categories}
            onSelectCategory={handleSelectCategoryFromLanding}
            onStartNewReading={handleStartNewReading}
            onInspectCard={handleInspectCard}
          />
        )}

        {activeView === 'reading' && (
          <ReadingWorkflowView
            key={loadedReading ? loadedReading.id : 'new-reading'}
            categories={categories}
            spreads={spreads}
            initialCategoryId={selectedCategoryId}
            existingReading={loadedReading}
            onComplete={() => setActiveView('history')}
          />
        )}

        {activeView === 'library' && <LibraryView />}

        {activeView === 'history' && (
          <HistoryView
            onReopenReading={handleReopenReading}
            onStartNewReading={handleStartNewReading}
          />
        )}
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Global Card Inspection Modal */}
      {inspectedCardModal && (
        <CardModal
          card={inspectedCardModal.card}
          orientation={inspectedCardModal.orientation || 'upright'}
          onClose={() => setInspectedCardModal(null)}
        />
      )}

      {/* Mystical Footer */}
      <footer className="w-full bg-[#05020c] border-t border-amber-400/15 py-8 px-4 text-center mt-auto">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex items-center justify-center gap-2 text-xs font-serif text-amber-300/80">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>ARCANA • Full-Stack Tarot Engineering Showcase</span>
          </div>

          <p className="text-[11px] text-slate-400 max-w-2xl mx-auto font-light leading-relaxed">
            Prepared as a creative side project & technical demonstration.
            Tarot is an archetypal mirror for personal reflection, creative inspiration, and self-discovery.
          </p>

          <div className="pt-2 text-[10px] text-slate-500 flex flex-wrap items-center justify-center gap-3">
            <span className="px-2 py-0.5 rounded bg-purple-950/40 border border-purple-500/20 text-purple-300">Built for fun & learning</span>
            <span>•</span>
            <span>Cryptographic Randomization (Fisher-Yates)</span>
            <span>•</span>
            <span>CC0 Rider-Waite-Smith Artwork</span>
            <span>•</span>
            <span>AI Narrative Synthesis</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
