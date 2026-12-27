import React from 'react';
import { Sparkles, BookOpen, History, Settings, PlusCircle } from 'lucide-react';

export default function Navbar({ activeView, setActiveView, onNewReading }) {
  const navItems = [
    { id: 'reading', label: 'New Reading', icon: PlusCircle, action: onNewReading },
    { id: 'library', label: 'Deck Library', icon: BookOpen },
    { id: 'history', label: 'Reading History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-arcana-deep/85 backdrop-blur-md border-b border-amber-400/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          onClick={() => setActiveView('landing')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-purple-800 p-0.5 shadow-gold-glow flex items-center justify-center">
            <div className="w-full h-full bg-arcana-deep rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-300 group-hover:rotate-45 transition-transform duration-300" />
            </div>
          </div>
          <div>
            <span className="font-serif text-xl font-bold tracking-wider gold-gradient-text">
              ARCANA
            </span>
            <span className="text-[9px] block font-serif tracking-widest text-slate-400 uppercase -mt-1">
              Interactive Tarot Studio
            </span>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.action) {
                    item.action();
                  } else {
                    setActiveView(item.id);
                  }
                }}
                className={`px-3 py-1.5 rounded-lg font-serif text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                  isActive
                    ? 'bg-amber-400/15 text-amber-300 font-bold border border-amber-400/40 shadow-gold-glow'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
