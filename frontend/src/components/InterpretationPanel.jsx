import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  BookOpen,
  Compass,
  Sun,
  ShieldAlert,
  Flame,
  CheckCircle,
  Copy,
  Check,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export default function InterpretationPanel({ interpretation, question, categoryName, spreadName }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'cards', 'connections', 'guidance'
  const [copied, setCopied] = useState(false);

  if (!interpretation) return null;

  const handleCopy = () => {
    const textToCopy = `ARCANA TAROT READING
Question: "${question}"
Category: ${categoryName} | Spread: ${spreadName}

--- OVERALL READING ---
${interpretation.overall_reading}

--- CONTEXT & QUESTION MEANING ---
${interpretation.context_meaning}

--- POSITIVE ASPECTS ---
${interpretation.positive_aspects}

--- CHALLENGES & CAUTIONS ---
${interpretation.challenges_and_cautions}

--- PRACTICAL ADVICE ---
${interpretation.practical_advice}

--- ETHICAL DISCLAIMER ---
${interpretation.ethical_disclaimer}
`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tabs = [
    { id: 'overview', label: 'Synthesis & Meaning', icon: Sparkles },
    { id: 'cards', label: 'Card by Card', icon: BookOpen },
    { id: 'connections', label: 'Interconnections', icon: Compass },
    { id: 'guidance', label: 'Advice & Shadow', icon: Sun },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto my-8">
      {/* Container Panel */}
      <div className="glass-panel-glow rounded-3xl overflow-hidden border-amber-400/30 shadow-2xl">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-purple-950/80 via-arcana-card to-purple-950/80 p-6 border-b border-amber-400/20 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-serif uppercase tracking-widest text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Structured Archetypal Synthesis</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-slate-100 mt-1">
              Arcana AI Interpretation
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Reflecting on: <span className="text-amber-200/90 italic">"{question}"</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopy}
              className="px-3.5 py-1.5 rounded-lg border border-amber-400/30 hover:bg-amber-400/10 text-amber-200 text-xs font-serif flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Reading'}</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-amber-400/15 bg-arcana-deep/80 px-4 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3.5 px-4 font-serif text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
                  isActive
                    ? 'border-amber-400 text-amber-300 font-bold bg-amber-400/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {/* TAB 1: OVERVIEW & SYNTHESIS */}
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Master Reading Summary Box */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 via-purple-900/15 to-transparent border border-amber-400/30">
                  <h3 className="font-serif text-sm uppercase tracking-widest text-amber-300 font-bold mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Overall Takeaway</span>
                  </h3>
                  <p className="text-slate-200 leading-relaxed text-sm sm:text-base font-light">
                    {interpretation.overall_reading}
                  </p>
                </div>

                {/* Meaning in context of Question */}
                <div className="p-6 rounded-2xl glass-panel border-amber-400/20">
                  <h3 className="font-serif text-sm uppercase tracking-widest text-indigo-300 font-bold mb-3 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-400" />
                    <span>In Context of Your Prompt</span>
                  </h3>
                  <p className="text-slate-300 leading-relaxed text-sm">
                    {interpretation.context_meaning}
                  </p>
                </div>
              </motion.div>
            )}

            {/* TAB 2: INDIVIDUAL CARDS DEEP DIVE */}
            {activeTab === 'cards' && (
              <motion.div
                key="cards"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="text-xs text-slate-400 font-serif mb-4">
                  Detailed analysis of each archetype seated in its spread position:
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {interpretation.individual_cards?.map((cItem, i) => (
                    <div
                      key={i}
                      className="p-5 rounded-2xl glass-panel border-amber-400/25 hover:border-amber-400/50 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-serif uppercase tracking-widest text-amber-400 font-bold">
                          {cItem.position_title}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            cItem.orientation === 'reversed'
                              ? 'bg-amber-950/80 text-amber-300 border border-amber-500/40'
                              : 'bg-indigo-950/80 text-indigo-300 border border-indigo-500/40'
                          }`}
                        >
                          {cItem.orientation.toUpperCase()}
                        </span>
                      </div>

                      <h4 className="font-serif text-lg font-bold text-slate-100 mb-2">
                        {cItem.card_name}
                      </h4>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {cItem.interpretation}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* TAB 3: CONNECTIONS & ELEMENTALS */}
            {activeTab === 'connections' && (
              <motion.div
                key="connections"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="p-6 rounded-2xl glass-panel border-amber-400/25">
                  <h3 className="font-serif text-sm uppercase tracking-widest text-amber-300 font-bold mb-3 flex items-center gap-2">
                    <Compass className="w-4 h-4 text-amber-400" />
                    <span>Archetypal Synergies & Cross-Currents</span>
                  </h3>
                  <p className="text-slate-300 leading-relaxed text-sm">
                    {interpretation.card_connections}
                  </p>
                </div>
              </motion.div>
            )}

            {/* TAB 4: ADVICE & SHADOW */}
            {activeTab === 'guidance' && (
              <motion.div
                key="guidance"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Positive Aspects */}
                  <div className="p-6 rounded-2xl bg-emerald-950/20 border border-emerald-500/30">
                    <h3 className="font-serif text-sm uppercase tracking-widest text-emerald-300 font-bold mb-3 flex items-center gap-2">
                      <Sun className="w-4 h-4 text-emerald-400" />
                      <span>Luminous Gifts & Strengths</span>
                    </h3>
                    <p className="text-slate-300 leading-relaxed text-sm">
                      {interpretation.positive_aspects}
                    </p>
                  </div>

                  {/* Challenges & Cautions */}
                  <div className="p-6 rounded-2xl bg-amber-950/20 border border-amber-500/30">
                    <h3 className="font-serif text-sm uppercase tracking-widest text-amber-300 font-bold mb-3 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-amber-400" />
                      <span>Shadow Aspects & Mindful Cautions</span>
                    </h3>
                    <p className="text-slate-300 leading-relaxed text-sm">
                      {interpretation.challenges_and_cautions}
                    </p>
                  </div>
                </div>

                {/* Practical Advice */}
                <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-900/30 to-arcana-card border border-purple-500/30">
                  <h3 className="font-serif text-sm uppercase tracking-widest text-purple-300 font-bold mb-3 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-400" />
                    <span>Actionable Wisdom & Reflection</span>
                  </h3>
                  <p className="text-slate-200 leading-relaxed text-sm font-medium">
                    {interpretation.practical_advice}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Ethical Guardrail Disclaimer Footer */}
        <div className="bg-black/50 p-4 border-t border-amber-400/15 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
            <strong className="text-amber-300/90 font-serif">Ethical Guidance: </strong>
            {interpretation.ethical_disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}
