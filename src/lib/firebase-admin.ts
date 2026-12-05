import fs from 'fs';
import path from 'path';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';

function resolveFirebaseProjectId(): string {
  const envProjectId =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.VITE_FIREBASE_PROJECT_ID?.trim() ||
    process.env.GCLOUD_PROJECT?.trim();
  if (envProjectId) return envProjectId;

  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const raw = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      if (typeof raw?.projectId === 'string' && raw.projectId.trim()) {
        return raw.projectId.trim();
      }
    }
  } catch (err: any) {
    console.warn('[firebase-admin] Could not read firebase-applet-config.json:', err?.message || 'unknown error');
  }

  // Public Firebase project identifier fallback for serverless bundles
  return 'psychic-limiter-m53sn';
}

let cachedAuth: Auth | null = null;

function ensureAdminAuth(): Auth {
  if (!getApps().length) {
    initializeApp({
      projectId: resolveFirebaseProjectId(),
    });
  }
  if (!cachedAuth) {
    cachedAuth = getAuth();
  }
  return cachedAuth;
}

export const adminAuth = ensureAdminAuth();
