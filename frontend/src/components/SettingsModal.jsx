import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings as SettingsIcon,
  X,
  Check,
  Sliders,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { api } from '../services/api';

const DEFAULT_PREFS = {
  reversal_probability: 0.35,
  allow_reversals: true,
};

const REVERSAL_PRESETS = [
  { label: 'Rare', value: 0.15 },
  { label: 'Classic', value: 0.35 },
  { label: 'Coin Flip', value: 0.5 },
  { label: 'High', value: 0.7 },
];

function describeReversalRate(prob) {
  if (prob === 0) return 'All cards appear upright.';
  if (prob >= 1) return 'Every card appears reversed.';
  const oneIn = Math.max(1, Math.round(1 / prob));
  return `Roughly 1 in ${oneIn} drawn ${oneIn === 1 ? 'card' : 'cards'} appears reversed.`;
}

export default function SettingsModal({ isOpen, onClose }) {
  const [serverSettings, setServerSettings] = useState(null);
  const [draft, setDraft] = useState(DEFAULT_PREFS);
  const [isFetching, setIsFetching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text }

  const loadSettings = useCallback(async () => {
    setIsFetching(true);
    setFeedback(null);
    try {
      const res = await api.getSettings();
      const loaded = {
        reversal_probability: res.reversal_probability,
        allow_reversals: res.allow_reversals,
      };
      setServerSettings(loaded);
      setDraft(loaded);
    } catch (err) {
      setFeedback({ type: 'error', text: `Couldn't load settings: ${err.message}` });
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) loadSettings();
  }, [isOpen, loadSettings]);

  // Close with Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const hasChanges =
    Boolean(serverSettings) &&
    (draft.allow_reversals !== serverSettings.allow_reversals ||
      Math.abs(draft.reversal_probability - serverSettings.reversal_probability) > 0.001);

  const handleSave = async () => {
    setIsSaving(true);
    setFeedback(null);
    try {
      const updated = await api.updateSettings({
        reversal_probability: draft.reversal_probability,
        allow_reversals: draft.allow_reversals,
      });
      const saved = {
        reversal_probability: updated.reversal_probability,
        allow_reversals: updated.allow_reversals,
      };
      setServerSettings(saved);
      setDraft(saved);
      setFeedback({ type: 'success', text: 'Preferences saved!' });
    } catch (err) {
      setFeedback({ type: 'error', text: `Failed to save settings: ${err.message}` });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setDraft(DEFAULT_PREFS);
    setFeedback(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md glass-panel-glow rounded-3xl border border-amber-400/35 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-amber-400/15 bg-arcana-deep/60">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
                  <SettingsIcon className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-slate-100">
                    Settings
                  </h2>
                  <p className="text-xs text-slate-400">
                    Customize your card draws
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                aria-label="Close settings"
                className="w-8 h-8 rounded-full bg-arcana-deep border border-amber-400/30 text-slate-300 hover:text-white hover:border-amber-400/70 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              {isFetching ? (
                <div className="py-10 flex flex-col items-center gap-2 text-slate-400 text-xs">
                  <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
                  <span>Loading preferences...</span>
                </div>
              ) : (
                <>
                  {feedback && (
                    <div
                      className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
                        feedback.type === 'success'
                          ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                          : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                      }`}
                    >
                      {feedback.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                      )}
                      <span>{feedback.text}</span>
                    </div>
                  )}

                  {/* Reversed Cards Setting */}
                  <div className="p-5 rounded-2xl bg-arcana-deep/80 border border-amber-400/20 space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-serif font-bold text-amber-200 flex items-center gap-1.5">
                          <Sliders className="w-3.5 h-3.5 text-amber-400" />
                          <span>Reversed Cards</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Allow drawn cards to appear upside down for a contrasting perspective
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={draft.allow_reversals}
                        onClick={() =>
                          setDraft((d) => ({ ...d, allow_reversals: !d.allow_reversals }))
                        }
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                          draft.allow_reversals
                            ? 'bg-amber-500 border-amber-300'
                            : 'bg-slate-800 border-slate-600'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-[1px] ${
                            draft.allow_reversals ? 'translate-x-[21px]' : 'translate-x-[1px]'
                          }`}
                        />
                      </button>
                    </div>

                    {draft.allow_reversals && (
                      <div className="pt-3 border-t border-slate-800/80 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-300">How often?</span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 font-mono font-bold">
                            {Math.round(draft.reversal_probability * 100)}%
                          </span>
                        </div>

                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={draft.reversal_probability}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              reversal_probability: parseFloat(e.target.value),
                            }))
                          }
                          className="w-full accent-amber-400 cursor-pointer"
                        />

                        <div className="flex flex-wrap items-center gap-2">
                          {REVERSAL_PRESETS.map((preset) => {
                            const active =
                              Math.abs(draft.reversal_probability - preset.value) < 0.01;
                            return (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() =>
                                  setDraft((d) => ({ ...d, reversal_probability: preset.value }))
                                }
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                                  active
                                    ? 'bg-amber-400/20 border-amber-400/70 text-amber-200'
                                    : 'bg-slate-900/80 border-slate-700/80 text-slate-400 hover:text-slate-200 hover:border-slate-500'
                                }`}
                              >
                                {preset.label} ({Math.round(preset.value * 100)}%)
                              </button>
                            );
                          })}
                        </div>

                        <p className="text-[11px] text-slate-400">
                          {describeReversalRate(draft.reversal_probability)}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-amber-400/15 bg-arcana-deep/60">
              <button
                type="button"
                onClick={handleResetDefaults}
                className="px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-amber-200 text-xs flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset defaults</span>
              </button>

              <div className="flex items-center gap-2.5">
                {hasChanges && (
                  <span className="text-[11px] text-amber-300/90 hidden sm:inline">
                    Unsaved
                  </span>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white text-xs font-serif transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving || isFetching || !hasChanges}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-serif font-bold text-xs shadow-gold-glow flex items-center gap-1.5 transition-all disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
