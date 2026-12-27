import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  HelpCircle,
  Layers,
  Lock,
  RotateCw,
  Eye,
  CheckCircle,
  AlertCircle,
  Heart,
  Briefcase,
  Coins,
  Compass,
  Users,
  Moon,
  Scale,
  Feather,
} from 'lucide-react';
import { api } from '../services/api';
import ShuffleAnimation from '../components/ShuffleAnimation';
import TarotDeck from '../components/TarotDeck';
import SpreadLayout from '../components/SpreadLayout';
import InterpretationPanel from '../components/InterpretationPanel';
import CardModal from '../components/CardModal';

const ICON_MAP = {
  Heart,
  Sparkles,
  Scale,
  Eye,
  Users,
  Briefcase,
  Compass,
  Coins,
  Feather,
  Moon,
};

export default function ReadingWorkflowView({
  categories = [],
  spreads = [],
  initialCategoryId = null,
  existingReading = null,
  onComplete,
}) {
  // Workflow Step: 1 (Category), 2 (Question), 3 (Spread), 4 (Shuffle), 5 (Select), 7 (Reveal), 8 (Interpret)
  const [currentStep, setCurrentStep] = useState(1);
  const [categoryId, setCategoryId] = useState(initialCategoryId || 'general-reading');
  const [question, setQuestion] = useState('');
  const [spreadType, setSpreadType] = useState('past-present-future');
  const [reading, setReading] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [inspectedCard, setInspectedCard] = useState(null);
  const [revealingIndex, setRevealingIndex] = useState(null);

  // Set default spread whenever category changes
  useEffect(() => {
    if (categoryId) {
      const cat = categories.find((c) => c.id === categoryId);
      if (cat && cat.default_spread) {
        setSpreadType(cat.default_spread);
      }
    }
  }, [categoryId, categories]);

  // If loading an existing reading from history
  useEffect(() => {
    if (existingReading) {
      setReading(existingReading);
      setCategoryId(existingReading.category);
      setQuestion(existingReading.question);
      setSpreadType(existingReading.spread_type);

      if (existingReading.status === 'completed' && existingReading.interpretation) {
        setCurrentStep(8);
      } else if (existingReading.status === 'revealed') {
        setCurrentStep(7);
      } else if (existingReading.status === 'selected') {
        setCurrentStep(7);
      } else {
        setCurrentStep(5);
      }
    }
  }, [existingReading]);

  const currentCategory = categories.find((c) => c.id === categoryId) || categories[0];
  const currentSpread = spreads.find((s) => s.id === spreadType) || spreads[0];

  // STEP 1 -> STEP 2: Category Selected
  const handleCategoryNext = () => {
    if (!categoryId) return;
    setCurrentStep(2);
  };

  // STEP 2 -> STEP 3: Question Entered
  const handleQuestionNext = () => {
    if (!question.trim()) {
      setErrorMessage('Please enter a prompt or question to frame your spread.');
      return;
    }
    setErrorMessage('');
    setCurrentStep(3);
  };

  // STEP 3 -> STEP 4: Spread Selected, Create Reading in Backend
  const handleSpreadNext = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      // Backend automatically shuffles all 78 cards cryptographically during reading creation
      const newReading = await api.createReading({
        question: question.trim(),
        category: categoryId,
        spread_type: spreadType,
      });
      setReading(newReading);
      setCurrentStep(4); // Move to Shuffle Animation
    } catch (err) {
      setErrorMessage(err.message || 'Failed to initialize reading session.');
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 4 -> STEP 5: Shuffle complete, move to card selection
  const handleShuffleComplete = () => {
    setCurrentStep(5);
  };

  const handleReshuffle = async () => {
    if (!reading) return;
    try {
      const updated = await api.reshuffleReading(reading.id);
      setReading(updated);
    } catch (err) {
      console.error(err);
    }
  };

  // STEP 5 & 6: User Locks Selection
  const handleLockSelection = async (selectedPositions) => {
    if (!reading) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const updated = await api.selectCards(reading.id, selectedPositions);
      setReading(updated);
      setCurrentStep(7); // Move to Reveal step
    } catch (err) {
      setErrorMessage(err.message || 'Failed to lock card selection.');
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 7: Reveal Card (individual or all)
  const handleRevealCard = async (positionIndex = null) => {
    if (!reading) return;
    setRevealingIndex(positionIndex);
    try {
      const updated = await api.revealCards(reading.id, positionIndex);
      setReading(updated);

      // Check if all cards are now revealed
      const allRevealed = updated.cards.every((c) => c.is_revealed);
      if (allRevealed) {
        // Trigger celebratory confetti effect
        try {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.7 },
            colors: ['#D4AF37', '#FFE79A', '#7c3aed', '#a855f7'],
          });
        } catch (_) {}
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to reveal card.');
    } finally {
      setRevealingIndex(null);
    }
  };

  // STEP 7 -> STEP 8: Generate AI Interpretation
  const handleGenerateInterpretation = async () => {
    if (!reading) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const updated = await api.interpretReading(reading.id);
      setReading(updated);
      setCurrentStep(8);
      // Confetti celebration for wisdom revealed
      try {
        confetti({
          particleCount: 75,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#D4AF37', '#FFE79A', '#9333ea'],
        });
      } catch (_) {}
    } catch (err) {
      setErrorMessage(err.message || 'Failed to generate interpretation.');
    } finally {
      setIsLoading(false);
    }
  };

  const stepsList = [
    { num: 1, label: 'Category' },
    { num: 2, label: 'Question' },
    { num: 3, label: 'Spread' },
    { num: 4, label: 'Shuffle' },
    { num: 5, label: 'Select' },
    { num: 7, label: 'Reveal' },
    { num: 8, label: 'Interpret' },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8">
      {/* Workflow Step Breadcrumbs */}
      <div className="w-full glass-panel p-3 rounded-2xl mb-8 border-amber-400/20 overflow-x-auto">
        <div className="flex items-center justify-between min-w-[550px] px-4">
          {stepsList.map((step, idx) => {
            const isCompleted = currentStep > step.num;
            const isCurrent = currentStep === step.num;
            return (
              <React.Fragment key={step.num}>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-serif text-xs font-bold transition-all ${
                      isCompleted
                        ? 'bg-amber-400 text-slate-950 shadow-gold-glow'
                        : isCurrent
                        ? 'bg-purple-600 text-white ring-2 ring-amber-400'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {isCompleted ? <CheckCircle className="w-4 h-4" /> : step.num}
                  </div>
                  <span
                    className={`text-xs font-serif ${
                      isCurrent
                        ? 'text-amber-300 font-bold'
                        : isCompleted
                        ? 'text-slate-200'
                        : 'text-slate-500'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < stepsList.length - 1 && (
                  <div
                    className={`h-[1px] flex-1 mx-2 ${
                      isCompleted ? 'bg-amber-400/50' : 'bg-slate-800'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* STEP 1: CATEGORY SELECTION */}
      {currentStep === 1 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="font-serif text-3xl font-bold text-slate-100">Step 1: Inquiring Category</h2>
            <p className="text-xs text-slate-400">
              Choose the focus area you want to reflect on with the cards.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
            {categories.map((cat) => {
              const Icon = ICON_MAP[cat.icon] || Sparkles;
              const isSelected = categoryId === cat.id;
              return (
                <div
                  key={cat.id}
                  onClick={() => setCategoryId(cat.id)}
                  className={`p-5 rounded-2xl cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-purple-950/40 border-amber-400 shadow-gold-glow'
                      : 'glass-panel border-amber-400/20 hover:border-amber-400/50'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-arcana-deep border border-amber-400/30 flex items-center justify-center text-amber-300">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-serif text-base font-bold text-slate-100">{cat.name}</h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{cat.description}</p>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-6">
            <button
              onClick={handleCategoryNext}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-serif font-bold text-xs uppercase tracking-wider shadow-gold-glow flex items-center gap-2 cursor-pointer"
            >
              <span>Continue to Question</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 2: ASK A QUESTION */}
      {currentStep === 2 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-serif uppercase tracking-widest text-amber-400">
              {currentCategory?.name}
            </span>
            <h2 className="font-serif text-3xl font-bold text-slate-100">Step 2: Voice Your Question</h2>
            <p className="text-xs text-slate-400">
              Speak or write the inquiry held in your heart. Open-ended questions yield the deepest symbolic insight.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border-amber-400/30 space-y-4">
            <label className="text-xs font-serif font-bold text-amber-200 block">
              Your Question or Intention:
            </label>
            <textarea
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. What trade-offs should I weigh before taking on this new project? Where should I focus my energy this quarter?"
              className="w-full p-4 rounded-xl bg-arcana-deep border border-amber-400/30 focus:border-amber-400 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-amber-400 leading-relaxed font-light"
            />

            {/* Sample questions */}
            {currentCategory?.sample_questions && (
              <div className="pt-2">
                <span className="text-[11px] font-serif text-amber-300/80 block mb-2">
                  Sample questions for inspiration:
                </span>
                <div className="flex flex-wrap gap-2">
                  {currentCategory.sample_questions.map((sample, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setQuestion(sample)}
                      className="text-[11px] px-3 py-1.5 rounded-lg bg-arcana-deep/80 hover:bg-arcana-card text-slate-300 hover:text-amber-200 border border-amber-400/20 transition-colors text-left"
                    >
                      "{sample}"
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white text-xs font-serif flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              onClick={handleQuestionNext}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-serif font-bold text-xs uppercase tracking-wider shadow-gold-glow flex items-center gap-2 cursor-pointer"
            >
              <span>Select Spread</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 3: SPREAD SELECTION */}
      {currentStep === 3 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="font-serif text-3xl font-bold text-slate-100">Step 3: Select Tarot Spread</h2>
            <p className="text-xs text-slate-400">
              Each spread maps drawn cards to structured perspective slots.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-4">
            {spreads.map((spread) => {
              const isSelected = spreadType === spread.id;
              return (
                <div
                  key={spread.id}
                  onClick={() => setSpreadType(spread.id)}
                  className={`p-5 rounded-2xl cursor-pointer transition-all border flex flex-col justify-between ${
                    isSelected
                      ? 'bg-purple-950/40 border-amber-400 shadow-gold-glow'
                      : 'glass-panel border-amber-400/20 hover:border-amber-400/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
                        {spread.card_count} Cards
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-slate-100 mb-1">{spread.name}</h3>
                    <p className="text-xs text-slate-400 mb-4">{spread.description}</p>
                  </div>

                  {/* Position preview list */}
                  <div className="pt-3 border-t border-amber-400/15">
                    <div className="text-[10px] font-serif uppercase tracking-wider text-amber-300/80 mb-1.5">
                      Positions:
                    </div>
                    <div className="space-y-1">
                      {spread.positions.slice(0, 4).map((p) => (
                        <div key={p.index} className="text-[11px] text-slate-300 flex items-center gap-1.5 truncate">
                          <span className="w-3.5 h-3.5 rounded-full bg-slate-800 text-amber-300 text-[9px] flex items-center justify-center shrink-0">
                            {p.index}
                          </span>
                          <span className="truncate">{p.title}</span>
                        </div>
                      ))}
                      {spread.positions.length > 4 && (
                        <div className="text-[10px] text-slate-500 italic pl-5">
                          + {spread.positions.length - 4} more positions
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-6">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white text-xs font-serif flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              onClick={handleSpreadNext}
              disabled={isLoading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-serif font-bold text-xs uppercase tracking-wider shadow-gold-glow flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isLoading ? 'Shuffling the Deck...' : 'Shuffle & Draw'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 4: SHUFFLE ANIMATION */}
      {currentStep === 4 && (
        <ShuffleAnimation
          onComplete={handleShuffleComplete}
          onReshuffle={handleReshuffle}
        />
      )}

      {/* STEP 5: CARD SELECTION */}
      {currentStep === 5 && reading && (
        <TarotDeck
          requiredCount={currentSpread?.card_count || 3}
          onLockSelection={handleLockSelection}
          isSubmitting={isLoading}
          error={errorMessage}
        />
      )}

      {/* STEP 7: CARD REVEAL */}
      {currentStep === 7 && reading && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <div className="text-xs font-serif uppercase tracking-widest text-amber-300 font-bold">
              {currentSpread?.name} • {reading.category_name}
            </div>
            <h2 className="font-serif text-3xl font-bold text-slate-100">Step 7: Reveal the Cards</h2>
            <p className="text-xs text-slate-400">
              Question: <span className="italic text-amber-200">"{reading.question}"</span>
            </p>
          </div>

          {/* Reveal Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => handleRevealCard(null)}
              className="px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 font-serif text-xs flex items-center gap-1.5 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Reveal All Cards</span>
            </button>
          </div>

          {/* Spread Presentation */}
          <SpreadLayout
            spreadType={reading.spread_type}
            cards={reading.cards || []}
            onCardReveal={handleRevealCard}
            onCardInspect={(c) => setInspectedCard(c)}
            revealingIndex={revealingIndex}
          />

          {/* Proceed to Interpretation button (available when all cards are revealed) */}
          {reading.cards?.every((c) => c.is_revealed) && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-6"
            >
              <button
                onClick={handleGenerateInterpretation}
                disabled={isLoading}
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-serif font-bold text-sm tracking-wider shadow-gold-glow flex items-center gap-2.5 transition-all cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isLoading ? 'Synthesizing Arcana AI Reading...' : 'Generate Full AI Interpretation'}</span>
              </button>
              <p className="text-[11px] text-slate-400 mt-2 font-serif">
                Synthesizes traditional symbolism, orientations, positions, and context into structured wisdom.
              </p>
            </motion.div>
          )}
        </div>
      )}

      {/* STEP 8: INTERPRETATION DISPLAY */}
      {currentStep === 8 && reading && (
        <div className="space-y-8">
          {/* Spread Snapshot at top */}
          <div className="text-center max-w-xl mx-auto space-y-1">
            <div className="text-xs font-serif uppercase tracking-widest text-amber-300 font-bold">
              Reading Completed
            </div>
            <h2 className="font-serif text-3xl font-bold text-slate-100">
              {reading.category_name}
            </h2>
            <p className="text-xs text-slate-400">
              "{reading.question}"
            </p>
          </div>

          {/* Cards Layout Snapshot */}
          <SpreadLayout
            spreadType={reading.spread_type}
            cards={reading.cards || []}
            onCardInspect={(c) => setInspectedCard(c)}
          />

          {/* Interpretation Details */}
          {reading.interpretation ? (
            <InterpretationPanel
              interpretation={reading.interpretation}
              question={reading.question}
              categoryName={reading.category_name}
              spreadName={reading.spread_name}
            />
          ) : (
            <div className="text-center py-10">
              <button
                onClick={handleGenerateInterpretation}
                disabled={isLoading}
                className="px-6 py-3 rounded-xl bg-amber-500 text-slate-950 font-serif font-bold text-xs"
              >
                {isLoading ? 'Generating Interpretation...' : 'Load Interpretation'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Card Inspection Modal */}
      {inspectedCard && (
        <CardModal
          card={inspectedCard.card}
          orientation={inspectedCard.orientation}
          onClose={() => setInspectedCard(null)}
        />
      )}
    </div>
  );
}
