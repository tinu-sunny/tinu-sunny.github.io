import { useState } from 'react';
import {
  ThumbsUp,
  Sparkles,
  Rocket,
  Lightbulb,
  MessageSquare,
  Bookmark,
  Share2,
  Check,
  Send,
  Trash2,
} from 'lucide-react';
import {
  getPostEngagement,
  togglePostReaction,
  togglePostBookmark,
  addPostComment,
  deletePostComment,
} from '../../utils/galleryStorage';

const REACTION_OPTIONS = [
  { key: 'applaud', label: 'Applaud', icon: ThumbsUp, activeClass: 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.25)]' },
  { key: 'celebrate', label: 'Celebrate', icon: Sparkles, activeClass: 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]' },
  { key: 'rocket', label: 'Rocket', icon: Rocket, activeClass: 'bg-sky-500/20 border-sky-400 text-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.25)]' },
  { key: 'insight', label: 'Insightful', icon: Lightbulb, activeClass: 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.25)]' },
];

export const SocialEngagementBar = ({ post }) => {
  const [engagement, setEngagement] = useState(() => getPostEngagement(post));
  const [copied, setCopied] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');

  const refresh = () => setEngagement(getPostEngagement(post));

  const handleReaction = (key) => {
    togglePostReaction(post.id, key);
    refresh();
  };

  const handleBookmark = () => {
    togglePostBookmark(post.id);
    refresh();
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.content?.[0] || post.title,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addPostComment(post.id, authorName, commentText);
    setCommentText('');
    refresh();
  };

  const handleDeleteComment = (commentId) => {
    deletePostComment(post.id, commentId);
    refresh();
  };

  const totalReactions = Object.values(engagement.reactions).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      {/* Reactions + Actions Bar */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-cyan-500/20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <span>
            <strong className="text-cyan-300">{totalReactions}</strong> reactions
          </span>
          <span>
            <strong className="text-cyan-300">{engagement.comments.length}</strong>{' '}
            {engagement.comments.length === 1 ? 'comment' : 'comments'}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            {REACTION_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isActive = engagement.userReaction === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleReaction(opt.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono transition-all cursor-pointer ${
                    isActive
                      ? opt.activeClass
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{opt.label}</span>
                  <span className="text-[11px] opacity-80">
                    {engagement.reactions[opt.key]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBookmark}
              aria-pressed={engagement.bookmarked}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono transition-all cursor-pointer ${
                engagement.bookmarked
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{engagement.bookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900/70 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 text-xs font-mono transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div id="post-comments" className="glass-panel rounded-2xl p-5 sm:p-6 border border-cyan-500/20 space-y-5">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-cyan-400" />
          <h3 className="font-heading text-sm sm:text-base font-bold text-white uppercase tracking-wider">
            Discussion & Feedback
          </h3>
        </div>

        <form onSubmit={handleCommentSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your name (optional)"
              className="px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-cyan-400 text-base sm:text-sm text-white placeholder-slate-500 focus:outline-none"
            />
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Share a thought, question, or feedback..."
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-cyan-400 text-base sm:text-sm text-white placeholder-slate-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-40 text-black font-heading text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.3)]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post Comment</span>
            </button>
          </div>
        </form>

        {engagement.comments.length === 0 ? (
          <p className="text-xs font-mono text-slate-500 pt-2">
            No comments yet — start the conversation above.
          </p>
        ) : (
          <div className="space-y-3 pt-2">
            {engagement.comments.map((cmt) => (
              <div
                key={cmt.id}
                className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/90 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-cyan-300">
                      {cmt.author}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {cmt.createdAt}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {cmt.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteComment(cmt.id)}
                  aria-label="Delete comment"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
