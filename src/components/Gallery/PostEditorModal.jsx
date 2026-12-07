import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  Save,
  Eye,
  Pencil,
  Calendar,
  MapPin,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { GALLERY_CATEGORIES } from '../../data/galleryPosts';
import { profile } from '../../data/profile';
import { slugifyTitle } from '../../utils/galleryStorage';
import { uploadGalleryImages } from '../../services/galleryApi';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const EMPTY_FORM = {
  title: '',
  category: 'Career',
  date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  location: 'Kochi, Kerala',
  contentText: '',
  highlightsText: '',
  tagsText: '',
  images: [{ src: '/assets/tinu_sunny_hero.jpg', alt: '', caption: '' }],
};

function buildInitialForm(initialPost) {
  if (!initialPost) return EMPTY_FORM;
  return {
    title: initialPost.title || '',
    category: initialPost.category || 'Career',
    date: initialPost.date || '',
    location: initialPost.location || '',
    contentText: Array.isArray(initialPost.content)
      ? initialPost.content.join('\n\n')
      : initialPost.content || '',
    highlightsText: Array.isArray(initialPost.highlights)
      ? initialPost.highlights.join('\n')
      : '',
    tagsText: Array.isArray(initialPost.tags)
      ? initialPost.tags.join(', ')
      : '',
    images:
      initialPost.images && initialPost.images.length > 0
        ? initialPost.images.map((img) => ({ ...img }))
        : [{ src: '/assets/tinu_sunny_hero.jpg', alt: '', caption: '' }],
  };
}

export const PostEditorModal = ({
  isOpen,
  initialPost = null,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState(() => buildInitialForm(initialPost));
  const [previewDraft, setPreviewDraft] = useState(null);
  const [previewImgIdx, setPreviewImgIdx] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const shouldReduceMotion = useReducedMotion();

  const isPreview = Boolean(previewDraft);

  if (!isOpen) return null;

  const handleImageChange = (idx, field, value) => {
    setForm((prev) => {
      const nextImages = prev.images.map((img, i) =>
        i === idx ? { ...img, [field]: value } : img
      );
      return { ...prev, images: nextImages };
    });
  };

  const handleUploadFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setError('');
    setIsUploading(true);
    try {
      const uploaded = await uploadGalleryImages(files);
      if (uploaded.length > 0) {
        setForm((prev) => ({
          ...prev,
          images: [
            ...prev.images.filter((i) => i.src.trim() !== ''),
            ...uploaded.map((item) =>
              typeof item === 'string'
                ? { src: item, alt: '', caption: '' }
                : { src: item.src || item.url || '', alt: item.alt || '', caption: item.caption || '' }
            ),
          ],
        }));
      }
    } catch (err) {
      setError(err?.message || 'Image upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddImageSlot = () => {
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, { src: '', alt: '', caption: '' }],
    }));
  };

  const handleRemoveImageSlot = (idx) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const buildPayload = () => {
    const title = form.title.trim();
    if (!title) {
      setError('Please enter a post title.');
      return null;
    }

    const validImages = form.images
      .map((img) => ({
        src: img.src.trim(),
        alt: img.alt.trim() || title,
        caption: img.caption.trim(),
      }))
      .filter((img) => img.src);

    if (validImages.length === 0) {
      setError('Please provide at least one image URL or upload an image.');
      return null;
    }

    const paragraphs = form.contentText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (paragraphs.length === 0) {
      setError('Please enter the post content.');
      return null;
    }

    const highlights = form.highlightsText
      .split('\n')
      .map((h) => h.trim())
      .filter(Boolean);

    const tags = form.tagsText
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const wordCount = paragraphs.join(' ').split(/\s+/).length;
    const readMinutes = Math.max(1, Math.ceil(wordCount / 160));

    return {
      id: initialPost?.id || `post-${Date.now()}`,
      slug: initialPost?.slug || `${slugifyTitle(title)}-${Date.now().toString(36).slice(-4)}`,
      title,
      category: form.category,
      date: form.date.trim() || 'Recent',
      location: form.location.trim() || 'Kerala, India',
      readTime: `${readMinutes} min read`,
      tags,
      content: paragraphs,
      highlights,
      images: validImages,
      defaultReactions: initialPost?.defaultReactions || {
        applaud: 0,
        celebrate: 0,
        rocket: 0,
        insight: 0,
      },
    };
  };

  const handleTogglePreview = () => {
    if (!isPreview) {
      const payload = buildPayload();
      if (!payload) return;
      setError('');
      setPreviewImgIdx(0);
      setPreviewDraft(payload);
    } else {
      setPreviewDraft(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = previewDraft || buildPayload();
    if (!payload) return;

    setError('');
    setIsSaving(true);
    try {
      await onSave?.(payload);
      onClose?.();
    } catch (err) {
      setError(err?.message || 'Failed to save post. Please verify your admin session.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label={initialPost ? 'Edit career post' : 'Create career post'}
      >
        <motion.div
          initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96, y: 16 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl max-h-[90dvh] overflow-y-auto rounded-3xl glass-card border-2 border-cyan-500/40 bg-gradient-to-b from-slate-900 via-slate-950 to-black p-4 sm:p-8 shadow-[0_0_50px_rgba(0,240,255,0.25)] my-auto"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-cyan-500/20">
            <div>
              <span className="text-[11px] font-mono text-cyan-400 uppercase tracking-widest block">
                Admin Post Composer
              </span>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">
                {isPreview
                  ? 'Post Preview'
                  : initialPost
                  ? 'Edit Post'
                  : 'New Career Update'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePreview}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-950/70 hover:bg-cyan-900/70 border border-cyan-500/40 text-cyan-300 text-xs font-mono uppercase tracking-wider cursor-pointer"
              >
                {isPreview ? (
                  <>
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Back to Editor</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close editor"
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-cyan-300 border border-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-mono">
              {error}
            </div>
          )}

          {isPreview && previewDraft ? (
            <div className="space-y-6">
              {/* Preview Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/tinu_sunny_hero.jpg"
                    alt={profile.name}
                    className="w-10 h-10 rounded-xl object-cover object-top border border-cyan-400/50"
                  />
                  <div>
                    <p className="font-heading text-xs font-bold text-white">
                      {profile.name}
                    </p>
                    <p className="text-[11px] font-mono text-cyan-400">
                      {profile.currentRole.title} • {profile.currentRole.company}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
                  <span className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 uppercase">
                    {previewDraft.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-cyan-400" />
                    {previewDraft.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-cyan-400" />
                    {previewDraft.location}
                  </span>
                </div>
              </div>

              <h3 className="font-heading text-xl sm:text-2xl font-bold text-white">
                {previewDraft.title}
              </h3>

              <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
                {previewDraft.content.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              {previewDraft.highlights.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-cyan-500/20 space-y-2">
                  <span className="text-xs font-mono text-cyan-400 uppercase block">
                    Key Highlights
                  </span>
                  <ul className="space-y-1.5">
                    {previewDraft.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {previewDraft.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {previewDraft.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-mono text-cyan-300 bg-cyan-950/40 border border-cyan-500/25 px-2.5 py-1 rounded-lg"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {previewDraft.images.length > 0 && (
                <div className="space-y-3">
                  <div className="rounded-2xl overflow-hidden border border-cyan-500/30 bg-slate-950">
                    <img
                      src={previewDraft.images[previewImgIdx]?.src}
                      alt={previewDraft.images[previewImgIdx]?.alt || previewDraft.title}
                      className="w-full max-h-80 object-cover"
                    />
                    {previewDraft.images[previewImgIdx]?.caption && (
                      <p className="px-4 py-2 text-xs text-slate-300 bg-[#030712]/80 border-t border-cyan-500/20">
                        {previewDraft.images[previewImgIdx].caption}
                      </p>
                    )}
                  </div>
                  {previewDraft.images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {previewDraft.images.map((img, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setPreviewImgIdx(idx)}
                          className={`w-16 h-12 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                            idx === previewImgIdx ? 'border-cyan-400' : 'border-slate-800 opacity-60'
                          }`}
                        >
                          <img src={img.src} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setPreviewDraft(null)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs font-mono uppercase tracking-wider cursor-pointer"
                >
                  Edit Draft
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 text-black font-heading text-xs font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.4)] cursor-pointer"
                >
                  {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{initialPost ? 'Save Changes' : 'Publish Update'}</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-cyan-300 uppercase tracking-wider mb-1.5">
                  Post Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Launched a new full-stack feature at Skyniche"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-cyan-400 text-base sm:text-sm text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono text-cyan-300 uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-cyan-400 text-base sm:text-sm text-white focus:outline-none"
                  >
                    {GALLERY_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-cyan-300 uppercase tracking-wider mb-1.5">
                    Date
                  </label>
                  <input
                    type="text"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    placeholder="March 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-cyan-400 text-base sm:text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-cyan-300 uppercase tracking-wider mb-1.5">
                    Location
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Kochi, Kerala"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-cyan-400 text-base sm:text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-cyan-300 uppercase tracking-wider mb-1.5">
                  Post Description * (Separate paragraphs with a blank line)
                </label>
                <textarea
                  rows={4}
                  value={form.contentText}
                  onChange={(e) => setForm({ ...form, contentText: e.target.value })}
                  placeholder="Share your update, technical learnings, and story..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-cyan-400 text-base sm:text-sm text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-cyan-300 uppercase tracking-wider mb-1.5">
                    Key Highlights (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={form.highlightsText}
                    onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                    placeholder="Built REST APIs with Express&#10;Optimized SQL queries"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-cyan-400 text-base sm:text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-cyan-300 uppercase tracking-wider mb-1.5">
                    Hashtags (comma-separated)
                  </label>
                  <textarea
                    rows={3}
                    value={form.tagsText}
                    onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                    placeholder="MERN, ReactJS, CareerUpdate"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-cyan-400 text-base sm:text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Images Manager */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-300 uppercase tracking-wider">
                    <ImageIcon className="w-3.5 h-3.5" />
                    Post Images ({form.images.length})
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 text-xs font-mono cursor-pointer">
                      {isUploading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{isUploading ? 'Uploading...' : 'Upload Images'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={isUploading}
                        onChange={handleUploadFiles}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleAddImageSlot}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400/50 text-slate-300 hover:text-cyan-300 text-xs font-mono cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add URL</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {form.images.map((img, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center gap-3"
                    >
                      {img.src && (
                        <img
                          src={img.src}
                          alt={img.alt || `Preview ${idx + 1}`}
                          className="w-14 h-14 rounded-lg object-cover border border-slate-700 shrink-0"
                        />
                      )}
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                        <input
                          type="text"
                          value={img.src}
                          onChange={(e) => handleImageChange(idx, 'src', e.target.value)}
                          placeholder="/assets/... or https://..."
                          className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-base sm:text-xs text-white focus:border-cyan-400 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={img.caption}
                          onChange={(e) => handleImageChange(idx, 'caption', e.target.value)}
                          placeholder="Image caption (optional)"
                          className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-base sm:text-xs text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                      {form.images.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveImageSlot(idx)}
                          aria-label="Remove image"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs font-mono uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 text-black font-heading text-xs font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.4)] cursor-pointer"
                >
                  {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{initialPost ? 'Save Changes' : 'Publish Update'}</span>
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
