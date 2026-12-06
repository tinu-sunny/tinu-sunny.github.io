import { initialGalleryPosts } from '../data/galleryPosts';

const POSTS_STORAGE_KEY = 'tinu_portfolio_gallery_posts_v1';
const ENGAGEMENT_STORAGE_KEY = 'tinu_portfolio_gallery_engagement_v1';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

export function slugifyTitle(title) {
  const base = (title || 'career-update')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60);
  return base || `post-${Date.now()}`;
}

export function loadGalleryPosts() {
  const stored = readJson(POSTS_STORAGE_KEY, null);
  if (Array.isArray(stored)) {
    return stored;
  }
  return initialGalleryPosts;
}

export function saveGalleryPosts(posts) {
  writeJson(POSTS_STORAGE_KEY, posts);
}

export function resetGalleryPosts() {
  try {
    localStorage.removeItem(POSTS_STORAGE_KEY);
  } catch {
    // Ignore
  }
  return initialGalleryPosts;
}

export function loadAllEngagement() {
  const stored = readJson(ENGAGEMENT_STORAGE_KEY, null);
  return stored && typeof stored === 'object' ? stored : {};
}

export function getPostEngagement(post) {
  const all = loadAllEngagement();
  const entry = all[post.id] || {};
  const defaults = post.defaultReactions || {
    applaud: 0,
    celebrate: 0,
    rocket: 0,
    insight: 0,
  };

  return {
    reactions: {
      applaud: defaults.applaud + (entry.userReaction === 'applaud' ? 1 : 0),
      celebrate: defaults.celebrate + (entry.userReaction === 'celebrate' ? 1 : 0),
      rocket: defaults.rocket + (entry.userReaction === 'rocket' ? 1 : 0),
      insight: defaults.insight + (entry.userReaction === 'insight' ? 1 : 0),
    },
    userReaction: entry.userReaction || null,
    bookmarked: Boolean(entry.bookmarked),
    comments: Array.isArray(entry.comments) ? entry.comments : [],
  };
}

export function togglePostReaction(postId, reactionKey) {
  const all = loadAllEngagement();
  const current = all[postId] || {};
  const nextReaction = current.userReaction === reactionKey ? null : reactionKey;
  all[postId] = { ...current, userReaction: nextReaction };
  writeJson(ENGAGEMENT_STORAGE_KEY, all);
  return all[postId];
}

export function togglePostBookmark(postId) {
  const all = loadAllEngagement();
  const current = all[postId] || {};
  all[postId] = { ...current, bookmarked: !current.bookmarked };
  writeJson(ENGAGEMENT_STORAGE_KEY, all);
  return all[postId];
}

export function addPostComment(postId, author, text) {
  const all = loadAllEngagement();
  const current = all[postId] || {};
  const existing = Array.isArray(current.comments) ? current.comments : [];
  const newComment = {
    id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    author: author.trim() || 'Portfolio Visitor',
    text: text.trim(),
    createdAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  };
  all[postId] = { ...current, comments: [newComment, ...existing] };
  writeJson(ENGAGEMENT_STORAGE_KEY, all);
  return newComment;
}

export function deletePostComment(postId, commentId) {
  const all = loadAllEngagement();
  const current = all[postId] || {};
  const existing = Array.isArray(current.comments) ? current.comments : [];
  all[postId] = {
    ...current,
    comments: existing.filter((c) => c.id !== commentId),
  };
  writeJson(ENGAGEMENT_STORAGE_KEY, all);
}
