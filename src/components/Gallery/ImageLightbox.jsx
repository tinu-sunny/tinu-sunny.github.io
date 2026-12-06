import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
} from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const ImageLightbox = ({
  images = [],
  initialIndex = 0,
  isOpen = false,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const shouldReduceMotion = useReducedMotion();

  const total = images.length;

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + total) % total);
    setZoom(1);
  }, [total]);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % total);
    setZoom(1);
  }, [total]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(2))));
      }
      if (e.key === '-') {
        setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, goPrev, goNext]);

  if (!isOpen || total === 0) return null;

  const activeImage = images[currentIndex] || images[0];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-[#020617]/95 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-6 select-none"
        role="dialog"
        aria-modal="true"
        aria-label="Fullscreen image viewer"
      >
        {/* Top Toolbar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-between gap-4 max-w-6xl w-full mx-auto pb-3 border-b border-cyan-500/20"
        >
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-lg bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 font-mono text-xs">
              {currentIndex + 1} / {total}
            </span>
            {activeImage.caption && (
              <p className="hidden sm:block text-xs sm:text-sm text-slate-300 truncate max-w-md">
                {activeImage.caption}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))))}
              disabled={zoom <= 1}
              aria-label="Zoom out"
              className="p-2 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-cyan-400/50 text-slate-300 hover:text-cyan-300 disabled:opacity-40 transition-all cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-cyan-300 min-w-[42px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(2))))}
              disabled={zoom >= 2.5}
              aria-label="Zoom in"
              className="p-2 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-cyan-400/50 text-slate-300 hover:text-cyan-300 disabled:opacity-40 transition-all cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            {zoom > 1 && (
              <button
                type="button"
                onClick={() => setZoom(1)}
                aria-label="Reset zoom"
                className="p-2 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-cyan-400/50 text-slate-300 hover:text-cyan-300 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <a
              href={activeImage.src}
              download={`tinu-gallery-${currentIndex + 1}.jpg`}
              aria-label="Download image"
              className="p-2 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-cyan-400/50 text-slate-300 hover:text-cyan-300 transition-all"
            >
              <Download className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close fullscreen viewer"
              className="p-2 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-rose-400/50 text-slate-300 hover:text-rose-300 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Image Stage */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative flex-1 flex items-center justify-center overflow-auto my-3"
        >
          {total > 1 && (
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-slate-900/85 hover:bg-cyan-950 border border-cyan-500/40 text-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.25)] transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <motion.img
            key={activeImage.src}
            src={activeImage.src}
            alt={activeImage.alt || `Post image ${currentIndex + 1}`}
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
            animate={{ opacity: 1, scale: zoom }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
            onDoubleClick={() => setZoom((z) => (z === 1 ? 1.75 : 1))}
            className="max-h-[70vh] max-w-[90vw] object-contain rounded-2xl border border-cyan-500/30 shadow-[0_0_40px_rgba(0,0,0,0.9)] cursor-zoom-in"
            style={{ transformOrigin: 'center center' }}
          />

          {total > 1 && (
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-slate-900/85 hover:bg-cyan-950 border border-cyan-500/40 text-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.25)] transition-all cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Caption & Thumbnail Strip */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="max-w-4xl w-full mx-auto pt-3 border-t border-cyan-500/20 space-y-3"
        >
          {activeImage.caption && (
            <p className="sm:hidden text-xs text-center text-slate-300">
              {activeImage.caption}
            </p>
          )}

          {total > 1 && (
            <div className="flex items-center justify-center gap-2.5 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={`${img.src}-${idx}`}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setZoom(1);
                  }}
                  aria-label={`View image ${idx + 1}`}
                  className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    idx === currentIndex
                      ? 'border-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.5)] scale-105'
                      : 'border-slate-800 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.src}
                    alt={img.alt || `Thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
