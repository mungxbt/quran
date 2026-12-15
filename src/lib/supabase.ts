import { ACHIEVEMENTS, SURAHS } from "../data/quranData";

export const SUPA_URL = "https://ceuklfkhzdhsotfikhyo.supabase.co";
export const SUPA_KEY = "sb_publishable_EXMLxm0LNRpgCr-sA1kuGQ_HZ22t6cV";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  accessToken: string;
  createdAt?: string;
}

export interface BookmarkItem {
  surah: number;
  ayat: number;
  surahName?: string;
  note?: string;
  createdAt?: string;
}

export interface RecentReadItem {
  surah: number;
  ayat: number;
  updatedAt?: string;
}

export interface DailyLogRow {
  log_date: string;
  ayat_count: number;
  read_seconds?: number;
}

export interface ProfileStats {
  streak: number;
  bestStreak: number;
  totalAyat: number;
  totalSeconds: number;
  activeDays: number;
  avgDay: number;
  weekAyat: number;
  monthAyat: number;
  khatamCount: number;
  kahfFridayCount: number;
  logs: DailyLogRow[];
  surahMap: Record<number, Set<number>>;
  unlockedIds: Set<string>;
}

export function localDateStr(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isFridayWIB(): boolean {
  const nowWib = new Date(Date.now() + 7 * 3600 * 1000);
  return nowWib.getUTCDay() === 5;
}

export function getStoredToken(): string | null {
  const direct = localStorage.getItem("q_auth_token");
  if (direct) return direct;
  try {
    const shared = JSON.parse(localStorage.getItem("mungxbt_session") || "null");
    if (shared?.accessToken) return shared.accessToken;
  } catch {
    // ignore
  }
  return null;
}

async function refreshStoredAccessToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem("q_auth_refresh");
  if (!refreshToken) return null;
  try {
    const r = await fetch(`${SUPA_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        apikey: SUPA_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!r.ok) return null;
    const data = await r.json();
    if (!data?.access_token) return null;
    localStorage.setItem("q_auth_token", data.access_token);
    if (data.refresh_token) localStorage.setItem("q_auth_refresh", data.refresh_token);
    localStorage.setItem("q_auth_time", String(Date.now()));
    try {
      const shared = JSON.parse(localStorage.getItem("mungxbt_session") || "null");
      if (shared) {
        localStorage.setItem(
          "mungxbt_session",
          JSON.stringify({ ...shared, accessToken: data.access_token })
        );
      }
    } catch {
      // ignore
    }
    return data.access_token;
  } catch {
    return null;
  }
}

export async function supaFetch(
  path: string,
  opts: RequestInit = {},
  tokenOverride?: string | null
): Promise<Response> {
  const token = tokenOverride ?? getStoredToken();
  const doFetch = (tok: string | null) =>
    fetch(`${SUPA_URL}${path}`, {
      ...opts,
      headers: {
        apikey: SUPA_KEY,
        "Content-Type": "application/json",
        ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
        ...(opts.headers || {}),
      },
    });

  const res = await doFetch(token);
  if (res.status === 401 && token) {
    const refreshed = await refreshStoredAccessToken();
    if (refreshed) {
      return doFetch(refreshed);
    }
  }
  return res;
}

export async function handleOAuthHashCallback(): Promise<string | null> {
  const hash = window.location.hash;
  if (!hash || !hash.includes("access_token")) return null;
  const params = new URLSearchParams(hash.slice(1));
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (!accessToken) return null;

  localStorage.setItem("q_auth_token", accessToken);
  if (refreshToken) localStorage.setItem("q_auth_refresh", refreshToken);
  localStorage.setItem("q_auth_time", String(Date.now()));

  window.history.replaceState({}, "", window.location.pathname + window.location.search);
  return accessToken;
}

export async function authLoadUser(accessToken?: string | null): Promise<AuthUser | null> {
  const token = accessToken ?? getStoredToken();
  if (!token) return null;
  try {
    const r = await fetch(`${SUPA_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPA_KEY,
        Authorization: `Bearer ${token}`,
      },
    });
    if (!r.ok) return null;
    const u = await r.json();
    const user: AuthUser = {
      id: u.id,
      email: u.email || "",
      name: u.user_metadata?.full_name || u.email?.split("@")[0] || "Pembaca",
      avatar: u.user_metadata?.avatar_url || null,
      accessToken: token,
      createdAt: u.created_at,
    };
    localStorage.setItem(
      "mungxbt_session",
      JSON.stringify({
        userId: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        accessToken: token,
      })
    );
    return user;
  } catch {
    return null;
  }
}

export function authSignInGoogle(): void {
  localStorage.setItem("mungxbt_auth_redirect", window.location.href);
  const callbackUrl = window.location.origin + "/";
  window.location.href = `${SUPA_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(
    callbackUrl
  )}`;
}

export async function authSignOut(user: AuthUser | null): Promise<void> {
  try {
    if (user?.accessToken) {
      await fetch(`${SUPA_URL}/auth/v1/logout`, {
        method: "POST",
        headers: {
          apikey: SUPA_KEY,
          Authorization: `Bearer ${user.accessToken}`,
        },
      });
    }
  } catch {
    // ignore
  }
  localStorage.removeItem("q_auth_token");
  localStorage.removeItem("q_auth_refresh");
  localStorage.removeItem("q_auth_time");
  localStorage.removeItem("mungxbt_session");
}

function parseBookmarksField(raw: unknown): BookmarkItem[] | null {
  let parsed: unknown = raw;
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!Array.isArray(parsed)) return null;
  const out: BookmarkItem[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const surah = Number(obj.surah ?? obj.s ?? 0);
    const ayat = Number(obj.ayat ?? obj.a ?? 0);
    if (surah > 0 && ayat > 0) {
      out.push({
        surah,
        ayat,
        surahName: typeof obj.surahName === "string" ? obj.surahName : undefined,
        note: typeof obj.note === "string" ? obj.note : undefined,
        createdAt: typeof obj.createdAt === "string" ? obj.createdAt : undefined,
      });
    }
  }
  return out;
}

export async function loadUserProgress(user: AuthUser | null): Promise<{
  lastSurah: number | null;
  lastAyat: number | null;
  bookmarks: BookmarkItem[];
}> {
  let localLastSurah = Number(localStorage.getItem("q_last_surah") || 0) || null;
  let localLastAyat = Number(localStorage.getItem("q_last_ayat") || 0) || null;
  let localBookmarks: BookmarkItem[] = [];

  try {
    const raw = JSON.parse(localStorage.getItem("mungxbt_quran") || "null");
    if (raw) {
      if (!localLastSurah && raw.last_surah) localLastSurah = Number(raw.last_surah);
      if (!localLastAyat && raw.last_ayat) localLastAyat = Number(raw.last_ayat);
      const parsedLocal = parseBookmarksField(raw.bookmarks);
      if (parsedLocal) localBookmarks = parsedLocal;
    }
  } catch {
    // ignore
  }

  if (!user) {
    return { lastSurah: localLastSurah, lastAyat: localLastAyat, bookmarks: localBookmarks };
  }

  try {
    const r = await supaFetch(
      `/rest/v1/quran_progress?user_id=eq.${user.id}&select=last_surah,last_ayat,bookmarks`,
      {},
      user.accessToken
    );
    if (r.ok) {
      const rows = await r.json();
      if (Array.isArray(rows) && rows.length === 0) {
        // Cloud has no progress row (e.g. fresh account or reset from another device)
        localStorage.removeItem("q_last_surah");
        localStorage.removeItem("q_last_ayat");
        localStorage.setItem(
          "mungxbt_quran",
          JSON.stringify({ last_surah: null, last_ayat: null, bookmarks: [] })
        );
        return { lastSurah: null, lastAyat: null, bookmarks: [] };
      }
      if (rows?.[0]) {
        const row = rows[0];
        const parsedCloud = parseBookmarksField(row.bookmarks);
        const bms = parsedCloud ?? [];
        const ls = row.last_surah ? Number(row.last_surah) : null;
        const la = row.last_ayat ? Number(row.last_ayat) : null;
        localStorage.setItem(
          "mungxbt_quran",
          JSON.stringify({ last_surah: ls, last_ayat: la, bookmarks: bms })
        );
        if (ls) localStorage.setItem("q_last_surah", String(ls));
        else localStorage.removeItem("q_last_surah");
        if (la) localStorage.setItem("q_last_ayat", String(la));
        else localStorage.removeItem("q_last_ayat");
        return { lastSurah: ls, lastAyat: la, bookmarks: bms };
      }
    }
  } catch {
    // fallback to local when offline
  }

  return { lastSurah: localLastSurah, lastAyat: localLastAyat, bookmarks: localBookmarks };
}

export function saveLocalRecentReads(items: RecentReadItem[]): void {
  try {
    localStorage.setItem("q_recent_reads", JSON.stringify(items.slice(0, 20)));
  } catch {
    // ignore
  }
}

export function isSurahCompleted(surahNum: number, ayatNum: number, completed?: boolean): boolean {
  if (completed) return true;
  const meta = SURAHS.find((s) => s.n === surahNum);
  return !!meta && ayatNum >= meta.ay;
}

/**
 * Keep all in-progress surahs, plus any completed surah N ONLY IF the next
 * sequential surah (N + 1) has NOT been started yet.
 */
export function pruneSequentialCompletedReads(
  items: RecentReadItem[],
  startedSurahs: Set<number>
): RecentReadItem[] {
  return items.filter((item) => {
    if (!isSurahCompleted(item.surah, item.ayat)) return true;
    // Completed surah: drop if the user already moved on to the next surah (N + 1)
    if (item.surah < 114 && startedSurahs.has(item.surah + 1)) {
      return false;
    }
    return true;
  });
}

export async function loadRecentReads(
  user: AuthUser | null,
  lastSurah: number | null,
  lastAyat: number | null
): Promise<RecentReadItem[]> {
  // Read local order preference (used for sorting or offline fallback)
  const localOrder: RecentReadItem[] = [];
  try {
    const raw = JSON.parse(localStorage.getItem("q_recent_reads") || "[]");
    if (Array.isArray(raw)) {
      for (const item of raw) {
        const s = Number(item?.surah);
        const a = Number(item?.ayat);
        if (s > 0 && a > 0 && !localOrder.some((x) => x.surah === s)) {
          localOrder.push({ surah: s, ayat: a, updatedAt: item?.updatedAt });
        }
      }
    }
  } catch {
    // ignore
  }

  // When logged in, cloud is the source of truth (so cross-device reset clears stale local data)
  if (user) {
    try {
      const r = await supaFetch(
        `/rest/v1/quran_surah_progress?user_id=eq.${user.id}&last_ayat=gt.0&select=surah_num,last_ayat,total_ayat,completed`,
        {},
        user.accessToken
      );
      if (r.ok) {
        const rows: Array<{
          surah_num: number;
          last_ayat: number;
          total_ayat?: number;
          completed?: boolean;
        }> = await r.json();

        const startedSurahs = new Set<number>();
        const cloudMap = new Map<number, RecentReadItem>();
        for (const row of rows) {
          const s = Number(row.surah_num);
          const a = Number(row.last_ayat);
          if (s > 0 && a > 0) {
            startedSurahs.add(s);
            const meta = SURAHS.find((m) => m.n === s);
            const effectiveAyat = row.completed && meta ? meta.ay : a;
            cloudMap.set(s, { surah: s, ayat: effectiveAyat });
          }
        }
        if (lastSurah && lastAyat) startedSurahs.add(lastSurah);

        // Preserve local recency order ONLY for surahs that still exist in cloud
        const ordered: RecentReadItem[] = [];
        for (const localItem of localOrder) {
          const cloudItem = cloudMap.get(localItem.surah);
          if (cloudItem) {
            ordered.push({ ...cloudItem, updatedAt: localItem.updatedAt });
            cloudMap.delete(localItem.surah);
          }
        }
        for (const remaining of cloudMap.values()) {
          ordered.push(remaining);
        }

        if (lastSurah && lastAyat) {
          const filtered = ordered.filter((item) => item.surah !== lastSurah);
          ordered.length = 0;
          ordered.push({ surah: lastSurah, ayat: lastAyat }, ...filtered);
        }

        const pruned = pruneSequentialCompletedReads(ordered, startedSurahs).slice(0, 20);
        saveLocalRecentReads(pruned);
        return pruned;
      }
    } catch {
      // fall through to offline local fallback
    }
  }

  // Offline or logged-out fallback: use localStorage
  const startedSurahs = new Set<number>();
  const map = new Map<number, RecentReadItem>();
  for (const item of localOrder) {
    map.set(item.surah, item);
    startedSurahs.add(item.surah);
  }
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith("q_local_read_")) continue;
      const s = Number(k.replace("q_local_read_", ""));
      if (!s) continue;
      const arr = JSON.parse(localStorage.getItem(k) || "[]");
      if (Array.isArray(arr) && arr.length > 0) {
        const maxAyat = Math.max(...arr.map(Number).filter((n) => n > 0));
        if (maxAyat > 0) {
          startedSurahs.add(s);
          if (!map.has(s)) {
            map.set(s, { surah: s, ayat: maxAyat });
          }
        }
      }
    }
  } catch {
    // ignore
  }
  if (lastSurah && lastAyat) startedSurahs.add(lastSurah);

  const ordered = Array.from(map.values());
  if (lastSurah && lastAyat) {
    const filtered = ordered.filter((item) => item.surah !== lastSurah);
    const existing = map.get(lastSurah);
    ordered.length = 0;
    ordered.push(
      { surah: lastSurah, ayat: lastAyat, updatedAt: existing?.updatedAt },
      ...filtered
    );
  }

  const pruned = pruneSequentialCompletedReads(ordered, startedSurahs).slice(0, 20);
  saveLocalRecentReads(pruned);
  return pruned;
}

export async function saveBookmarksAndLastRead(
  user: AuthUser | null,
  payload: { lastSurah: number | null; lastAyat: number | null; bookmarks: BookmarkItem[] }
): Promise<void> {
  if (payload.lastSurah) localStorage.setItem("q_last_surah", String(payload.lastSurah));
  else localStorage.removeItem("q_last_surah");
  if (payload.lastAyat) localStorage.setItem("q_last_ayat", String(payload.lastAyat));
  else localStorage.removeItem("q_last_ayat");
  localStorage.setItem(
    "mungxbt_quran",
    JSON.stringify({
      last_surah: payload.lastSurah,
      last_ayat: payload.lastAyat,
      bookmarks: payload.bookmarks,
    })
  );

  if (!user) return;
  const serializedBookmarks = JSON.stringify(payload.bookmarks);
  const nowIso = new Date().toISOString();
  try {
    // Try PATCH existing row first (works regardless of PK vs UNIQUE constraint)
    const patchRes = await supaFetch(
      `/rest/v1/quran_progress?user_id=eq.${user.id}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          last_surah: payload.lastSurah,
          last_ayat: payload.lastAyat,
          bookmarks: serializedBookmarks,
          updated_at: nowIso,
        }),
      },
      user.accessToken
    );

    if (patchRes.ok) {
      const updatedRows = await patchRes.json().catch(() => []);
      if (Array.isArray(updatedRows) && updatedRows.length > 0) {
        return;
      }
    }

    // Row does not exist yet — insert / upsert
    await supaFetch(
      "/rest/v1/quran_progress",
      {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify({
          user_id: user.id,
          last_surah: payload.lastSurah,
          last_ayat: payload.lastAyat,
          bookmarks: serializedBookmarks,
          updated_at: nowIso,
        }),
      },
      user.accessToken
    );
  } catch {
    // ignore
  }
}

export async function fetchReadAyatForSurah(
  user: AuthUser | null,
  surahNum: number
): Promise<Set<number>> {
  const localKey = `q_local_read_${surahNum}`;
  let localSet = new Set<number>();
  try {
    const arr = JSON.parse(localStorage.getItem(localKey) || "[]");
    if (Array.isArray(arr)) localSet = new Set(arr.map(Number));
  } catch {
    // ignore
  }

  if (!user) return localSet;

  try {
    const [rLogs, rProg] = await Promise.all([
      supaFetch(
        `/rest/v1/quran_ayat_log?user_id=eq.${user.id}&surah_num=eq.${surahNum}&select=ayat_num,read_at`,
        {},
        user.accessToken
      ),
      supaFetch(
        `/rest/v1/quran_surah_progress?user_id=eq.${user.id}&surah_num=eq.${surahNum}&select=reset_at,completed,last_ayat`,
        {},
        user.accessToken
      ),
    ]);

    if (!rLogs.ok || !rProg.ok) {
      return localSet;
    }

    const rows = await rLogs.json();
    const progRows = await rProg.json();
    const resetAt = progRows?.[0]?.reset_at ? new Date(progRows[0].reset_at).getTime() : 0;

    // Cloud is the source of truth when logged in & online
    const cloudSet = new Set<number>();
    for (const row of rows) {
      if (resetAt && row.read_at) {
        if (new Date(row.read_at).getTime() > resetAt) {
          cloudSet.add(Number(row.ayat_num));
        }
      } else if (!resetAt) {
        cloudSet.add(Number(row.ayat_num));
      }
    }

    if (cloudSet.size > 0) {
      localStorage.setItem(localKey, JSON.stringify([...cloudSet]));
    } else {
      localStorage.removeItem(localKey);
    }
    return cloudSet;
  } catch {
    return localSet;
  }
}

export async function markAyatAsRead(
  user: AuthUser | null,
  surahNum: number,
  ayatNum: number,
  totalAyat: number,
  alreadyReadCount: number
): Promise<void> {
  const localKey = `q_local_read_${surahNum}`;
  try {
    const arr = JSON.parse(localStorage.getItem(localKey) || "[]");
    const s = new Set<number>(Array.isArray(arr) ? arr.map(Number) : []);
    s.add(ayatNum);
    localStorage.setItem(localKey, JSON.stringify([...s]));
  } catch {
    // ignore
  }

  if (!user) return;

  const nowIso = new Date().toISOString();
  const today = localDateStr();
  const completed = alreadyReadCount >= totalAyat;

  try {
    await Promise.all([
      supaFetch(
        "/rest/v1/quran_ayat_log",
        {
          method: "POST",
          headers: { Prefer: "resolution=ignore-duplicates" },
          body: JSON.stringify({
            user_id: user.id,
            surah_num: surahNum,
            ayat_num: ayatNum,
            read_at: nowIso,
          }),
        },
        user.accessToken
      ),
      supaFetch(
        "/rest/v1/quran_surah_progress",
        {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates" },
          body: JSON.stringify({
            user_id: user.id,
            surah_num: surahNum,
            last_ayat: ayatNum,
            total_ayat: totalAyat,
            completed,
          }),
        },
        user.accessToken
      ),
    ]);

    const rDay = await supaFetch(
      `/rest/v1/quran_daily_log?user_id=eq.${user.id}&log_date=eq.${today}&select=ayat_count,read_seconds`,
      {},
      user.accessToken
    );
    const dayRows = rDay.ok ? await rDay.json() : [];
    const prevCount = dayRows?.[0]?.ayat_count || 0;
    const prevSecs = dayRows?.[0]?.read_seconds || 0;

    await supaFetch(
      "/rest/v1/quran_daily_log",
      {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify({
          user_id: user.id,
          log_date: today,
          ayat_count: prevCount + 1,
          read_seconds: prevSecs + 25,
        }),
      },
      user.accessToken
    );

    if (surahNum === 18 && completed && isFridayWIB()) {
      await supaFetch(
        "/rest/v1/quran_achievements",
        {
          method: "POST",
          headers: { Prefer: "resolution=ignore-duplicates" },
          body: JSON.stringify({
            user_id: user.id,
            achievement_id: "kahf_jumat",
          }),
        },
        user.accessToken
      );
    }
  } catch {
    // ignore network errors
  }
}

export async function resetSurahReadProgress(
  user: AuthUser | null,
  surahNum: number,
  totalAyat: number
): Promise<void> {
  localStorage.removeItem(`q_local_read_${surahNum}`);
  const resetTimestamp = new Date().toISOString();

  try {
    const resets = JSON.parse(localStorage.getItem("q_surah_reset") || "{}");
    resets[surahNum] = resetTimestamp;
    localStorage.setItem("q_surah_reset", JSON.stringify(resets));
  } catch {
    // ignore
  }

  if (!user) return;
  try {
    await supaFetch(
      "/rest/v1/quran_surah_progress",
      {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify({
          user_id: user.id,
          surah_num: surahNum,
          total_ayat: totalAyat,
          reset_at: resetTimestamp,
          completed: false,
          last_ayat: 0,
        }),
      },
      user.accessToken
    );
  } catch {
    // ignore
  }
}

export async function loadFullProfileStats(user: AuthUser): Promise<ProfileStats> {
  const since = new Date();
  since.setFullYear(since.getFullYear() - 1);
  const sinceStr = localDateStr(since);

  const [rLogs, rAyat, rProg, rAch, rMain] = await Promise.all([
    supaFetch(
      `/rest/v1/quran_daily_log?user_id=eq.${user.id}&log_date=gte.${sinceStr}&order=log_date.asc&select=log_date,ayat_count,read_seconds`,
      {},
      user.accessToken
    ),
    supaFetch(
      `/rest/v1/quran_ayat_log?user_id=eq.${user.id}&select=surah_num,ayat_num`,
      {},
      user.accessToken
    ),
    supaFetch(
      `/rest/v1/quran_surah_progress?user_id=eq.${user.id}&select=surah_num,last_ayat,total_ayat,completed`,
      {},
      user.accessToken
    ),
    supaFetch(
      `/rest/v1/quran_achievements?user_id=eq.${user.id}&select=achievement_id`,
      {},
      user.accessToken
    ),
    supaFetch(
      `/rest/v1/quran_progress?user_id=eq.${user.id}&select=khatam_count,kahf_friday_count`,
      {},
      user.accessToken
    ),
  ]);

  const logs: DailyLogRow[] = rLogs.ok ? await rLogs.json() : [];
  const ayatRows: Array<{ surah_num: number; ayat_num: number }> = rAyat.ok ? await rAyat.json() : [];
  const progRows: Array<{
    surah_num: number;
    last_ayat: number;
    total_ayat: number;
    completed: boolean;
  }> = rProg.ok ? await rProg.json() : [];
  const achRows: Array<{ achievement_id: string }> = rAch.ok ? await rAch.json() : [];
  const mainRows: Array<{ khatam_count?: number; kahf_friday_count?: number }> = rMain.ok
    ? await rMain.json()
    : [];

  const surahMap: Record<number, Set<number>> = {};
  ayatRows.forEach(({ surah_num, ayat_num }) => {
    if (!surahMap[surah_num]) surahMap[surah_num] = new Set();
    surahMap[surah_num].add(ayat_num);
  });

  progRows.forEach(({ surah_num, last_ayat, total_ayat, completed }) => {
    const targetCount = completed ? total_ayat : last_ayat || 0;
    if (targetCount > 0 && (!surahMap[surah_num] || surahMap[surah_num].size < targetCount)) {
      const synthetic = new Set<number>();
      for (let i = 1; i <= targetCount; i++) synthetic.add(i);
      surahMap[surah_num] = synthetic;
    }
  });

  const logMap: Record<string, DailyLogRow> = {};
  logs.forEach((l) => {
    if ((l.ayat_count || 0) > 0) {
      logMap[l.log_date] = l;
    }
  });

  let streak = 0;
  let bestStreak = 0;
  let cur = 0;
  const todayStr = localDateStr();
  const check = new Date();
  if (!logMap[todayStr]) check.setDate(check.getDate() - 1);
  while (true) {
    const d = localDateStr(check);
    if (logMap[d]) {
      streak++;
      check.setDate(check.getDate() - 1);
    } else {
      break;
    }
  }

  const parseLocalYmd = (ymd: string): number => {
    const [y, m, d] = ymd.split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1).getTime();
  };

  const sortedDates = Object.keys(logMap).sort();
  let prev: string | null = null;
  sortedDates.forEach((d) => {
    if (prev) {
      const diff = (parseLocalYmd(d) - parseLocalYmd(prev)) / 86400000;
      cur = Math.round(diff) === 1 ? cur + 1 : 1;
    } else {
      cur = 1;
    }
    bestStreak = Math.max(bestStreak, cur);
    prev = d;
  });

  const activeLogs = logs.filter((l) => (l.ayat_count || 0) > 0);
  const totalAyat = activeLogs.reduce((a, b) => a + (b.ayat_count || 0), 0);
  const totalSeconds = activeLogs.reduce((a, b) => a + (b.read_seconds || 0), 0);
  const activeDays = activeLogs.length;
  const avgDay = activeDays ? Math.round(totalAyat / activeDays) : 0;

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 6);
  const oneWeekAgoStr = localDateStr(oneWeekAgo);
  const weekAyat = activeLogs
    .filter((l) => l.log_date >= oneWeekAgoStr)
    .reduce((a, b) => a + (b.ayat_count || 0), 0);

  const oneMonthAgo = new Date();
  oneMonthAgo.setDate(oneMonthAgo.getDate() - 29);
  const oneMonthAgoStr = localDateStr(oneMonthAgo);
  const monthAyat = activeLogs
    .filter((l) => l.log_date >= oneMonthAgoStr)
    .reduce((a, b) => a + (b.ayat_count || 0), 0);

  const unlockedIds = new Set<string>(achRows.map((a) => a.achievement_id));
  const khatamCount = mainRows[0]?.khatam_count || 0;
  const kahfFridayCount = mainRows[0]?.kahf_friday_count || 0;

  ACHIEVEMENTS.forEach((ach) => {
    if (ach.id === "first_read" && totalAyat >= 1) unlockedIds.add(ach.id);
    if (ach.id === "streak_7" && bestStreak >= 7) unlockedIds.add(ach.id);
    if (ach.id === "streak_30" && bestStreak >= 30) unlockedIds.add(ach.id);
    if (ach.id === "streak_100" && bestStreak >= 100) unlockedIds.add(ach.id);
    if (ach.id === "ayat_500" && totalAyat >= 500) unlockedIds.add(ach.id);
    if (ach.id === "ayat_1000" && totalAyat >= 1000) unlockedIds.add(ach.id);
    if (ach.id === "ayat_5000" && totalAyat >= 5000) unlockedIds.add(ach.id);
    if (ach.id === "ayat_10000" && totalAyat >= 10000) unlockedIds.add(ach.id);
    if (ach.id === "khatam_1" && khatamCount >= 1) unlockedIds.add(ach.id);
    if (ach.id === "khatam_3" && khatamCount >= 3) unlockedIds.add(ach.id);
    if (ach.id === "kahf_jumat" && kahfFridayCount >= 1) unlockedIds.add(ach.id);
    if (ach.id === "days_365" && activeDays >= 365) unlockedIds.add(ach.id);
  });

  // Sync local per-surah cache to match cloud truth (clears stale local entries after cross-device reset)
  SURAHS.forEach((s) => {
    try {
      const cloudSet = surahMap[s.n];
      if (cloudSet && cloudSet.size > 0) {
        localStorage.setItem(`q_local_read_${s.n}`, JSON.stringify([...cloudSet]));
      } else {
        localStorage.removeItem(`q_local_read_${s.n}`);
      }
    } catch {
      // ignore
    }
  });

  return {
    streak,
    bestStreak,
    totalAyat,
    totalSeconds,
    activeDays,
    avgDay,
    weekAyat,
    monthAyat,
    khatamCount,
    kahfFridayCount,
    logs,
    surahMap,
    unlockedIds,
  };
}

export async function resetAllUserProgress(
  user: AuthUser | null
): Promise<{ ok: boolean; failedTables: string[] }> {
  // 1. Clear all local progress & bookmark keys (keep auth session & theme/qari prefs)
  try {
    const keysToRemove: string[] = [
      "q_surah_reset",
      "q_last_surah",
      "q_last_ayat",
      "q_recent_reads",
      "mungxbt_quran",
    ];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("q_local_read_")) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }

  if (!user) {
    return { ok: true, failedTables: [] };
  }

  // 2. Delete all user rows from Supabase tables
  const tables = [
    "quran_ayat_log",
    "quran_surah_progress",
    "quran_daily_log",
    "quran_achievements",
    "quran_progress",
  ] as const;

  const failedTables: string[] = [];

  await Promise.all(
    tables.map(async (table) => {
      try {
        const res = await supaFetch(
          `/rest/v1/${table}?user_id=eq.${user.id}`,
          { method: "DELETE" },
          user.accessToken
        );
        if (!res.ok) {
          // Fallback for quran_progress if RLS blocks DELETE but allows UPSERT/UPDATE
          if (table === "quran_progress") {
            const fallback = await supaFetch(
              "/rest/v1/quran_progress",
              {
                method: "POST",
                headers: { Prefer: "resolution=merge-duplicates" },
                body: JSON.stringify({
                  user_id: user.id,
                  last_surah: null,
                  last_ayat: null,
                  bookmarks: "[]",
                  khatam_count: 0,
                  kahf_friday_count: 0,
                  updated_at: new Date().toISOString(),
                }),
              },
              user.accessToken
            );
            if (fallback.ok) return;
          }
          failedTables.push(table);
        }
      } catch {
        failedTables.push(table);
      }
    })
  );

  return { ok: failedTables.length === 0, failedTables };
}
