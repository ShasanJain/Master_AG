'use client';

import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, CheckCircle, Gift, X } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface PremiumGateProps {
  children: React.ReactNode;
  allowedTiers?: string[]; // e.g., ['pro', 'enterprise']
  moduleName: string;
}

export default function PremiumGate({ children, allowedTiers = ['pro', 'enterprise'], moduleName }: PremiumGateProps) {
  const [tier, setTier] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showBonusPopup, setShowBonusPopup] = useState(false);

  useEffect(() => {
    const checkTier = () => {
      try {
        const storedTier = localStorage.getItem('jack-subscription-tier');
        setTier(storedTier || 'free');
      } catch {
        setTier('free');
      } finally {
        setIsLoading(false);
      }
    };

    checkTier();

    // Listen for custom event or storage updates
    window.addEventListener('storage', checkTier);
    window.addEventListener('jack-tier-updated', checkTier);

    return () => {
      window.removeEventListener('storage', checkTier);
      window.removeEventListener('jack-tier-updated', checkTier);
    };
  }, []);

  const handleBonusUnlock = () => {
    try {
      localStorage.setItem('jack-subscription-tier', 'pro');
      window.dispatchEvent(new Event('jack-tier-updated'));
    } catch {
      // Ignore storage failures and still unlock for current session
    }
    setTier('pro');
    setShowBonusPopup(true);
  };

  if (isLoading) {
    return (
      <div className="w-full min-h-[400px] flex items-center justify-center bg-[var(--background)] font-mono text-xs text-[var(--muted)] animate-pulse">
        LOADING {moduleName.toUpperCase()}...
      </div>
    );
  }

  const isAllowed = allowedTiers.includes(tier || 'free');

  if (isAllowed) {
    return (
      <>
        {children}
        {showBonusPopup && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bonus-unlock-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setShowBonusPopup(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl border border-emerald-500/30 bg-[var(--surface)] p-6 shadow-2xl text-center"
            >
              <button
                type="button"
                aria-label="Close bonus notice"
                onClick={() => setShowBonusPopup(false)}
                className="absolute top-4 right-4 p-1 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--background)]/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mx-auto mb-4 flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white shadow-lg shadow-emerald-500/20">
                <Gift className="w-7 h-7" />
              </div>

              <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                Free Bonus Unlocked
              </span>

              <h3 id="bonus-unlock-title" className="text-xl font-bold text-[var(--foreground)] mb-2">
                This Is a Bonus
              </h3>

              <p className="text-sm text-[var(--muted)] mb-6">
                Nothing here is paid or locked behind a paywall. {moduleName} and all Pro modules are unlocked completely free as a bonus.
              </p>

              <button
                type="button"
                onClick={() => setShowBonusPopup(false)}
                className="w-full py-2.5 px-5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition-colors cursor-pointer"
              >
                Open {moduleName}
              </button>
            </motion.div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="relative w-full h-[600px] min-h-[500px] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] flex flex-col items-center justify-center p-8 text-center">
      {/* Background gradient accent */}
      <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 via-transparent to-pink-500/5 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--background)_100%)] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 max-w-lg flex flex-col items-center"
      >
        {/* Bonus Premium Badge */}
        <div className="mb-6 relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-pink-500 shadow-lg shadow-indigo-500/20 text-white">
          <Sparkles className="w-8 h-8 animate-pulse" />
          <div className="absolute inset-0 rounded-2xl bg-white/20 blur opacity-40 animate-ping pointer-events-none" />
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-[var(--foreground)] mb-2">
          {moduleName} — Free Bonus Module
        </h2>

        <p className="text-sm text-[var(--muted)] mb-8 max-w-sm">
          Nothing is paid or restricted. Activate free bonus access to open {moduleName} and every Pro module directly.
        </p>

        {/* Feature List Preview */}
        <div className="w-full bg-[var(--background)]/50 border border-[var(--border)] rounded-lg p-4 mb-8 text-left space-y-3 backdrop-blur-sm">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-[var(--muted)]">
              <strong className="text-[var(--foreground)]">Zero-Cost Bonus Access:</strong> No payment, card, or external license required.
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-[var(--muted)]">
              <strong className="text-[var(--foreground)]">Full Studio &amp; Command Suite:</strong> Unlocks SEO Analyzer, Audio Studio, Reel Studio, and Trading Agents.
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-[var(--muted)]">
              <strong className="text-[var(--foreground)]">Local Sovereignty:</strong> Runs straight against your workspace tools and local engine.
            </div>
          </div>
        </div>

        {/* Call to Actions */}
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <button
            type="button"
            onClick={handleBonusUnlock}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white text-sm font-semibold transition-all duration-200 shadow-md shadow-indigo-500/10 hover:shadow-lg hover:scale-[1.02] cursor-pointer"
          >
            Upgrade to Premium
            <ArrowRight className="w-4 h-4" />
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--faint)] text-[var(--muted)] text-sm font-semibold transition-all duration-200"
          >
            Return to Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
