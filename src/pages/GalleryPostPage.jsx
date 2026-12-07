import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Images,
  Loader2,
} from 'lucide-react';
import { profile } from '../data/profile';
import { initialGalleryPosts } from '../data/galleryPosts';
import { fetchPublicPostBySlug, fetchPublicPosts } from '../services/galleryApi';
import { ImageLightbox } from '../components/Gallery/ImageLightbox';
import { SocialEngagementBar } from '../components/Gallery/SocialEngagementBar';
import { useReducedMotion } from '../hooks/useReducedMotion';

const AUTOPLAY_INTERVAL_MS = 3500;

const slideVariants = {
  enter: ({ direction, reduceMotion }) => ({
    opacity: 0,
    x: reduceMotion ? 0 : direction > 0 ? 36 : -36,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: ({ direction, reduceMotion }) => ({
    opacity: 0,
    x: reduceMotion ? 0 : direction > 0 ? -36 : 36,
  }),
};

export const GalleryPostPage = () => {
  const { slug } = useParams();
  const shouldReduceMotion = useReducedMotion();

  const [post, setPost] = useState(
    () => initialGalleryPosts.find((p) => p.slug === slug || p.id === slug) || null
  );
  const [allPosts, setAllPosts] = useState(initialGalleryPosts);
  const [isLoading, setIsLoading] = useState(true);
  const [slideState, setSlideState] = useState({ index: 0, direction: 1 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isHoveringSlider, setIsHoveringSlider] = useState(false);
  const [isTouchingSlider, setIsTouchingSlider] = useState(false);
  const touchStartRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicPostBySlug(slug), fetchPublicPosts()])
      .then(([loadedPost, listRes]) => {
        if (!active) return;
        setPost(loadedPost);
        if (Array.isArray(listRes?.posts)) {
          setAllPosts(listRes.posts);
        }
        setSlideState({ index: 0, direction: 1 });
        setIsHoveringSlider(false);
        setIsTouchingSlider(false);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const images = post?.images || [];
  const totalImages = images.length;
  const safeIndex = Math.min(slideState.index, Math.max(0, totalImages - 1));
  const activeImage = images[safeIndex];

  const goPrevImage = useCallback(() => {
    if (totalImages <= 1) return;
    setSlideState((prev) => ({
      index: (Math.min(prev.index, totalImages - 1) - 1 + totalImages) % totalImages,
      direction: -1,
    }));
  }, [totalImages]);

  const goNextImage = useCallback(() => {
    if (totalImages <= 1) return;
    setSlideState((prev) => ({
      index: (Math.min(prev.index, totalImages - 1) + 1) % totalImages,
      direction: 1,
    }));
  }, [totalImages]);

  const goToImage = useCallback(
    (targetIdx) => {
      if (targetIdx < 0 || targetIdx >= totalImages) return;
      setSlideState((prev) => ({
        index: targetIdx,
        direction: targetIdx >= prev.index ? 1 : -1,
      }));
    },
    [totalImages]
  );

  useEffect(() => {
    if (lightboxOpen || totalImages <= 1) return undefined;

    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrevImage();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNextImage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, totalImages, goPrevImage, goNextImage]);

  useEffect(() => {
    if (
      totalImages <= 1 ||
      shouldReduceMotion ||
      isHoveringSlider ||
      isTouchingSlider ||
      lightboxOpen
    ) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      goNextImage();
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [
    totalImages,
    shouldReduceMotion,
    isHoveringSlider,
    isTouchingSlider,
    lightboxOpen,
    slideState.index,
    slug,
    goNextImage,
  ]);

  const handleTouchStart = (e) => {
    setIsTouchingSlider(true);
    const touch = e.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    setIsTouchingSlider(false);
    if (totalImages <= 1) return;
    const touch = e.changedTouches?.[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        goNextImage();
      } else {
        goPrevImage();
      }
    }
  };

  const handleTouchCancel = () => {
    setIsTouchingSlider(false);
  };

  const relatedPosts = useMemo(
    () => allPosts.filter((p) => p.id !== post?.id).slice(0, 3),
    [allPosts, post]
  );

  if (isLoading && !post) {
    return (
      <main className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 min-h-dvh flex items-center justify-center">
        <div className="glass-panel rounded-2xl border border-cyan-500/30 px-6 py-5 flex items-center gap-3 text-cyan-300 font-mono text-xs uppercase tracking-wider">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading post...</span>
        </div>
      </main>
    );
  }

  if (!post) {
    return (
      <main className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 min-h-dvh flex items-center justify-center">
        <div className="glass-panel rounded-3xl p-8 sm:p-10 max-w-md w-full text-center border border-cyan-500/30 space-y-5">
          <h1 className="font-heading text-xl sm:text-2xl font-bold text-white">
            Post Not Found
          </h1>
          <p className="text-sm text-slate-400">
            This career update may have been removed or is unavailable.
          </p>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-heading text-xs font-bold uppercase tracking-wider"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Gallery</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative pt-28 pb-24 px-4 sm:px-6 lg:px-8 min-h-dvh overflow-x-clip">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Public Navigation Bar */}
        <div className="flex items-center justify-between">
          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/70 hover:bg-cyan-950/60 border border-slate-800 hover:border-cyan-400/50 text-slate-300 hover:text-cyan-300 text-xs font-mono uppercase tracking-wider transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Gallery</span>
          </Link>
        </div>

        {/* Main Post Article Card */}
        <motion.article
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="glass-panel rounded-3xl border border-cyan-500/25 p-5 sm:p-8 lg:p-10 space-y-7 shadow-[0_0_40px_rgba(0,0,0,0.45)]"
        >
          {/* 1. Event Title & Compact Metadata Header */}
          <header className="space-y-4 pb-6 border-b border-slate-800/80">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-mono text-slate-300">
                <span className="px-2.5 py-1 rounded-lg bg-cyan-950/70 border border-cyan-500/35 text-cyan-300 uppercase tracking-wider">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                  {post.date}
                </span>
                {post.location && (
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    {post.location}
                  </span>
                )}
                {post.readTime && (
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    {post.readTime}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/tinu_sunny_hero.jpg"
                  alt={profile.name}
                  className="w-8 h-8 rounded-xl object-cover object-top border border-cyan-400/50 shadow-[0_0_12px_rgba(0,240,255,0.2)]"
                />
                <div className="leading-tight">
                  <p className="font-heading text-xs font-bold text-white tracking-wide">
                    {profile.name}
                  </p>
                  <p className="text-[10px] font-mono text-cyan-400/90">
                    {profile.currentRole.company}
                  </p>
                </div>
              </div>
            </div>

            <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight">
              {post.title}
            </h1>
          </header>

          {/* 2. Cinematic Interactive Image Slider / Carousel */}
          {totalImages > 0 && activeImage && (
            <section
              aria-roledescription="carousel"
              aria-label={`${post.title} photo gallery`}
              onMouseEnter={() => setIsHoveringSlider(true)}
              onMouseLeave={() => setIsHoveringSlider(false)}
              className="space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-mono text-cyan-300 uppercase tracking-wider">
                  <Images className="w-4 h-4 text-cyan-400" />
                  <span>
                    Photo {safeIndex + 1} of {totalImages}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-950/70 hover:bg-cyan-900/70 border border-cyan-400/40 text-cyan-300 text-xs font-mono transition-all cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Fullscreen</span>
                </button>
              </div>

              {/* Slider Stage */}
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onTouchCancel={handleTouchCancel}
                className="relative rounded-2xl overflow-hidden border border-cyan-500/30 bg-gradient-to-br from-[#020617] via-[#091229] to-[#020617] shadow-[0_12px_40px_rgba(0,0,0,0.65)] group"
              >
                <div className="relative h-[300px] sm:h-[440px] lg:h-[520px] w-full overflow-hidden">
                  <AnimatePresence
                    initial={false}
                    mode="wait"
                    custom={{ direction: slideState.direction, reduceMotion: shouldReduceMotion }}
                  >
                    <motion.button
                      key={`${activeImage.src}-${safeIndex}`}
                      type="button"
                      custom={{ direction: slideState.direction, reduceMotion: shouldReduceMotion }}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.28,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onClick={() => setLightboxOpen(true)}
                      aria-label={`Open photo ${safeIndex + 1} in fullscreen`}
                      className="relative flex items-center justify-center w-full h-full focus:outline-none cursor-zoom-in"
                    >
                      <img
                        src={activeImage.src}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-25 pointer-events-none select-none"
                      />
                      <img
                        src={activeImage.src}
                        alt={activeImage.alt || post.title}
                        className="relative z-[1] w-full h-full object-contain object-center transition-transform duration-500 group-hover:scale-[1.015]"
                      />
                    </motion.button>
                  </AnimatePresence>

                  {/* Counter Pill Overlay */}
                  {totalImages > 1 && (
                    <div className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-lg bg-[#030712]/80 backdrop-blur-md border border-cyan-500/35 text-cyan-300 font-mono text-[11px] pointer-events-none">
                      {safeIndex + 1} / {totalImages}
                    </div>
                  )}

                  {/* Prev / Next Navigation Arrows */}
                  {totalImages > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={goPrevImage}
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2.5 sm:p-3 rounded-full bg-[#030712]/80 hover:bg-cyan-950/90 border border-cyan-500/40 hover:border-cyan-300 text-cyan-300 shadow-[0_0_20px_rgba(0,0,0,0.6)] backdrop-blur-md transition-all cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={goNextImage}
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2.5 sm:p-3 rounded-full bg-[#030712]/80 hover:bg-cyan-950/90 border border-cyan-500/40 hover:border-cyan-300 text-cyan-300 shadow-[0_0_20px_rgba(0,0,0,0.6)] backdrop-blur-md transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    </>
                  )}
                </div>

                {activeImage.caption && (
                  <div className="px-4 sm:px-5 py-3 bg-[#030712]/90 border-t border-cyan-500/20 text-xs sm:text-sm text-slate-300 text-center">
                    {activeImage.caption}
                  </div>
                )}
              </div>

              {/* Pagination Indicators */}
              {totalImages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-0.5">
                  {images.map((img, idx) => (
                    <button
                      key={`dot-${img.src}-${idx}`}
                      type="button"
                      onClick={() => goToImage(idx)}
                      aria-label={`Go to photo ${idx + 1}`}
                      aria-current={idx === safeIndex ? 'true' : undefined}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === safeIndex
                          ? 'w-7 bg-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.6)]'
                          : 'w-2 bg-slate-700 hover:bg-cyan-500/60'
                      }`}
                    />
                  ))}
                </div>
              )}

              {/* Thumbnail Strip */}
              {totalImages > 1 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                  {images.map((img, idx) => (
                    <button
                      key={`${img.src}-${idx}`}
                      type="button"
                      onClick={() => goToImage(idx)}
                      onDoubleClick={() => {
                        goToImage(idx);
                        setLightboxOpen(true);
                      }}
                      aria-label={`Select photo ${idx + 1}`}
                      className={`relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-950 border-2 transition-all cursor-pointer ${
                        idx === safeIndex
                          ? 'border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.35)]'
                          : 'border-slate-800 opacity-65 hover:opacity-100 hover:border-cyan-500/40'
                      }`}
                    >
                      <img
                        src={img.src}
                        alt={img.alt || `Gallery item ${idx + 1}`}
                        className="w-full h-full object-contain object-center"
                      />
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* 3. Event Description */}
          <section className="space-y-5 pt-2 border-t border-slate-800/80">
            <div className="space-y-4 text-sm sm:text-base text-slate-200 leading-relaxed">
              {(post.content || []).map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}
            </div>

            {post.highlights && post.highlights.length > 0 && (
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-cyan-500/20 space-y-2.5">
                <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider block">
                  Key Highlights
                </span>
                <ul className="space-y-2">
                  {post.highlights.map((item, hIdx) => (
                    <li
                      key={hIdx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300"
                    >
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* 4. Hashtags */}
          {post.tags && post.tags.length > 0 && (
            <footer className="flex flex-wrap gap-2 pt-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-mono text-cyan-300 bg-cyan-950/45 border border-cyan-500/25 px-3 py-1.5 rounded-lg"
                >
                  #{tag}
                </span>
              ))}
            </footer>
          )}
        </motion.article>

        {/* Social Engagement & Comments */}
        <SocialEngagementBar key={post.id} post={post} />

        {/* More Updates */}
        {relatedPosts.length > 0 && (
          <section className="space-y-4 pt-4">
            <h3 className="font-heading text-sm font-bold text-cyan-400 uppercase tracking-wider">
              More Career Updates
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/gallery/${rel.slug}`}
                  className="glass-card rounded-2xl overflow-hidden border border-cyan-500/20 group flex flex-col"
                >
                  {rel.images?.[0] && (
                    <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-[#030712] via-[#0b1328] to-[#030712]">
                      <img
                        src={rel.images[0].src}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-25 pointer-events-none select-none"
                      />
                      <img
                        src={rel.images[0].src}
                        alt={rel.images[0].alt || rel.title}
                        className="relative z-[1] w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="p-3.5 space-y-1">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase">
                      {rel.category}
                    </span>
                    <h4 className="font-heading text-xs font-bold text-white group-hover:text-cyan-300 line-clamp-2">
                      {rel.title}
                    </h4>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {lightboxOpen && (
        <ImageLightbox
          key={safeIndex}
          images={images}
          initialIndex={safeIndex}
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </main>
  );
};
