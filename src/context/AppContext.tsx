import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { fetchCachedJson, invalidateClientCache, readStoredBootstrap } from '../lib/apiCache';
import { BookmarkItem, BootstrapPayload, UserProfile } from '../types/encyclopedia';

const SUPPORTED_LANG_CODES = ['bn', 'en', 'ar', 'hi', 'ur', 'zh', 'fr', 'es', 'ja'];
const RTL_LANGS = new Set(['ar', 'ur']);

interface ParsedRoute {
  lang: string;
  routePath: string;
  isAdmin: boolean;
}

function parsePathname(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/admin' || clean.startsWith('/admin/')) {
    return { lang: 'bn', routePath: clean, isAdmin: true };
  }
  const segments = clean.split('/').filter(Boolean);
  if (segments.length > 0 && SUPPORTED_LANG_CODES.includes(segments[0])) {
    const lang = segments[0];
    const rest = '/' + segments.slice(1).join('/');
    return { lang, routePath: rest === '/' ? '/' : rest, isAdmin: false };
  }
  return { lang: 'bn', routePath: clean, isAdmin: false };
}

interface AppContextValue {
  lang: string;
  isRtl: boolean;
  routePath: string;
  isAdminRoute: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  setLanguage: (code: string) => void;
  navigate: (path: string, overrideLang?: string) => void;
  bootstrap: BootstrapPayload | null;
  bootstrapLoading: boolean;
  bootstrapError: string | null;
  refreshBootstrap: (force?: boolean) => Promise<void>;
  firebaseUser: FirebaseUser | null;
  dbUser: UserProfile | null;
  authLoading: boolean;
  bookmarks: BookmarkItem[];
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  toggleBookmark: (item: {
    entityType: 'division' | 'district' | 'local_unit' | 'place' | 'article' | 'personality';
    entityId: number;
    entitySlug: string;
    entityTitleBn: string;
    entityTitleEn?: string;
  }) => Promise<boolean>;
  isBookmarked: (entityType: string, entityId: number) => boolean;
  setPageSeo: (title: string, description?: string, jsonLd?: Record<string, any> | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialParsed = parsePathname(window.location.pathname);
  const [lang, setLangState] = useState<string>(initialParsed.lang);
  const [routePath, setRoutePath] = useState<string>(initialParsed.routePath);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(initialParsed.isAdmin);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('bhhe_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [bootstrap, setBootstrap] = useState<BootstrapPayload | null>(() => readStoredBootstrap<BootstrapPayload>());
  const [bootstrapLoading, setBootstrapLoading] = useState<boolean>(() => !readStoredBootstrap<BootstrapPayload>());
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);

  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [dbUser, setDbUser] = useState<UserProfile | null>(null);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const isRtl = RTL_LANGS.has(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [lang, isRtl]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('bhhe_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parsePathname(window.location.pathname);
      setLangState(parsed.lang);
      setRoutePath(parsed.routePath);
      setIsAdminRoute(parsed.isAdmin);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (path: string, overrideLang?: string) => {
      if (path === '/admin' || path.startsWith('/admin/')) {
        window.history.pushState({}, '', path);
        setIsAdminRoute(true);
        setRoutePath(path);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      const targetLang = overrideLang || lang || 'bn';
      const normalized = path.startsWith('/') ? path : `/${path}`;
      const fullUrl = normalized === '/' ? `/${targetLang}` : `/${targetLang}${normalized}`;
      window.history.pushState({}, '', fullUrl);
      setIsAdminRoute(false);
      setLangState(targetLang);
      setRoutePath(normalized);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [lang]
  );

  const setLanguage = useCallback(
    (code: string) => {
      if (!SUPPORTED_LANG_CODES.includes(code)) return;
      setLangState(code);
      if (!isAdminRoute) {
        const fullUrl = routePath === '/' ? `/${code}` : `/${code}${routePath}`;
        window.history.replaceState({}, '', fullUrl);
      }
    },
    [isAdminRoute, routePath]
  );

  const refreshBootstrap = useCallback(async (force = false) => {
    if (force) {
      invalidateClientCache('/api/bootstrap');
      setBootstrapLoading(true);
    }
    setBootstrapError(null);
    try {
      const data = await fetchCachedJson<BootstrapPayload>('/api/bootstrap', 180_000);
      setBootstrap(data);
    } catch (err: any) {
      setBootstrapError(err.message || 'এনসাইক্লোপিডিয়া ডেটা লোড করতে ব্যর্থ হয়েছে।');
    } finally {
      setBootstrapLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        setDbUser(null);
        setBookmarks([]);
        setAuthLoading(false);
        return;
      }
      try {
        const token = await fbUser.getIdToken();
        const res = await fetch('/api/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setDbUser(data.user);
          setBookmarks(data.bookmarks || []);
        }
      } catch (e) {
        console.error('Auth sync error:', e);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const loginWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleAuthProvider);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setDbUser(null);
    setBookmarks([]);
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const isBookmarked = useCallback(
    (entityType: string, entityId: number) => {
      return bookmarks.some((b) => b.entityType === entityType && b.entityId === entityId);
    },
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    async (item: {
      entityType: 'division' | 'district' | 'local_unit' | 'place' | 'article' | 'personality';
      entityId: number;
      entitySlug: string;
      entityTitleBn: string;
      entityTitleEn?: string;
    }) => {
      const token = await getIdToken();
      if (!token) {
        await loginWithGoogle();
        return false;
      }
      const existing = bookmarks.find(
        (b) => b.entityType === item.entityType && b.entityId === item.entityId
      );
      if (existing) {
        const res = await fetch(`/api/bookmarks/${existing.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
          return false;
        }
      } else {
        const res = await fetch('/api/bookmarks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(item),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.bookmark) setBookmarks((prev) => [data.bookmark, ...prev]);
          return true;
        }
      }
      return false;
    },
    [bookmarks, getIdToken, loginWithGoogle]
  );

  const setPageSeo = useCallback(
    (title: string, description?: string, jsonLd?: Record<string, any> | null) => {
      document.title = title.includes('BongoAtlas')
        ? title
        : `${title} | BongoAtlas — Discover Bangladesh. Explore Every Story.`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && description) metaDesc.setAttribute('content', description);
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', title);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc && description) ogDesc.setAttribute('content', description);

      // Update canonical URL
      let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = window.location.origin + window.location.pathname;

      // Inject hreflang alternate tags for bn & en
      document.querySelectorAll('link[data-bhhe-hreflang]').forEach((el) => el.remove());
      if (!isAdminRoute) {
        for (const code of ['bn', 'en']) {
          const link = document.createElement('link');
          link.rel = 'alternate';
          link.hreflang = code;
          link.href = `${window.location.origin}/${code}${routePath === '/' ? '' : routePath}`;
          link.setAttribute('data-bhhe-hreflang', 'true');
          document.head.appendChild(link);
        }
      }

      // Inject structured Schema.org JSON-LD safely
      const existingScript = document.getElementById('bhhe-jsonld');
      if (existingScript) existingScript.remove();
      if (jsonLd) {
        const script = document.createElement('script');
        script.id = 'bhhe-jsonld';
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(jsonLd);
        document.head.appendChild(script);
      }
    },
    [isAdminRoute, routePath]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      isRtl,
      routePath,
      isAdminRoute,
      darkMode,
      toggleDarkMode: () => setDarkMode((d) => !d),
      setLanguage,
      navigate,
      bootstrap,
      bootstrapLoading,
      bootstrapError,
      refreshBootstrap,
      firebaseUser,
      dbUser,
      authLoading,
      bookmarks,
      loginWithGoogle,
      logout,
      getIdToken,
      toggleBookmark,
      isBookmarked,
      setPageSeo,
    }),
    [
      lang,
      isRtl,
      routePath,
      isAdminRoute,
      darkMode,
      setLanguage,
      navigate,
      bootstrap,
      bootstrapLoading,
      bootstrapError,
      refreshBootstrap,
      firebaseUser,
      dbUser,
      authLoading,
      bookmarks,
      loginWithGoogle,
      logout,
      getIdToken,
      toggleBookmark,
      isBookmarked,
      setPageSeo,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
