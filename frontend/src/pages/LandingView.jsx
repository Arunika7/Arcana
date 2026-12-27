import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  BookOpen,
  ArrowRight,
  Heart,
  Briefcase,
  Coins,
  Compass,
  Users,
  Moon,
  Scale,
  Eye,
  Feather,
  RotateCw,
} from 'lucide-react';
import TarotCard from '../components/TarotCard';
import { api } from '../services/api';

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

export default function LandingView({ categories, onSelectCategory, onStartNewReading, onInspectCard }) {
  const [dailyCard, setDailyCard] = useState(null);

  useEffect(() => {
    // Pick daily card from Major Arcana for inspiration
    api.getCards({ arcana: 'Major' }).then((cards) => {
      if (cards && cards.length > 0) {
        // Daily hash based on date string
        const todayStr = new Date().toISOString().slice(0, 10);
        let hash = 0;
        for (let i = 0; i < todayStr.length; i++) hash += todayStr.charCodeAt(i);
        const idx = hash % cards.length;
        setDailyCard(cards[idx]);
      }
    }).catch(console.error);
  }, []);

  return (
    <div className="w-full">
      {/* HERO SECTION */}
      <section className="relative py-16 sm:py-24 px-4 overflow-hidden text-center flex flex-col items-center justify-center">
        {/* Ambient celestial glow background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-3xl mx-auto space-y-6"
        >
          {/* Top Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-arcana-card border border-amber-400/30 text-amber-300 text-xs font-serif uppercase tracking-widest shadow-gold-glow">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Creative Engineering Demo • 78-Card Rider-Waite Experience</span>
          </div>

          {/* Heading */}
          <h1 className="font-serif text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-100 leading-tight">
            Fresh Perspectives from a{' '}
            <span className="gold-gradient-text">Classic 78-Card Deck</span>
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
            Built just for fun as a creative full-stack showcase. Experience cryptographic
            Fisher-Yates shuffling, interactive card reveals, and playful AI-assisted reflection
            prompts for career, strategy, creative projects, and big-picture thinking.
          </p>

          {/* Call to Actions */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
              onClick={onStartNewReading}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-serif font-bold text-sm tracking-wider shadow-gold-glow flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Draw a Reading</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>
      </section>

      {/* DAILY ORACLE INSPIRATION */}
      {dailyCard && (
        <section className="max-w-4xl mx-auto px-4 py-8">
          <div className="glass-panel-glow p-6 sm:p-8 rounded-3xl border-amber-400/30 flex flex-col sm:flex-row items-center gap-8">
            <div className="shrink-0 cursor-pointer" onClick={() => onInspectCard && onInspectCard({ card: dailyCard, orientation: 'upright' })}>
              <TarotCard
                card={dailyCard}
                orientation="upright"
                isRevealed={true}
                size="md"
                showBadges={false}
                className="shadow-gold-glow hover:scale-105 transition-transform"
              />
            </div>

            <div className="space-y-3 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-serif uppercase tracking-wider">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Card of the Day</span>
              </div>
              <h3 className="font-serif text-2xl font-bold text-slate-100">
                {dailyCard.name}
              </h3>
              <p className="text-xs text-amber-200/90 font-serif uppercase tracking-wider">
                {dailyCard.upright_meaning}
              </p>
              <p className="text-sm text-slate-300 leading-relaxed font-light">
                {dailyCard.general_life_interpretation}
              </p>
              <div className="pt-2">
                <button
                  onClick={() => onInspectCard && onInspectCard({ card: dailyCard, orientation: 'upright' })}
                  className="text-xs text-amber-300 hover:text-amber-200 underline font-serif inline-flex items-center gap-1"
                >
                  <span>Explore Card Symbolism</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* THE 10 READING CATEGORIES */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-serif uppercase tracking-widest text-amber-300 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Pick a Focus Area</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-100">
            Categories for Reflection
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto font-light">
            Each category pairs tailored reflection prompts with a matching card spread.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat, idx) => {
            const Icon = ICON_MAP[cat.icon] || Sparkles;
            return (
              <motion.div
                key={cat.id}
                whileHover={{ y: -5, scale: 1.02 }}
                onClick={() => onSelectCategory(cat.id)}
                className="glass-panel p-6 rounded-2xl border-amber-400/20 hover:border-amber-400/60 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-purple-950/60 border border-amber-400/30 flex items-center justify-center text-amber-300 mb-4 group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-amber-400/10 flex items-center justify-between text-xs text-amber-300/80 font-serif">
                  <span>Enter Inquiry</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
