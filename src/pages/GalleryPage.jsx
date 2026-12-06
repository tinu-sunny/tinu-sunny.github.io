import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Camera,
  Search,
  Images,
  Bookmark,
  ArrowUpRight,
  Heart,
  MessageSquare,
  Loader2,
} from 'lucide-react';
import { GALLERY_CATEGORIES, initialGalleryPosts } from '../data/galleryPosts';
import { fetchPublicPosts } from '../services/galleryApi';
import { getPostEngagement } from '../utils/galleryStorage';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const GalleryPage = () => {
  const [posts, setPosts] = useState(initialGalleryPosts);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let active = true;
    fetchPublicPosts()
      .then((res) => {
        if (active && Array.isArray(res.posts)) {
          setPosts(res.posts);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === 'All' || post.category === selectedCategory;
      const engagement = getPostEngagement(post);
      const matchesSaved = !savedOnly || engagement.bookmarked;
      const matchesQuery =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query) ||
        (post.tags || []).some((t) => t.toLowerCase().includes(query)) ||
        (post.content || []).some((p) => p.toLowerCase().includes(query));
      return matchesCategory && matchesSaved && matchesQuery;
    });
  }, [posts, selectedCategory, savedOnly, searchQuery]);

  return (
    <main className="relative pt-28 pb-24 px-4 sm:px-6 lg:px-8 min-h-screen overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-mono uppercase tracking-widest mb-3">
            <Camera className="w-3.5 h-3.5 text-cyan-400" />
            <span>Career Feed &amp; Highlights</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-2">
            CAREER GALLERY
          </h1>
          <p className="font-mono text-cyan-400 text-xs sm:text-sm tracking-wider uppercase max-w-2xl">
            Milestones • Project Launches • Engineering Updates
          </p>
        </motion.div>

        {/* Public Read-Only Filters & Search */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.45, delay: 0.08 }}
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10"
        >
          <div className="flex flex-wrap items-center gap-2">
            {GALLERY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-cyan-400 text-black font-bold shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                    : 'bg-slate-900/60 text-slate-300 hover:text-cyan-300 border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setSavedOnly((prev) => !prev)}
              aria-pressed={savedOnly}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                savedOnly
                  ? 'bg-cyan-500/20 border border-cyan-400 text-cyan-300'
                  : 'bg-slate-900/60 text-slate-300 hover:text-cyan-300 border border-slate-800'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Saved</span>
            </button>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search updates or #tags..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-900/70 border border-slate-800 focus:border-cyan-400 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
            />
          </div>
        </motion.div>

        {/* Overview Grid */}
        {isLoading && posts.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center border border-cyan-500/20 flex items-center justify-center gap-3 text-cyan-300 font-mono text-xs uppercase tracking-wider">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading career updates...</span>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center border border-cyan-500/20 space-y-4">
            <p className="text-sm font-mono text-slate-400">
              No career updates match the current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSavedOnly(false);
                setSearchQuery('');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 text-xs font-mono uppercase tracking-wider hover:bg-cyan-900/60 cursor-pointer"
            >
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post, idx) => {
              const cover = post.images?.[0];
              const imageCount = post.images?.length || 0;
              const engagement = getPostEngagement(post);
              const reactionTotal = Object.values(engagement.reactions).reduce(
                (a, b) => a + b,
                0
              );

              return (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.45,
                    delay: shouldReduceMotion ? 0 : Math.min(idx * 0.06, 0.3),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <Link
                    to={`/gallery/${post.slug}`}
                    className="group glass-card rounded-2xl overflow-hidden border border-cyan-500/20 flex flex-col h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    {/* Cover Image */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#030712] via-[#0b1328] to-[#030712]">
                      {cover && (
                        <>
                          <img
                            src={cover.src}
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-25 pointer-events-none select-none"
                          />
                          <img
                            src={cover.src}
                            alt={cover.alt || post.title}
                            loading="lazy"
                            decoding="async"
                            className="relative z-[1] w-full h-full object-contain object-center transition-transform duration-500 group-hover:scale-105"
                          />
                        </>
                      )}
                      <div className="absolute inset-0 z-[2] pointer-events-none bg-gradient-to-t from-[#030712]/70 via-transparent to-transparent" />

                      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-[#030712]/80 backdrop-blur-md border border-cyan-500/40 text-cyan-300 text-[10px] font-mono uppercase tracking-wider">
                          {post.category}
                        </span>

                        {imageCount > 1 && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#030712]/80 backdrop-blur-md border border-slate-700 text-slate-200 text-[10px] font-mono">
                            <Images className="w-3 h-3 text-cyan-400" />
                            {imageCount}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Title & Meta */}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <h2 className="font-heading text-sm sm:text-base font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug line-clamp-3">
                        {post.title}
                      </h2>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
                        <span>{post.date}</span>
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1">
                            <Heart className="w-3 h-3 text-cyan-400" />
                            {reactionTotal}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageSquare className="w-3 h-3 text-cyan-400" />
                            {engagement.comments.length}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};
