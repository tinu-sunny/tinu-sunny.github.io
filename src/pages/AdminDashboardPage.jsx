import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  ExternalLink,
  Search,
  Images,
  FileText,
  Layers,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { GALLERY_CATEGORIES } from '../data/galleryPosts';
import { useAuth } from '../context/useAuth';
import {
  fetchAdminPosts,
  createGalleryPost,
  updateGalleryPost,
  deleteGalleryPost,
  restoreDefaultGalleryPosts,
} from '../services/galleryApi';
import { PostEditorModal } from '../components/Gallery/PostEditorModal';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const AdminDashboardPage = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let active = true;
    fetchAdminPosts()
      .then((list) => {
        if (active) setPosts(list);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401 || err?.status === 403) {
          logout().then(() => navigate('/admin/login', { replace: true }));
          return;
        }
        setError(err?.message || 'Unable to load posts from backend API.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [logout, navigate]);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCat =
        selectedCategory === 'All' || post.category === selectedCategory;
      const matchesQuery =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query) ||
        (post.tags || []).some((t) => t.toLowerCase().includes(query));
      return matchesCat && matchesQuery;
    });
  }, [posts, selectedCategory, searchQuery]);

  const totalImages = useMemo(
    () => posts.reduce((sum, p) => sum + (p.images?.length || 0), 0),
    [posts]
  );

  const handleSavePost = async (payload) => {
    setError('');
    try {
      if (editingPost) {
        const updated = await updateGalleryPost(editingPost.id, payload);
        setPosts((prev) =>
          prev.map((p) => (p.id === editingPost.id ? updated : p))
        );
      } else {
        const created = await createGalleryPost(payload);
        setPosts((prev) => [created, ...prev]);
      }
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        await logout();
        navigate('/admin/login', { replace: true });
      }
      throw err;
    }
  };

  const handleConfirmDelete = async (postId) => {
    setError('');
    setDeletingId(postId);
    try {
      await deleteGalleryPost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      setConfirmDeleteId(null);
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        await logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(err?.message || 'Failed to delete post.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const handleRestoreDefaults = async () => {
    setError('');
    try {
      const defaults = await restoreDefaultGalleryPosts();
      setPosts(defaults);
      setSelectedCategory('All');
      setSearchQuery('');
    } catch (err) {
      setError(err?.message || 'Unable to restore default posts.');
    }
  };

  return (
    <main className="relative pt-28 pb-24 px-4 sm:px-6 lg:px-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Admin Header */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
          className="glass-panel rounded-3xl border border-cyan-500/30 p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        >
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 text-[11px] font-mono uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Authenticated Admin • {admin?.username || 'Admin'}</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-white">
              GALLERY COMMAND CENTER
            </h1>
            <p className="text-xs font-mono text-slate-400">
              Create, preview, edit, and manage career update posts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400/50 text-slate-200 hover:text-cyan-300 text-xs font-mono uppercase tracking-wider transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Gallery</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setEditingPost(null);
                setEditorOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-heading text-xs font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Post</span>
            </button>

            <button
              type="button"
              onClick={handleRestoreDefaults}
              title="Restore default career posts"
              aria-label="Restore default career posts"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400/50 text-slate-300 hover:text-cyan-300 text-xs font-mono uppercase tracking-wider transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 text-xs font-mono uppercase tracking-wider transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-slate-400 uppercase block">
                Published Posts
              </span>
              <span className="font-heading text-2xl font-bold text-white">
                {posts.length}
              </span>
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Images className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-slate-400 uppercase block">
                Total Media Assets
              </span>
              <span className="font-heading text-2xl font-bold text-white">
                {totalImages}
              </span>
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-slate-400 uppercase block">
                Categories
              </span>
              <span className="font-heading text-2xl font-bold text-white">
                {GALLERY_CATEGORIES.length - 1}
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="px-4 py-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-mono"
          >
            {error}
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter managed posts..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-900/70 border border-slate-800 focus:border-cyan-400 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Posts Management List */}
        {isLoading ? (
          <div className="glass-panel rounded-3xl p-12 border border-cyan-500/20 flex items-center justify-center gap-3 text-cyan-300 font-mono text-xs uppercase">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading managed posts...</span>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center border border-cyan-500/20 space-y-4">
            <p className="text-sm font-mono text-slate-400">
              No posts found in this view.
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingPost(null);
                setEditorOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-400 text-black font-heading text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Post</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPosts.map((post) => {
              const cover = post.images?.[0];
              const isConfirming = confirmDeleteId === post.id;

              return (
                <div
                  key={post.id}
                  className="glass-panel rounded-2xl border border-cyan-500/20 hover:border-cyan-400/40 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    {cover && (
                      <img
                        src={cover.src}
                        alt={cover.alt || post.title}
                        className="w-20 h-14 sm:w-24 sm:h-16 rounded-xl object-cover border border-slate-800 shrink-0"
                      />
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-cyan-950/70 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono uppercase">
                          {post.category}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {post.date}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                          <Images className="w-3 h-3 text-cyan-400" />
                          {post.images?.length || 0}
                        </span>
                      </div>
                      <h2 className="font-heading text-sm sm:text-base font-bold text-white truncate">
                        {post.title}
                      </h2>
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {post.tags.slice(0, 4).map((t) => (
                            <span
                              key={t}
                              className="text-[10px] font-mono text-cyan-400/80"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/gallery/${post.slug}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-400/50 text-slate-300 hover:text-cyan-300 text-xs font-mono transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingPost(post);
                        setEditorOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-950/60 border border-cyan-500/35 hover:border-cyan-400 text-cyan-300 text-xs font-mono transition-all cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deletingId === post.id}
                          onClick={() => handleConfirmDelete(post.id)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-mono font-bold cursor-pointer"
                        >
                          {deletingId === post.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                          <span>Confirm</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 text-xs font-mono cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(post.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-rose-400/60 text-slate-300 hover:text-rose-300 text-xs font-mono transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editorOpen && (
        <PostEditorModal
          key={editingPost?.id || 'new'}
          isOpen={editorOpen}
          initialPost={editingPost}
          onClose={() => {
            setEditorOpen(false);
            setEditingPost(null);
          }}
          onSave={handleSavePost}
        />
      )}
    </main>
  );
};
