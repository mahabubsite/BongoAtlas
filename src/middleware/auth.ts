import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq, count } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export type UserRole =
  | 'super_admin'
  | 'admin'
  | 'editor'
  | 'researcher'
  | 'translator'
  | 'contributor'
  | 'moderator'
  | 'viewer';

export const ADMIN_PANEL_ROLES: UserRole[] = [
  'super_admin',
  'admin',
  'editor',
  'researcher',
  'translator',
  'moderator',
];

export interface DbUser {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  photoUrl: string | null;
  role: string;
  bio: string | null;
}

export interface AuthRequest extends Request {
  firebaseUser?: DecodedIdToken;
  dbUser?: DbUser;
}

const INITIAL_OWNER_EMAIL = 'mdmahbubsite@gmail.com';

export async function getOrCreateDbUser(decoded: DecodedIdToken): Promise<DbUser> {
  const email = (decoded.email || '').toLowerCase();
  const displayName = decoded.name || email.split('@')[0] || 'User';
  const photoUrl = decoded.picture || null;

  try {
    const existing = await db.select().from(users).where(eq(users.uid, decoded.uid)).limit(1);
    if (existing.length > 0) {
      const current = existing[0];
      const shouldPromoteOwner =
        email === INITIAL_OWNER_EMAIL && current.role !== 'super_admin';
      const updated = await db
        .update(users)
        .set({
          email,
          displayName,
          photoUrl,
          role: shouldPromoteOwner ? 'super_admin' : current.role,
          updatedAt: new Date(),
        })
        .where(eq(users.uid, decoded.uid))
        .returning();
      return updated[0];
    }

    const totalUsersResult = await db.select({ value: count() }).from(users);
    const totalUsers = Number(totalUsersResult[0]?.value || 0);
    const initialRole: UserRole =
      email === INITIAL_OWNER_EMAIL || totalUsers === 0 ? 'super_admin' : 'contributor';

    const inserted = await db
      .insert(users)
      .values({
        uid: decoded.uid,
        email,
        displayName,
        photoUrl,
        role: initialRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName,
          photoUrl,
          updatedAt: new Date(),
        },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Failed to sync user record:', error);
    throw new Error('Unable to synchronize user account.', { cause: error });
  }
}

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'অনুগ্রহ করে প্রথমে লগইন করুন (Authentication required).' });
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Invalid authentication token.' });
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.firebaseUser = decoded;
    req.dbUser = await getOrCreateDbUser(decoded);
    next();
  } catch (error) {
    console.error('Token verification failed:', error);
    return res.status(401).json({ error: 'অবৈধ বা মেয়াদোত্তীর্ণ সেশন (Invalid or expired session).' });
  }
};

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        req.firebaseUser = decoded;
        req.dbUser = await getOrCreateDbUser(decoded);
      } catch {
        // Proceed unauthenticated for public endpoints
      }
    }
  }
  next();
};

export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.dbUser) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.dbUser.role as UserRole)) {
      return res.status(403).json({
        error: 'এই কার্যক্রমের জন্য পর্যাপ্ত অনুমোদন নেই (Insufficient role permissions).',
      });
    }
    next();
  };
};
