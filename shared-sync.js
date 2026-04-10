/**
 * shared-sync.js — mungxbt.site
 * Cross-domain sync: session, dark mode, quran progress, btc progress
 * Include di KEDUA halaman: mungxbt.site dan quran.mungxbt.site
 */

(function () {
  const SUPABASE_URL = 'https://ceuklfkhzdhsotfikhyo.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_bp1H9QF0a5S-UtBVm7-AZg_-j2NhQGz';
  const SESSION_KEY  = 'mungxbt_session'; // ganti dari mungxbt_wallet

  // ── Helper fetch ke Supabase REST ─────────────────────────────────────────
  async function sbFetch(path, options = {}) {
    const session = getSession();
    const headers = {
      'apikey': SUPABASE_KEY,
      'Content-Type': 'application/json',
      ...(session?.accessToken ? { 'Authorization': `Bearer ${session.accessToken}` } : {}),
      ...options.headers,
    };
    const res = await fetch(`${SUPABASE_URL}${path}`, { ...options, headers });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Supabase error ${res.status}: ${err}`);
    }
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  // ── Session ───────────────────────────────────────────────────────────────
  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; } catch { return null; }
  }

  function saveSession(data) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function isLoggedIn() {
    return !!getSession()?.accessToken;
  }

  // ── Dark Mode ─────────────────────────────────────────────────────────────
  // Simpan ke Supabase kalau login, fallback ke localStorage kalau belum login

  async function setDarkMode(isDark) {
    // Simpan lokal dulu (biar instant)
    localStorage.setItem('mungxbt_dark', isDark ? '1' : '0');

    // Kalau login, sync ke Supabase
    if (isLoggedIn()) {
      const userId = getSession().userId;
      try {
        await sbFetch('/rest/v1/user_settings', {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates' },
          body: JSON.stringify({
            user_id: userId,
            dark_mode: isDark,
            updated_at: new Date().toISOString(),
          }),
        });
      } catch (e) {
        console.warn('[sync] Gagal simpan dark mode:', e);
      }
    }

    // Apply ke DOM
    applyDarkMode(isDark);
    window.dispatchEvent(new CustomEvent('darkModeChanged', { detail: { isDark } }));
  }

  function applyDarkMode(isDark) {
    // Support dua konvensi: class="dark" (quran) dan class="light" (main)
    document.documentElement.classList.toggle('dark', isDark);
    document.body.classList.toggle('dark', isDark);
    document.body.classList.toggle('light', !isDark);
  }

  async function loadDarkMode() {
    // Prioritas: Supabase (kalau login) > localStorage > default (dark)
    if (isLoggedIn()) {
      try {
        const userId = getSession().userId;
        const data = await sbFetch(`/rest/v1/user_settings?user_id=eq.${userId}&select=dark_mode`);
        if (data && data.length > 0) {
          const isDark = data[0].dark_mode;
          localStorage.setItem('mungxbt_dark', isDark ? '1' : '0');
          applyDarkMode(isDark);
          return;
        }
      } catch (e) {
        console.warn('[sync] Gagal load dark mode dari Supabase:', e);
      }
    }
    // Fallback ke localStorage
    const stored = localStorage.getItem('mungxbt_dark');
    const isDark = stored === null ? true : stored === '1'; // default: dark
    applyDarkMode(isDark);
  }

  function getDarkMode() {
    const stored = localStorage.getItem('mungxbt_dark');
    return stored === null ? true : stored === '1';
  }

  // ── Quran Progress ────────────────────────────────────────────────────────

  async function saveQuranProgress(data) {
    // data: { last_surah, last_ayat, bookmarks }
    localStorage.setItem('mungxbt_quran', JSON.stringify(data));

    if (isLoggedIn()) {
      const userId = getSession().userId;
      try {
        await sbFetch('/rest/v1/quran_progress', {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates' },
          body: JSON.stringify({
            user_id: userId,
            ...data,
            updated_at: new Date().toISOString(),
          }),
        });
      } catch (e) {
        console.warn('[sync] Gagal simpan quran progress:', e);
      }
    }
  }

  async function loadQuranProgress() {
    if (isLoggedIn()) {
      try {
        const userId = getSession().userId;
        const data = await sbFetch(`/rest/v1/quran_progress?user_id=eq.${userId}&select=last_surah,last_ayat,bookmarks`);
        if (data && data.length > 0) {
          localStorage.setItem('mungxbt_quran', JSON.stringify(data[0]));
          return data[0];
        }
      } catch (e) {
        console.warn('[sync] Gagal load quran progress:', e);
      }
    }
    // Fallback localStorage
    try { return JSON.parse(localStorage.getItem('mungxbt_quran')) || null; } catch { return null; }
  }

  // ── BTC Progress ──────────────────────────────────────────────────────────

  async function saveBtcProgress(data) {
    // data: { completed_lessons, quiz_scores }
    localStorage.setItem('mungxbt_btc', JSON.stringify(data));

    if (isLoggedIn()) {
      const userId = getSession().userId;
      try {
        await sbFetch('/rest/v1/btc_progress', {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates' },
          body: JSON.stringify({
            user_id: userId,
            ...data,
            updated_at: new Date().toISOString(),
          }),
        });
      } catch (e) {
        console.warn('[sync] Gagal simpan btc progress:', e);
      }
    }
  }

  async function loadBtcProgress() {
    if (isLoggedIn()) {
      try {
        const userId = getSession().userId;
        const data = await sbFetch(`/rest/v1/btc_progress?user_id=eq.${userId}&select=completed_lessons,quiz_scores`);
        if (data && data.length > 0) {
          localStorage.setItem('mungxbt_btc', JSON.stringify(data[0]));
          return data[0];
        }
      } catch (e) {
        console.warn('[sync] Gagal load btc progress:', e);
      }
    }
    try { return JSON.parse(localStorage.getItem('mungxbt_btc')) || null; } catch { return null; }
  }

  // ── Google OAuth ──────────────────────────────────────────────────────────

  function signInGoogle(redirectAfter) {
    // Simpan URL tujuan setelah login (bisa dari domain mana aja)
    localStorage.setItem('mungxbt_auth_redirect', redirectAfter || window.location.href);

    // Callback selalu ke main domain (biar consistent)
    const callbackUrl = 'https://mungxbt.site/auth-callback.html';
    window.location.href = `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(callbackUrl)}`;
  }

  async function signOut() {
    const session = getSession();
    if (session?.accessToken) {
      try {
        await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
          method: 'POST',
          headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.accessToken}` },
        });
      } catch (e) { /* ignore */ }
    }
    clearSession();
    window.dispatchEvent(new CustomEvent('userSignedOut'));
    applyDarkMode(true); // reset ke default dark
  }

  // ── Handle OAuth callback (hash fragment dari Supabase) ───────────────────
  // Dipanggil di auth-callback.html DAN di halaman tujuan (kalau hash masih ada)

  async function handleAuthCallback() {
    const hash = window.location.hash;
    if (!hash.includes('access_token')) return false;

    const params = new URLSearchParams(hash.slice(1));
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    if (!accessToken) return false;

    try {
      // Ambil user info
      const user = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${accessToken}` },
      }).then(r => r.json());

      // Simpan session lengkap
      saveSession({
        userId: user.id,
        email: user.email,
        name: user.user_metadata?.full_name || user.email,
        avatar: user.user_metadata?.avatar_url || null,
        accessToken,
        refreshToken,
      });

      // Bersihkan hash dari URL
      window.history.replaceState({}, '', window.location.pathname + window.location.search);

      // Load settings dari Supabase
      await loadDarkMode();

      window.dispatchEvent(new CustomEvent('userSignedIn', {
        detail: { userId: user.id, email: user.email, name: user.user_metadata?.full_name },
      }));

      return true;
    } catch (e) {
      console.warn('[sync] Gagal proses auth callback:', e);
      return false;
    }
  }

  // ── Init ──────────────────────────────────────────────────────────────────

  async function init() {
    // Cek kalau baru balik dari OAuth
    const isCallback = await handleAuthCallback();

    // Load dark mode (dari Supabase atau localStorage)
    if (!isCallback) await loadDarkMode();

    // Expose ke window
    window.MungSync = {
      // Auth
      getSession,
      isLoggedIn,
      signInGoogle,
      signOut,
      handleAuthCallback,
      // Dark mode
      setDarkMode,
      getDarkMode,
      loadDarkMode,
      // Progress
      saveQuranProgress,
      loadQuranProgress,
      saveBtcProgress,
      loadBtcProgress,
    };

    window.dispatchEvent(new CustomEvent('mungSyncReady'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
