import { ADMIN_CONFIG } from '../config/adminConfig';
import {
  loadGalleryPosts,
  saveGalleryPosts,
  resetGalleryPosts,
} from '../utils/galleryStorage';

/**
 * Gallery Service Layer (Frontend-Only Mode)
 *
 * Structured to mirror future REST API integration while operating
 * completely locally with LocalStorage + SessionStorage and zero HTTP calls.
 */

export class ApiError extends Error {
  constructor(message, status = 500, code = 'SERVICE_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function assertActiveAdminSession() {
  try {
    const raw = sessionStorage.getItem(ADMIN_CONFIG.sessionStorageKey);
    const session = raw ? JSON.parse(raw) : null;
    if (
      session &&
      session.role === 'admin' &&
      session.username === ADMIN_CONFIG.username
    ) {
      return session;
    }
  } catch {
    // Fall through to unauthorized error
  }
  throw new ApiError(
    'Administrator authentication is required to modify gallery posts.',
    401,
    'UNAUTHORIZED'
  );
}

// --- Public Read Operations ---

export async function fetchPublicPosts() {
  const posts = loadGalleryPosts();
  return { posts, source: 'local' };
}

export async function fetchPublicPostBySlug(slug) {
  const posts = loadGalleryPosts();
  return posts.find((p) => p.slug === slug || p.id === slug) || null;
}

// --- Admin-Protected Gallery Management Operations ---

export async function fetchAdminPosts() {
  assertActiveAdminSession();
  return loadGalleryPosts();
}

export async function createGalleryPost(postPayload) {
  assertActiveAdminSession();
  const existing = loadGalleryPosts();
  const next = [postPayload, ...existing];
  saveGalleryPosts(next);
  return postPayload;
}

export async function updateGalleryPost(postId, postPayload) {
  assertActiveAdminSession();
  const existing = loadGalleryPosts();
  const next = existing.map((p) => (p.id === postId ? postPayload : p));
  saveGalleryPosts(next);
  return postPayload;
}

export async function deleteGalleryPost(postId) {
  assertActiveAdminSession();
  const existing = loadGalleryPosts();
  const next = existing.filter((p) => p.id !== postId);
  saveGalleryPosts(next);
  return { deletedId: postId };
}

export async function restoreDefaultGalleryPosts() {
  assertActiveAdminSession();
  return resetGalleryPosts();
}

export async function uploadGalleryImages(files) {
  assertActiveAdminSession();
  const readers = files.map(
    (file) =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            resolve({ src: reader.result, alt: file.name, caption: '' });
          } else {
            resolve(null);
          }
        };
        reader.onerror = () => reject(new ApiError(`Failed to read ${file.name}`, 400, 'READ_ERROR'));
        reader.readAsDataURL(file);
      })
  );
  const results = await Promise.all(readers);
  return results.filter(Boolean);
}
