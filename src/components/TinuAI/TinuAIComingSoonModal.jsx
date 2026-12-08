import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const TinuAIComingSoonModal = ({ isOpen, onClose }) => {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: shouldReduceMotion ? 0.15 : 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="fixed z-40 bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 sm:bottom-6 sm:inset-x-auto sm:right-6 sm:w-[300px] rounded-2xl bg-[#030914]/95 border border-cyan-500/40 shadow-[0_0_40px_rgba(0,0,0,0.85),0_0_24px_rgba(0,240,255,0.2)] backdrop-blur-2xl px-4 py-3.5 font-sans"
        role="dialog"
        aria-label="It will be available soon"
        aria-modal="true"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-xs sm:text-sm text-white font-medium tracking-wide">
            It will be available soon
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-cyan-950/60 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
