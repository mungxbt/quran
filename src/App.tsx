import { flushSync } from "react-dom";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  CornerUpLeft,
  Flame,
  HelpCircle,
  LayoutGrid,
  LogIn,
  LogOut,
  Moon,
  Play,
  Search,
  Share2,
  Sun,
  User,
  X,
} from "lucide-react";
import { AudioPlayerBar, QARIS, getQariAudioUrl, getQariWordSyncId, isFullSurahQari, isQariAvailableForSurah, type QariId } from "./components/AudioPlayerBar";
import { ProfileView } from "./components/ProfileView";
import { ShareAyatModal } from "./components/ShareAyatModal";
import {
  GlassActionButton,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassCard,
  GlassTabs,
} from "./components/liquid-glass";
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuItem,
  GlassMenuLabel,
  GlassMenuSeparator,
  GlassMenuTrigger,
} from "./components/liquid-glass/glass-menu";
import { JUZ_START, SURAHS, type SurahMeta, TAJWEED_MAP } from "./data/quranData";
import { TEMA_DB, type TemaEntry } from "./data/temaDb";
import {
  authLoadUser,
  authSignInGoogle,
  authSignOut,
  type AuthUser,
  type BookmarkItem,
  fetchReadAyatForSurah,
  handleOAuthHashCallback,
  loadRecentReads,
  loadUserProgress,
  markAyatAsRead,
  type RecentReadItem,
  resetSurahReadProgress,
  saveBookmarksAndLastRead,
  saveLocalRecentReads,
} from "./lib/supabase";
import { parseTajweedHtml } from "./lib/tajweed";
import {
  type AyahWord,
  type ChapterAudioSync,
  fetchChapterAudioSync,
  fetchSurahWords,
  findActiveWordPosition,
  findAyahTimingAtMs,
} from "./lib/wordSync";

interface AyahItem {
  numberInSurah: number;
  globalNumber: number;
  arabic: string;
  tajweedHtml: string;
  translation: string;
  latin: string;
  words?: AyahWord[];
}

const API_BASE = "https://api.alquran.cloud/v1";

function syncDomTheme(isDark: boolean) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.classList.toggle("dark", isDark);
  document.body.classList.toggle("dark", isDark);
  document.body.classList.toggle("light", !isDark);
  localStorage.setItem("q_theme", isDark ? "dark" : "light");
  localStorage.setItem("mungxbt_dark", isDark ? "1" : "0");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      root.classList.remove("theme-switching");
    });
  });
}

export function App() {
  const [dark, setDark] = useState<boolean>(() => {
    const qTheme = localStorage.getItem("q_theme");
    if (qTheme === "dark" || qTheme === "light") return qTheme === "dark";
    const shared = localStorage.getItem("mungxbt_dark");
    if (shared === "1" || shared === "0") return shared === "1";
    return true;
  });

  useEffect(() => {
    document.body.classList.toggle("dark", dark);
    document.body.classList.toggle("light", !dark);
  }, []);

  const changeTheme = useCallback((nextDark: boolean) => {
    syncDomTheme(nextDark);
    setDark(nextDark);
  }, []);

  const [mainView, setMainView] = useState<"reader" | "profile">(() =>
    window.location.pathname.includes("profile") ? "profile" : "reader"
  );

  const [currentSurahNum, setCurrentSurahNum] = useState<number | null>(null);
  const [activeJuzNum, setActiveJuzNum] = useState<number | null>(null);
  const [targetScrollAyat, setTargetScrollAyat] = useState<number | null>(null);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [lastRead, setLastRead] = useState<{ surah: number | null; ayat: number | null }>({
    surah: null,
    ayat: null,
  });
  const [recentReads, setRecentReads] = useState<RecentReadItem[]>([]);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<"surah" | "juz" | "tema" | "bookmark">("surah");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTema, setSelectedTema] = useState<TemaEntry | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [readAyatSet, setReadAyatSet] = useState<Set<number>>(new Set());

  const [showTerjemah, setShowTerjemah] = useState(true);
  const [showLatin, setShowLatin] = useState(false);
  const [showTajwid, setShowTajwid] = useState(true);
  const [showTajwidLegend, setShowTajwidLegend] = useState(false);
  const [activeTajwidRule, setActiveTajwidRule] = useState<{
    key: string;
    label: string;
    desc: string;
    color: string;
  } | null>(null);

  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [shareAyatData, setShareAyatData] = useState<{
    surahName: string;
    surahNum: number;
    ayatNum: number;
    arabicText: string;
    translationText: string;
  } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const chapterSyncRef = useRef<ChapterAudioSync | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const lockedAyahRef = useRef<number | null>(null);
  const playingAyatRef = useRef<number | null>(null);
  const activeWordPosRef = useRef<number | null>(null);
  const playRequestIdRef = useRef(0);
  const [playerVisible, setPlayerVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingAyatNum, setPlayingAyatNum] = useState<number | null>(null);
  const [activeWordPos, setActiveWordPos] = useState<number | null>(null);
  const [repeatMode, setRepeatMode] = useState<"off" | "ayat" | "surah">("off");
  const [autoNext, setAutoNext] = useState(true);
  const [qariId, setQariId] = useState<QariId>(() => {
    const saved = localStorage.getItem("quran_qari");
    return QARIS.some((q) => q.id === saved) ? (saved as QariId) : "ar.alafasy";
  });
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // State animasi intro 5 detik -> tombol Mulai Al-Fatihah

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 360);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const currentSurahMeta: SurahMeta | null = useMemo(
    () => (currentSurahNum ? SURAHS.find((s) => s.n === currentSurahNum) || null : null),
    [currentSurahNum]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      const callbackToken = await handleOAuthHashCallback();
      const loadedUser = await authLoadUser(callbackToken);
      if (!active) return;
      setUser(loadedUser);
      const prog = await loadUserProgress(loadedUser);
      if (!active) return;
      setBookmarks(prog.bookmarks);
      setLastRead({ surah: prog.lastSurah, ayat: prog.lastAyat });
      const recents = await loadRecentReads(loadedUser, prog.lastSurah, prog.lastAyat);
      if (!active) return;
      setRecentReads(recents);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!currentSurahNum) {
      setAyahs([]);
      return;
    }
    let active = true;
    setLoadingSurah(true);

    (async () => {
      try {
        const [arabRes, idRes, tjRes, latinRes, wordsMap, readSet] = await Promise.all([
          fetch(`${API_BASE}/surah/${currentSurahNum}/quran-uthmani`),
          fetch(`${API_BASE}/surah/${currentSurahNum}/id.indonesian`),
          fetch(`${API_BASE}/surah/${currentSurahNum}/quran-tajweed`),
          fetch(`https://equran.id/api/v2/surat/${currentSurahNum}`).catch(() => null),
          fetchSurahWords(currentSurahNum).catch(() => null),
          fetchReadAyatForSurah(user, currentSurahNum),
        ]);

        const [arabJson, idJson, tjJson] = await Promise.all([
          arabRes.json(),
          idRes.json(),
          tjRes.json(),
        ]);
        const latinJson = latinRes && latinRes.ok ? await latinRes.json() : null;

        if (!active) return;

        const arabAyahs = arabJson?.data?.ayahs || [];
        const idAyahs = idJson?.data?.ayahs || [];
        const tjAyahs = tjJson?.data?.ayahs || [];
        const latinAyahs = latinJson?.data?.ayat || [];

        const merged: AyahItem[] = arabAyahs.map((a: any, idx: number) => {
          let arabText: string = a.text || "";
          let tjRaw: string = tjAyahs[idx]?.text || arabText;
          if (currentSurahNum !== 1 && currentSurahNum !== 9 && a.numberInSurah === 1) {
            arabText = arabText.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/u, "");
            tjRaw = tjRaw.replace(
              /^بِسْمِ \[h:1\[ٱ\]\[l\[ل\]َّهِ \[h:2\[ٱ\]\[l\[ل\]رَّحْمَ\[n\[ـٰ\]نِ \[h:3\[ٱ\]\[l\[ل\]رَّحِيمِ\s*/u,
              ""
            );
          }
          return {
            numberInSurah: a.numberInSurah,
            globalNumber: a.number,
            arabic: arabText,
            tajweedHtml: parseTajweedHtml(tjRaw),
            translation: idAyahs[idx]?.text || "",
            latin: latinAyahs[idx]?.teksLatin || "",
            words: wordsMap?.get(a.numberInSurah),
          };
        });

        setAyahs(merged);
        setReadAyatSet(readSet);
      } catch {
        if (active) showToast("Gagal memuat surah. Periksa koneksi internet.");
      } finally {
        if (active) setLoadingSurah(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [currentSurahNum, user, showToast]);

  useEffect(() => {
    if (loadingSurah || !targetScrollAyat) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`ayat-card-${targetScrollAyat}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      setTargetScrollAyat(null);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [loadingSurah, targetScrollAyat]);

  const goHome = () => {
    setMainView("reader");
    setCurrentSurahNum(null);
    setActiveJuzNum(null);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSurah = (surahNum: number, ayatNum?: number, juzNum?: number | null) => {
    setMainView("reader");
    setCurrentSurahNum(surahNum);
    setActiveJuzNum(juzNum ?? null);
    setTargetScrollAyat(ayatNum ?? 1);
    setMobileSidebarOpen(false);
  };

  const smartJumpTarget = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const m = q.match(/^(.+?)\s+(\d+)$/);
    if (!m) return null;
    const surahPart = m[1].trim();
    const ayatPart = Number(m[2]);
    if (!ayatPart || ayatPart < 1) return null;

    const matchedSurah = SURAHS.find(
      (s) =>
        String(s.n) === surahPart ||
        s.l.toLowerCase().replace(/[^a-z0-9]/g, "").includes(surahPart.replace(/[^a-z0-9]/g, ""))
    );
    if (!matchedSurah || ayatPart > matchedSurah.ay) return null;
    return { surah: matchedSurah, ayat: ayatPart };
  }, [searchQuery]);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SURAHS;
    const baseQuery = smartJumpTarget ? smartJumpTarget.surah.l.toLowerCase() : q;
    return SURAHS.filter(
      (s) =>
        s.l.toLowerCase().includes(baseQuery) ||
        s.t.toLowerCase().includes(baseQuery) ||
        String(s.n) === baseQuery
    );
  }, [searchQuery, smartJumpTarget]);

  const filteredTemas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TEMA_DB;
    return TEMA_DB.filter(
      (t) =>
        t.label.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const repeatModeRef = useRef(repeatMode);
  repeatModeRef.current = repeatMode;
  const autoNextRef = useRef(autoNext);
  autoNextRef.current = autoNext;
  const qariIdRef = useRef<QariId>(qariId);
  qariIdRef.current = qariId;

  const scrollAyatIntoComfortZone = useCallback((ayatNum: number) => {
    const el = document.getElementById(`ayat-card-${ayatNum}`);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const topSafe = 152; // navbar + sticky surah toolbar
    const bottomSafe = 148; // floating AudioPlayerBar + breathing room
    const usableH = Math.max(180, window.innerHeight - topSafe - bottomSafe);

    let targetScrollY: number;
    if (rect.height >= usableH) {
      targetScrollY = window.scrollY + rect.top - (topSafe + 12);
    } else {
      const safeCenter = topSafe + usableH / 2;
      const elCenter = rect.top + rect.height / 2;
      targetScrollY = window.scrollY + (elCenter - safeCenter);
    }

    window.scrollTo({
      top: Math.max(0, targetScrollY),
      behavior: "smooth",
    });
  }, []);

  const stopWordSyncLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const startWordSyncLoop = useCallback(() => {
    stopWordSyncLoop();

    const tick = () => {
      const audio = audioRef.current;
      const sync = chapterSyncRef.current;
      if (!audio || !sync || audio.paused || audio.ended) {
        rafIdRef.current = null;
        return;
      }

      const ms = audio.currentTime * 1000;
      const lockedNum = lockedAyahRef.current;
      const lockedTiming = lockedNum ? sync.timings.get(lockedNum) : null;

      if (lockedTiming && ms >= lockedTiming.toMs - 30) {
        if (repeatModeRef.current === "ayat") {
          audio.currentTime = lockedTiming.fromMs / 1000;
          rafIdRef.current = requestAnimationFrame(tick);
          return;
        }
        if (!autoNextRef.current && repeatModeRef.current !== "surah") {
          audio.pause();
          setIsPlaying(false);
          activeWordPosRef.current = null;
          setActiveWordPos(null);
          rafIdRef.current = null;
          return;
        }
      }

      const currentTiming = findAyahTimingAtMs(sync, ms);
      if (currentTiming) {
        if (currentTiming.ayahNum !== playingAyatRef.current) {
          playingAyatRef.current = currentTiming.ayahNum;
          lockedAyahRef.current = currentTiming.ayahNum;
          setPlayingAyatNum(currentTiming.ayahNum);
          scrollAyatIntoComfortZone(currentTiming.ayahNum);
        }

        const wordPos = findActiveWordPosition(currentTiming, ms);
        if (wordPos !== activeWordPosRef.current) {
          activeWordPosRef.current = wordPos;
          setActiveWordPos(wordPos);
        }
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [stopWordSyncLoop, scrollAyatIntoComfortZone]);

  const stopAudio = useCallback(() => {
    playRequestIdRef.current += 1;
    stopWordSyncLoop();
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    audioUrlRef.current = null;
    chapterSyncRef.current = null;
    lockedAyahRef.current = null;
    playingAyatRef.current = null;
    activeWordPosRef.current = null;
    setIsPlaying(false);
    setPlayingAyatNum(null);
    setActiveWordPos(null);
    setPlayerVisible(false);
  }, [stopWordSyncLoop]);

  useEffect(() => {
    stopAudio();
  }, [currentSurahNum, stopAudio]);

  useEffect(() => {
    return () => {
      stopWordSyncLoop();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [stopWordSyncLoop]);

  const playSpecificAyat = useCallback(
    async (numberInSurah: number, overrideQariId?: QariId) => {
      const target = ayahs.find((a) => a.numberInSurah === numberInSurah);
      if (!target) return;

      const reqId = ++playRequestIdRef.current;
      stopWordSyncLoop();

      const surahNum = currentSurahNum || 1;
      let activeQariId = overrideQariId ?? qariIdRef.current;
      if (!isQariAvailableForSurah(activeQariId, surahNum)) {
        activeQariId = "ar.alafasy";
        setQariId("ar.alafasy");
        qariIdRef.current = "ar.alafasy";
      }

      scrollAyatIntoComfortZone(numberInSurah);

      setPlayerVisible(true);
      playingAyatRef.current = numberInSurah;
      lockedAyahRef.current = numberInSurah;
      setPlayingAyatNum(numberInSurah);

      // 1. Word-by-word karaoke mode for qaris with Quran.com timestamps
      const wordSyncRecId = getQariWordSyncId(activeQariId);
      if (wordSyncRecId !== null) {
        const sync = await fetchChapterAudioSync(wordSyncRecId, surahNum);
        if (reqId !== playRequestIdRef.current) return;

        const ayahTiming = sync?.timings.get(numberInSurah);
        if (sync && ayahTiming) {
          chapterSyncRef.current = sync;

          let audio = audioRef.current;
          if (!audio || audioUrlRef.current !== sync.audioUrl) {
            if (audio) {
              audio.onended = null;
              audio.pause();
            }
            audio = new Audio(sync.audioUrl);
            audioRef.current = audio;
            audioUrlRef.current = sync.audioUrl;
          }

          audio.onended = () => {
            stopWordSyncLoop();
            activeWordPosRef.current = null;
            setActiveWordPos(null);
            if (repeatModeRef.current === "surah") {
              const firstTiming = sync.orderedTimings[0];
              playingAyatRef.current = firstTiming?.ayahNum ?? 1;
              lockedAyahRef.current = firstTiming?.ayahNum ?? 1;
              setPlayingAyatNum(firstTiming?.ayahNum ?? 1);
              audio!.currentTime = (firstTiming?.fromMs ?? 0) / 1000;
              audio!.play().then(() => {
                setIsPlaying(true);
                startWordSyncLoop();
              }).catch(() => {
                setIsPlaying(false);
              });
              return;
            }
            setIsPlaying(false);
          };

          const seekAndPlay = () => {
            if (reqId !== playRequestIdRef.current) return;
            try {
              audio!.currentTime = ayahTiming.fromMs / 1000;
            } catch {
              // ignore seek before metadata
            }
            activeWordPosRef.current = ayahTiming.segments[0]?.position ?? null;
            setActiveWordPos(activeWordPosRef.current);
            setIsPlaying(true);
            audio!
              .play()
              .then(() => {
                if (reqId !== playRequestIdRef.current) return;
                startWordSyncLoop();
              })
              .catch(() => {
                setIsPlaying(false);
              });
          };

          if (audio.readyState >= 1) {
            seekAndPlay();
          } else {
            audio.onloadedmetadata = () => {
              audio!.onloadedmetadata = null;
              seekAndPlay();
            };
            audio.load();
          }
          return;
        }
      }

      // 2. Fallback / Standard per-ayah or full-surah playback (no word timestamps)
      chapterSyncRef.current = null;
      activeWordPosRef.current = null;
      setActiveWordPos(null);

      if (audioRef.current) {
        audioRef.current.onended = null;
        audioRef.current.pause();
      }

      const url = getQariAudioUrl(activeQariId, surahNum, numberInSurah, target.globalNumber);
      const audio = new Audio(url);
      audioRef.current = audio;
      audioUrlRef.current = url;
      setIsPlaying(true);

      audio.play().catch(() => {
        setIsPlaying(false);
      });

      audio.onended = () => {
        if (isFullSurahQari(activeQariId)) {
          if (repeatModeRef.current === "surah") {
            audio.currentTime = 0;
            audio.play().catch(() => {});
            return;
          }
          setIsPlaying(false);
          return;
        }
        if (repeatModeRef.current === "ayat") {
          playSpecificAyat(numberInSurah);
          return;
        }
        if (numberInSurah < ayahs.length && (autoNextRef.current || repeatModeRef.current === "surah")) {
          playSpecificAyat(numberInSurah + 1);
          return;
        }
        if (repeatModeRef.current === "surah" && ayahs.length > 0) {
          playSpecificAyat(1);
          return;
        }
        setIsPlaying(false);
      };
    },
    [ayahs, currentSurahNum, startWordSyncLoop, stopWordSyncLoop, scrollAyatIntoComfortZone]
  );

  const handleChangeQari = (nextId: QariId) => {
    setQariId(nextId);
    qariIdRef.current = nextId;
    localStorage.setItem("quran_qari", nextId);
    if (playingAyatNum && isPlaying) {
      playSpecificAyat(playingAyatNum, nextId);
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current) {
      playSpecificAyat(playingAyatNum || 1);
      return;
    }
    if (audioRef.current.paused) {
      if (audioRef.current.ended) {
        audioRef.current.currentTime = 0;
      }
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          if (chapterSyncRef.current) {
            startWordSyncLoop();
          }
        })
        .catch(() => {
          setIsPlaying(false);
        });
    } else {
      audioRef.current.pause();
      stopWordSyncLoop();
      setIsPlaying(false);
    }
  };

  const handleToggleBookmark = async (ayatNum: number) => {
    if (!currentSurahNum || !currentSurahMeta) return;
    const exists = bookmarks.some(
      (b) => b.surah === currentSurahNum && b.ayat === ayatNum
    );
    const updated = exists
      ? bookmarks.filter((b) => !(b.surah === currentSurahNum && b.ayat === ayatNum))
      : [
          {
            surah: currentSurahNum,
            ayat: ayatNum,
            surahName: currentSurahMeta.l,
            createdAt: new Date().toISOString(),
          },
          ...bookmarks,
        ];
    setBookmarks(updated);
    showToast(exists ? "Bookmark dihapus" : `QS. ${currentSurahMeta.l}:${ayatNum} disimpan`);
    await saveBookmarksAndLastRead(user, {
      lastSurah: lastRead.surah,
      lastAyat: lastRead.ayat,
      bookmarks: updated,
    });
  };

  const handleMarkRead = async (ayatNum: number) => {
    if (!currentSurahNum || !currentSurahMeta) return;
    const nextSet = new Set(readAyatSet);
    nextSet.add(ayatNum);
    setReadAyatSet(nextSet);

    const nextLastRead = { surah: currentSurahNum, ayat: ayatNum };
    setLastRead(nextLastRead);
    setRecentReads((prev) => {
      const updated: RecentReadItem[] = [
        { surah: currentSurahNum, ayat: ayatNum, updatedAt: new Date().toISOString() },
        ...prev.filter((item) => item.surah !== currentSurahNum),
      ].slice(0, 20);
      saveLocalRecentReads(updated);
      return updated;
    });
    showToast(`QS. ${currentSurahMeta.l}:${ayatNum} ditandai dibaca`);

    await Promise.all([
      markAyatAsRead(user, currentSurahNum, ayatNum, currentSurahMeta.ay, nextSet.size),
      saveBookmarksAndLastRead(user, {
        lastSurah: currentSurahNum,
        lastAyat: ayatNum,
        bookmarks,
      }),
    ]);

    if (nextSet.size === currentSurahMeta.ay) {
      showToast(`Alhamdulillah! ${currentSurahMeta.l} selesai dibaca`);
    }
  };

  const handleResetSurah = async () => {
    if (!currentSurahNum || !currentSurahMeta) return;
    setReadAyatSet(new Set());
    const remaining = recentReads.filter((item) => item.surah !== currentSurahNum);
    setRecentReads(remaining);
    saveLocalRecentReads(remaining);
    if (lastRead.surah === currentSurahNum) {
      const fallback = remaining[0] || null;
      const nextLast = { surah: fallback?.surah ?? null, ayat: fallback?.ayat ?? null };
      setLastRead(nextLast);
      await saveBookmarksAndLastRead(user, {
        lastSurah: nextLast.surah,
        lastAyat: nextLast.ayat,
        bookmarks,
      });
    }
    await resetSurahReadProgress(user, currentSurahNum, currentSurahMeta.ay);
    showToast(`Progres ${currentSurahMeta.l} direset`);
  };

  const surahProgressPct = currentSurahMeta
    ? Math.min(100, Math.round((readAyatSet.size / Math.max(1, currentSurahMeta.ay)) * 100))
    : 0;

  const handleArabicClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = (e.target as HTMLElement).closest("[data-tj]") as HTMLElement | null;
    if (!target) return;
    const key = target.getAttribute("data-tj") || "";
    const rule = TAJWEED_MAP[key];
    if (rule) {
      setActiveTajwidRule({ key, ...rule });
    }
  };

  const sidebarInner = (
    <div className="flex h-full flex-col">
      <div className="border-b border-black/[0.06] pb-3.5 text-center dark:border-white/[0.08]">
        <div className="font-mushaf text-[22px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
          القرآن الكريم
        </div>
        <div className="mt-0.5 text-[11px] font-medium tracking-tight text-[#86868b]">
          114 Surah · 30 Juz · 6.236 Ayat
        </div>
      </div>

      <div className="mt-3">
        <GlassTabs
          aria-label="Navigasi kategori mushaf"
          value={sidebarTab}
          onValueChange={(v) => {
            setSidebarTab(v as "surah" | "juz" | "tema" | "bookmark");
            setSelectedTema(null);
          }}
          options={[
            { value: "surah", label: "Surah" },
            { value: "juz", label: "Juz" },
            { value: "tema", label: "Tema" },
            { value: "bookmark", label: `Simpan (${bookmarks.length})` },
          ]}
        />
      </div>

      {(sidebarTab === "surah" || sidebarTab === "tema") && (
        <div className="relative mt-3">
          <Search
            strokeWidth={1.5}
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#86868b]"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && smartJumpTarget) {
                openSurah(smartJumpTarget.surah.n, smartJumpTarget.ayat);
              }
            }}
            placeholder={
              sidebarTab === "surah"
                ? "Cari surah atau ayat (cth: baqarah 255)"
                : "Cari tema (sabar, rezeki, doa)"
            }
            className="w-full rounded-xl border border-black/[0.06] bg-black/[0.04] py-2 pr-8 pl-8.5 text-xs text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#0071E3] focus:bg-white focus:outline-none dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-[#f5f5f7] dark:focus:border-[#2997FF] dark:focus:bg-white/[0.09]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white"
            >
              <X strokeWidth={1.5} className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {sidebarTab === "surah" && smartJumpTarget && (
        <button
          type="button"
          onClick={() => openSurah(smartJumpTarget.surah.n, smartJumpTarget.ayat)}
          className="mt-2 flex items-center justify-between rounded-xl border border-[#0071E3]/30 bg-[#0071E3]/10 px-3 py-2 text-left text-xs font-medium text-[#0071E3] transition hover:bg-[#0071E3]/15 dark:border-[#2997FF]/30 dark:bg-[#2997FF]/15 dark:text-[#2997FF]"
        >
          <span>
            Lompat ke <b>{smartJumpTarget.surah.l}</b> Ayat <b>{smartJumpTarget.ayat}</b>
          </span>
          <ChevronRight strokeWidth={1.5} className="h-3.5 w-3.5" />
        </button>
      )}

      <div className="apple-scrollbar mt-3 flex-1 space-y-1 overflow-y-auto pr-1">
        {sidebarTab === "surah" &&
          filteredSurahs.map((s) => {
            const active = s.n === currentSurahNum && mainView === "reader";
            return (
              <button
                key={s.n}
                type="button"
                onClick={() => openSurah(s.n)}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-all ${
                  active
                    ? "bg-[#0071E3] text-white shadow-xs dark:bg-[#0A84FF]"
                    : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-medium transition-colors ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-black/[0.04] text-[#6e6e73] group-hover:text-[#1d1d1f] dark:bg-white/[0.06] dark:text-[#86868b] dark:group-hover:text-[#f5f5f7]"
                    }`}
                  >
                    {s.n}
                  </span>
                  <div>
                    <div
                      className={`text-xs font-semibold tracking-tight ${
                        active ? "text-white" : "text-[#1d1d1f] dark:text-[#f5f5f7]"
                      }`}
                    >
                      {s.l}
                    </div>
                    <div className={`text-[11px] ${active ? "text-white/80" : "text-[#86868b]"}`}>
                      {s.t} · {s.ay} Ayat
                    </div>
                  </div>
                </div>
                <span
                  className={`font-mushaf text-base ${
                    active ? "text-white" : "text-[#1d1d1f]/85 dark:text-[#f5f5f7]/85"
                  }`}
                >
                  {s.a}
                </span>
              </button>
            );
          })}

        {sidebarTab === "juz" &&
          JUZ_START.map((j) => {
            const surah = SURAHS.find((s) => s.n === j.s);
            const active = activeJuzNum === j.j && mainView === "reader";
            return (
              <button
                key={j.j}
                type="button"
                onClick={() => openSurah(j.s, j.a, j.j)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-all ${
                  active
                    ? "bg-[#0071E3] text-white dark:bg-[#0A84FF]"
                    : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-medium ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-black/[0.04] text-[#1d1d1f] dark:bg-white/[0.06] dark:text-[#f5f5f7]"
                    }`}
                  >
                    {j.j}
                  </span>
                  <div>
                    <div
                      className={`text-xs font-semibold tracking-tight ${
                        active ? "text-white" : "text-[#1d1d1f] dark:text-[#f5f5f7]"
                      }`}
                    >
                      Juz {j.j}
                    </div>
                    <div className={`text-[11px] ${active ? "text-white/80" : "text-[#86868b]"}`}>
                      QS. {surah?.l || j.s} : {j.a}
                    </div>
                  </div>
                </div>
                <Compass
                  strokeWidth={1.5}
                  className={`h-3.5 w-3.5 ${active ? "text-white/80" : "text-[#86868b]"}`}
                />
              </button>
            );
          })}

        {sidebarTab === "tema" &&
          !selectedTema &&
          filteredTemas.map((tema) => (
            <button
              key={tema.label}
              type="button"
              onClick={() => setSelectedTema(tema)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/[0.04] text-[#1d1d1f] dark:bg-white/[0.06] dark:text-[#f5f5f7]">
                  <BookOpen strokeWidth={1.5} className="h-3.5 w-3.5" />
                </span>
                <div>
                  <div className="text-xs font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                    {tema.label}
                  </div>
                  <div className="text-[11px] text-[#86868b]">{tema.ayat.length} ayat pilihan</div>
                </div>
              </div>
              <ChevronRight strokeWidth={1.5} className="h-3.5 w-3.5 text-[#86868b]" />
            </button>
          ))}

        {sidebarTab === "tema" && selectedTema && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setSelectedTema(null)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0071E3] hover:underline dark:text-[#2997FF]"
            >
              <ChevronLeft strokeWidth={1.5} className="h-3.5 w-3.5" />
              Semua Tema
            </button>
            <div className="rounded-xl border border-black/[0.06] bg-black/[0.03] px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.04]">
              <div className="text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                {selectedTema.label}
              </div>
            </div>
            {selectedTema.ayat.map((ref, i) => {
              const sMeta = SURAHS.find((s) => s.n === ref.s);
              return (
                <button
                  key={`${ref.s}-${ref.a}-${i}`}
                  type="button"
                  onClick={() => openSurah(ref.s, ref.a)}
                  className="w-full rounded-xl border border-black/[0.06] bg-black/[0.02] p-2.5 text-left transition hover:border-[#0071E3]/40 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-[#2997FF]/40"
                >
                  <div className="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF]">
                    QS. {sMeta?.l || ref.s} : {ref.a}
                  </div>
                  <div className="mt-1 text-[11px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                    {ref.l}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {sidebarTab === "bookmark" &&
          (bookmarks.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#86868b]">
              Belum ada ayat tersimpan.
            </div>
          ) : (
            bookmarks.map((bm) => {
              const sMeta = SURAHS.find((s) => s.n === bm.surah);
              return (
                <button
                  key={`${bm.surah}-${bm.ayat}`}
                  type="button"
                  onClick={() => openSurah(bm.surah, bm.ayat)}
                  className="flex w-full items-center justify-between rounded-xl border border-black/[0.06] bg-black/[0.02] px-3 py-2.5 text-left transition hover:border-[#0071E3]/40 dark:border-white/[0.08] dark:bg-white/[0.03]"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                      QS. {bm.surahName || sMeta?.l || bm.surah} : {bm.ayat}
                    </div>
                    <div className="text-[11px] text-[#86868b]">Ketuk untuk membuka ayat</div>
                  </div>
                  <Bookmark
                    strokeWidth={1.5}
                    className="h-3.5 w-3.5 fill-[#0071E3] text-[#0071E3] dark:fill-[#2997FF] dark:text-[#2997FF]"
                  />
                </button>
              );
            })
          ))}
      </div>

      {currentSurahMeta && mainView === "reader" && (
        <div className="mt-3 flex items-center gap-2.5 border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.10]">
            <div
              style={{ width: `${surahProgressPct}%` }}
              className="h-full rounded-full bg-[#0071E3] transition-all duration-300 dark:bg-[#2997FF]"
            />
          </div>
          <span className="text-[11px] font-medium tabular-nums text-[#86868b]">
            {surahProgressPct}%
          </span>
          <button
            type="button"
            onClick={handleResetSurah}
            className="rounded-lg border border-black/[0.08] px-2 py-0.5 text-[11px] font-medium text-[#6e6e73] transition hover:bg-black/[0.04] hover:text-[#1d1d1f] dark:border-white/[0.10] dark:text-[#86868b] dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            Reset
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] transition-colors dark:bg-[#000000] dark:text-[#f5f5f7]">
      {/* GLOBAL NAV */}
      <nav className="sticky top-0 z-40 border-b border-black/[0.07] bg-[#f5f5f7]/80 backdrop-blur-2xl saturate-150 dark:border-white/[0.08] dark:bg-[#161617]/75">
        <div className="flex h-12 w-full items-center justify-between gap-2 px-3 sm:px-4">
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={goHome}
              className="font-sundanese text-lg font-bold tracking-tight text-[#1d1d1f] transition-opacity hover:opacity-75 dark:text-[#f5f5f7]"
              title="Beranda"
            >
              ᮙᮥᮀ
            </button>
            <span className="h-3.5 w-px bg-black/[0.10] dark:bg-white/[0.12]" />
            <button
              type="button"
              onClick={goHome}
              className="whitespace-nowrap text-xs font-medium tracking-tight text-[#6e6e73] transition-colors hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]"
            >
              <span className="hidden sm:inline">Al-Quran Digital</span>
              <span className="sm:hidden">Al-Quran</span>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {recentReads.length === 1 ? (
              <button
                type="button"
                onClick={() => openSurah(recentReads[0].surah, recentReads[0].ayat)}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-black/[0.03] px-3 py-1 text-xs font-medium text-[#1d1d1f] transition hover:border-[#0071E3]/40 hover:bg-black/[0.05] dark:border-white/[0.10] dark:bg-white/[0.05] dark:text-[#f5f5f7] dark:hover:border-[#2997FF]/40"
              >
                <CornerUpLeft
                  strokeWidth={1.5}
                  className="h-3 w-3 text-[#0071E3] dark:text-[#2997FF]"
                />
                <span className="hidden sm:inline">
                  Lanjut {SURAHS.find((s) => s.n === recentReads[0].surah)?.l}:{recentReads[0].ayat}
                </span>
                <span className="sm:hidden">Lanjut</span>
              </button>
            ) : recentReads.length > 1 ? (
              <GlassMenu tempo="quick">
                <GlassMenuTrigger
                  aria-label="Lanjut Baca"
                  title="Pilih surah untuk dilanjutkan"
                  className="!h-7.5 !gap-1.5 !border-black/[0.08] !bg-black/[0.03] !px-3 !text-xs !font-medium !text-[#1d1d1f] dark:!border-white/[0.10] dark:!bg-white/[0.05] dark:!text-[#f5f5f7]"
                >
                  <CornerUpLeft
                    strokeWidth={1.6}
                    className="!h-3 !w-3 text-[#0071E3] dark:text-[#2997FF]"
                  />
                  <span className="hidden sm:inline">
                    Lanjut {SURAHS.find((s) => s.n === recentReads[0].surah)?.l}:{recentReads[0].ayat}
                  </span>
                  <span className="sm:hidden">Lanjut</span>
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0071E3]/14 px-1 text-[10px] font-semibold tabular-nums text-[#0071E3] dark:bg-[#2997FF]/20 dark:text-[#64D2FF]">
                    {recentReads.length}
                  </span>
                  <ChevronDown strokeWidth={1.75} className="!h-3 !w-3 opacity-60" />
                </GlassMenuTrigger>

                <GlassMenuContent
                  side="bottom"
                  align="end"
                  sideOffset={8}
                  className="z-[60] max-h-80 min-w-[248px] overflow-y-auto !text-[13px]"
                >
                  <GlassMenuGroup>
                    <GlassMenuLabel className="!py-1.5 text-[11px] font-semibold tracking-wide uppercase opacity-65">
                      Lanjut Baca ({recentReads.length} Surah)
                    </GlassMenuLabel>
                  </GlassMenuGroup>
                  <GlassMenuSeparator />
                  {recentReads.map((item, idx) => {
                    const meta = SURAHS.find((s) => s.n === item.surah);
                    return (
                      <GlassMenuItem
                        key={item.surah}
                        onSelect={() => openSurah(item.surah, item.ayat)}
                        className="justify-between gap-3"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-black/[0.06] text-[10px] font-semibold tabular-nums dark:bg-white/[0.10]">
                            {item.surah}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 truncate text-xs font-semibold">
                              <span className="truncate">{meta?.l || `Surah ${item.surah}`}</span>
                              {idx === 0 && (
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0071E3] dark:bg-[#2997FF]" />
                              )}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 text-[11px] font-medium tabular-nums text-[#0071E3] dark:text-[#64D2FF]">
                          Ayat {item.ayat}
                          {meta ? `/${meta.ay}` : ""}
                        </span>
                      </GlassMenuItem>
                    );
                  })}
                </GlassMenuContent>
              </GlassMenu>
            ) : null}

            <div
              onClick={() => changeTheme(!dark)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") changeTheme(!dark);
              }}
              title="Ganti tampilan"
              className="inline-flex cursor-pointer items-center gap-0.5 rounded-full border border-black/[0.08] bg-black/[0.04] p-0.5 dark:border-white/[0.10] dark:bg-white/[0.06]"
            >
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  changeTheme(false);
                }}
                className={`flex h-6 w-6 items-center justify-center rounded-full transition-all ${
                  !dark
                    ? "bg-white text-[#1d1d1f] shadow-2xs"
                    : "text-[#86868b] hover:text-[#f5f5f7]"
                }`}
              >
                <Sun strokeWidth={1.5} className="h-3.5 w-3.5" />
              </span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  changeTheme(true);
                }}
                className={`flex h-6 w-6 items-center justify-center rounded-full transition-all ${
                  dark
                    ? "bg-[#2c2c2e] text-white shadow-2xs"
                    : "text-[#6e6e73] hover:text-[#1d1d1f]"
                }`}
              >
                <Moon strokeWidth={1.5} className="h-3.5 w-3.5" />
              </span>
            </div>

            <GlassMenu tempo="quick">
              <GlassMenuTrigger
                aria-label={user ? user.email : "Akun"}
                title={user ? user.email : "Akun"}
                className="!h-8 !w-8 !p-0 overflow-hidden !border-black/[0.08] !bg-black/[0.03] !text-xs !font-medium !text-[#1d1d1f] dark:!border-white/[0.10] dark:!bg-white/[0.05] dark:!text-[#f5f5f7]"
              >
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : user ? (
                  <span>{user.name.slice(0, 1).toUpperCase()}</span>
                ) : (
                  <User strokeWidth={1.5} className="h-3.5 w-3.5" />
                )}
              </GlassMenuTrigger>

              <GlassMenuContent
                side="bottom"
                align="end"
                sideOffset={8}
                className="z-[60] min-w-[232px] !text-[13px]"
              >
                {user ? (
                  <>
                    <GlassMenuGroup>
                      <GlassMenuLabel className="!py-2">
                        <div className="truncate text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                          {user.name}
                        </div>
                        <div className="truncate text-[11px] font-normal text-emerald-600 dark:text-emerald-400">
                          ✓ {user.email}
                        </div>
                      </GlassMenuLabel>
                    </GlassMenuGroup>
                    <GlassMenuSeparator />
                    <GlassMenuItem
                      onSelect={() => {
                        setMainView("profile");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      <LayoutGrid strokeWidth={1.6} className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                      Activity & Statistik
                    </GlassMenuItem>
                    <GlassMenuSeparator />
                    <GlassMenuItem
                      destructive
                      onSelect={async () => {
                        await authSignOut(user);
                        setUser(null);
                        showToast("Berhasil logout");
                      }}
                    >
                      <LogOut strokeWidth={1.6} className="h-4 w-4" />
                      Logout
                    </GlassMenuItem>
                  </>
                ) : (
                  <>
                    <GlassMenuGroup>
                      <GlassMenuLabel className="!py-2">
                        <div className="text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                          Sinkronisasi Cloud
                        </div>
                        <div className="mt-0.5 text-[11px] font-normal text-[#86868b]">
                          Simpan progres, bookmark & streak
                        </div>
                      </GlassMenuLabel>
                    </GlassMenuGroup>
                    <GlassMenuSeparator />
                    <GlassMenuItem onSelect={authSignInGoogle}>
                      <LogIn strokeWidth={1.6} className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                      Lanjutkan dengan Google
                    </GlassMenuItem>
                  </>
                )}
              </GlassMenuContent>
            </GlassMenu>

            <button
              type="button"
              onClick={() => setHelpModalOpen(true)}
              title="Panduan"
              className="inline-flex h-7.5 w-7.5 items-center justify-center rounded-full border border-black/[0.08] bg-black/[0.03] text-[#1d1d1f] transition hover:bg-black/[0.06] dark:border-white/[0.10] dark:bg-white/[0.05] dark:text-[#f5f5f7] dark:hover:bg-white/[0.10]"
            >
              <HelpCircle strokeWidth={1.5} className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </nav>

      {/* DESKTOP RIGHT SIDEBAR */}
      <aside className="fixed top-16 right-4 bottom-4 z-30 hidden w-80 lg:block">
        <GlassCard tint={dark ? 0.65 : 0.82} blur={3.5} className="h-full rounded-[26px] p-4">
          {sidebarInner}
        </GlassCard>
      </aside>

      {/* MOBILE FLOATING SIDEBAR TRIGGER */}
      <button
        type="button"
        onClick={() => setMobileSidebarOpen((v) => !v)}
        aria-label="Buka navigasi surah"
        title="Navigasi Surah"
        className={`fixed right-4 z-40 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.14] bg-[#1d1d1f]/90 text-white shadow-xl backdrop-blur-xl transition-all active:scale-95 lg:hidden ${
          playerVisible ? "bottom-40 sm:bottom-26" : "bottom-6"
        }`}
      >
        <div className="flex flex-col gap-1">
          <span className="h-0.5 w-4 rounded-full bg-current" />
          <span className="h-0.5 w-4 rounded-full bg-current" />
          <span className="h-0.5 w-4 rounded-full bg-current" />
        </div>
      </button>

      {/* MOBILE SLIDE-OVER SIDEBAR */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-xs dark:bg-black/55"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 h-full w-full max-w-sm p-3">
            <GlassCard
              tint={dark ? 0.85 : 0.94}
              blur={4}
              optics={
                dark
                  ? undefined
                  : {
                      tintColor: "#ffffff",
                      borderColor: "#000000",
                      borderAlpha: 0.08,
                      borderWidth: 1,
                    }
              }
              className="flex h-full flex-col overflow-hidden rounded-[26px] bg-white/95 p-4 dark:bg-transparent"
            >
              <div className="mb-2 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="rounded-full p-1.5 text-[#86868b] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X strokeWidth={1.5} className="h-4 w-4" />
                </button>
              </div>
              <div className="min-h-0 flex-1">{sidebarInner}</div>
            </GlassCard>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <main
        className={`mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 lg:pr-[22rem] ${
          playerVisible ? "pb-48" : "pb-28"
        }`}
      >
        {mainView === "profile" ? (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <GlassButton size="sm" onClick={() => setMainView("reader")}>
                <span className="inline-flex items-center gap-1.5">
                  <ChevronLeft strokeWidth={1.5} className="h-3.5 w-3.5" />
                  Kembali ke Mushaf
                </span>
              </GlassButton>
            </div>
            <ProfileView
              dark={dark}
              user={user}
              onSignIn={authSignInGoogle}
              onSignOut={async () => {
                await authSignOut(user);
                setUser(null);
                showToast("Berhasil logout");
              }}
              onOpenSurah={(sNum) => openSurah(sNum, 1)}
              onResetComplete={() => {
                setBookmarks([]);
                setLastRead({ surah: null, ayat: null });
                setRecentReads([]);
                setReadAyatSet(new Set());
                showToast("Semua progress berhasil direset ke default");
              }}
            />
          </div>
        ) : !currentSurahMeta ? (
          <div className="flex min-h-[calc(100vh-7.5rem)] flex-col items-center justify-center px-4 py-12 text-center">
            <div className="w-full max-w-2xl">

              <h1 className="apple-hero-title mt-4 text-5xl font-bold tracking-[-0.04em] sm:text-7xl">
                Quran Digital
              </h1>

              <p className="mx-auto mt-3.5 max-w-md text-sm font-normal tracking-tight text-[#86868b] sm:text-base">
                Every ayat counts. 114 Surah · 30 Juz · 6.236 Ayat.
              </p>

              <div className="mt-9 flex justify-center">
                <GlassActionButton
                  size="lg"
                  material="tinted"
                  className="bg-[#0071E3] text-white"
                  pendingLabel="Membuka…"
                  successLabel="Al-Fatihah"
                  onAction={() => new Promise((r) => setTimeout(r, 900))}
                  sweep={{
                    from: "center",
                    colors: ["#0071E3", "#2997FF", "#0A84FF", "#64D2FF"],
                    change: () => {
                      flushSync(() => {
                        openSurah(1, 1);
                      });
                    },
                  }}
                >
                  Mulai Al-Fatihah
                </GlassActionButton>
              </div>
            </div>
          </div>
        ) : (
          /* SURAH READER VIEW */
          <div className="space-y-4">
            <div className="sticky top-14 z-30">
              <GlassCard
                tint={dark ? 0.72 : 0.86}
                blur={3.5}
                className="overflow-hidden rounded-2xl shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                      {currentSurahMeta.l}
                    </span>
                    <span className="text-[#86868b]">·</span>
                    <span className="text-xs text-[#86868b]">
                      {activeJuzNum ? `Juz ${activeJuzNum} · ` : ""}
                      {currentSurahMeta.ay} Ayat · {currentSurahMeta.t}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <GlassButtonGroup size="sm">
                      <GlassButtonGroupItem
                        onClick={() => setShowTerjemah((v) => !v)}
                        className={
                          showTerjemah
                            ? "bg-[#0071E3]/12 font-semibold text-[#0071E3] dark:bg-[#2997FF]/15 dark:text-[#2997FF]"
                            : ""
                        }
                      >
                        Terjemah
                      </GlassButtonGroupItem>
                      <GlassButtonGroupItem
                        onClick={() => setShowLatin((v) => !v)}
                        className={
                          showLatin
                            ? "bg-[#0071E3]/12 font-semibold text-[#0071E3] dark:bg-[#2997FF]/15 dark:text-[#2997FF]"
                            : ""
                        }
                      >
                        Latin
                      </GlassButtonGroupItem>
                      <GlassButtonGroupItem
                        onClick={() => setShowTajwid((v) => !v)}
                        className={
                          showTajwid
                            ? "bg-[#0071E3]/12 font-semibold text-[#0071E3] dark:bg-[#2997FF]/15 dark:text-[#2997FF]"
                            : ""
                        }
                      >
                        Tajwid
                      </GlassButtonGroupItem>
                    </GlassButtonGroup>

                    <GlassButton
                      size="sm"
                      material="tinted"
                      className="bg-[#0071E3] text-white"
                      onClick={() => playSpecificAyat(1)}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Play strokeWidth={1.75} className="h-3 w-3 fill-current" />
                        Play
                      </span>
                    </GlassButton>
                  </div>
                </div>

                {showTajwid && (
                  <div className="border-t border-black/[0.06] dark:border-white/[0.08]">
                    {showTajwidLegend && (
                      <div className="apple-scrollbar grid max-h-48 gap-2 overflow-y-auto px-4 pt-3 pb-2 sm:max-h-none sm:grid-cols-2 lg:grid-cols-3">
                        {Object.entries(TAJWEED_MAP).map(([key, rule]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setActiveTajwidRule({ key, ...rule })}
                            className="flex items-center gap-2 rounded-xl p-1.5 text-left text-xs transition hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                          >
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: rule.color }}
                            />
                            <span className="truncate font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                              {rule.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowTajwidLegend((v) => !v)}
                      className="flex w-full items-center justify-center gap-1.5 py-1.5 text-[11px] font-medium text-[#86868b] transition hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7]"
                    >
                      <span>Panduan Warna Tajwid</span>
                      <ChevronDown
                        strokeWidth={1.5}
                        className={`h-3 w-3 transition-transform ${
                          showTajwidLegend ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>
                )}

                <div className="h-0.5 w-full bg-black/[0.04] dark:bg-white/[0.06]">
                  <div
                    style={{ width: `${surahProgressPct}%` }}
                    className="h-full bg-[#0071E3] transition-all duration-300 dark:bg-[#2997FF]"
                  />
                </div>
              </GlassCard>
            </div>

            <div className="rounded-[24px] border border-black/[0.06] bg-white px-6 py-7 text-center dark:border-white/[0.08] dark:bg-[#161617]">
              <div className="font-mushaf text-3xl text-[#1d1d1f] dark:text-[#f5f5f7]">
                {currentSurahMeta.a}
              </div>
              <div className="mt-1.5 text-lg font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                {currentSurahMeta.l}
              </div>
              <div className="mt-0.5 text-xs text-[#86868b]">
                {currentSurahMeta.t} · {currentSurahMeta.ay} Ayat
              </div>
              {currentSurahMeta.n !== 1 && currentSurahMeta.n !== 9 && (
                <div className="mt-5 border-t border-black/[0.06] pt-5 font-mushaf text-2xl text-[#1d1d1f] dark:border-white/[0.08] dark:text-[#f5f5f7]">
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
                </div>
              )}
            </div>

            {loadingSurah ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((sk) => (
                  <div
                    key={sk}
                    className="h-36 animate-pulse rounded-[22px] border border-black/[0.06] bg-white dark:border-white/[0.08] dark:bg-[#161617]"
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {ayahs.map((ayah) => {
                  const isRead = readAyatSet.has(ayah.numberInSurah);
                  const isBookmarked = bookmarks.some(
                    (b) => b.surah === currentSurahMeta.n && b.ayat === ayah.numberInSurah
                  );
                  const isCurrentlyPlaying =
                    playingAyatNum === ayah.numberInSurah && isPlaying;

                  return (
                    <article
                      key={ayah.numberInSurah}
                      id={`ayat-card-${ayah.numberInSurah}`}
                      onDoubleClick={() => handleMarkRead(ayah.numberInSurah)}
                      title="Double-tap untuk menandai ayat sudah dibaca"
                      className={`relative overflow-hidden rounded-[22px] border p-5 transition-colors sm:p-6 ${
                        isCurrentlyPlaying
                          ? "border-[#0071E3]/45 bg-white shadow-[0_6px_24px_rgba(0,113,227,0.08)] dark:border-[#2997FF]/50 dark:bg-[#161617] dark:shadow-none"
                          : isRead
                          ? "border-emerald-500/35 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:bg-[#161617] dark:shadow-none"
                          : "border-black/[0.07] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:border-black/[0.12] dark:border-white/[0.08] dark:bg-[#161617] dark:shadow-none dark:hover:bg-[#1c1c1e]"
                      }`}
                    >
                      {(isRead || isCurrentlyPlaying) && (
                        <span
                          aria-hidden="true"
                          className={`absolute inset-y-0 left-0 w-1 ${
                            isCurrentlyPlaying
                              ? "bg-[#0071E3] dark:bg-[#2997FF]"
                              : "bg-emerald-500"
                          }`}
                        />
                      )}

                      <div className="mb-4 flex items-center justify-between gap-2">
                        <span className="inline-flex h-7 items-center rounded-full border border-black/10 bg-black/[0.03] px-2.5 text-[11px] font-medium tabular-nums text-zinc-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400">
                          {currentSurahMeta.n}:{ayah.numberInSurah}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => playSpecificAyat(ayah.numberInSurah)}
                            title="Putar audio"
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                              isCurrentlyPlaying
                                ? "border-[#0071E3] bg-[#0071E3] text-white dark:border-[#2997FF] dark:bg-[#2997FF]"
                                : "border-black/[0.08] text-[#6e6e73] hover:bg-black/[0.04] hover:text-[#1d1d1f] dark:border-white/[0.10] dark:text-[#86868b] dark:hover:bg-white/[0.08] dark:hover:text-white"
                            }`}
                          >
                            <Play strokeWidth={1.5} className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setShareAyatData({
                                surahName: currentSurahMeta.l,
                                surahNum: currentSurahMeta.n,
                                ayatNum: ayah.numberInSurah,
                                arabicText: ayah.arabic,
                                translationText: ayah.translation,
                              })
                            }
                            title="Bagikan ayat"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] text-[#6e6e73] transition hover:bg-black/[0.04] hover:text-[#1d1d1f] dark:border-white/[0.10] dark:text-[#86868b] dark:hover:bg-white/[0.08] dark:hover:text-white"
                          >
                            <Share2 strokeWidth={1.5} className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleBookmark(ayah.numberInSurah)}
                            title="Bookmark ayat"
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                              isBookmarked
                                ? "border-[#0071E3]/40 bg-[#0071E3]/10 text-[#0071E3] dark:border-[#2997FF]/40 dark:bg-[#2997FF]/15 dark:text-[#2997FF]"
                                : "border-black/[0.08] text-[#6e6e73] hover:bg-black/[0.04] hover:text-[#1d1d1f] dark:border-white/[0.10] dark:text-[#86868b] dark:hover:bg-white/[0.08] dark:hover:text-white"
                            }`}
                          >
                            <Bookmark
                              strokeWidth={1.5}
                              className={`h-3.5 w-3.5 ${isBookmarked ? "fill-current" : ""}`}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleMarkRead(ayah.numberInSurah)}
                            title={isRead ? "Ayat sudah dibaca" : "Tandai ayat sudah dibaca"}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                              isRead
                                ? "border-emerald-500 bg-emerald-500 text-white"
                                : "border-black/[0.08] text-[#6e6e73] hover:bg-black/[0.04] hover:text-[#1d1d1f] dark:border-white/[0.10] dark:text-[#86868b] dark:hover:bg-white/[0.08] dark:hover:text-white"
                            }`}
                          >
                            <Check strokeWidth={1.75} className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {ayah.words && ayah.words.length > 0 ? (
                        <div
                          onClick={showTajwid ? handleArabicClick : undefined}
                          className="font-mushaf text-right text-[25px] leading-[2.3] text-[#1d1d1f] sm:text-[30px] sm:leading-[2.35] dark:text-[#f5f5f7]"
                        >
                          {ayah.words.map((w) => {
                            const isActiveWord =
                              isCurrentlyPlaying && activeWordPos === w.position;
                            return (
                              <React.Fragment key={w.position}>
                                {showTajwid ? (
                                  <span
                                    className={`inline rounded-xl transition-all duration-150 ${
                                      isActiveWord
                                        ? "bg-[#0071E3]/16 px-1.5 py-0.5 shadow-[0_0_18px_rgba(0,113,227,0.18)] ring-1 ring-[#0071E3]/30 dark:bg-[#2997FF]/22 dark:shadow-[0_0_20px_rgba(41,151,255,0.22)] dark:ring-[#2997FF]/40"
                                        : "px-0.5"
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: w.tajweedHtml }}
                                  />
                                ) : (
                                  <span
                                    className={`inline rounded-xl transition-all duration-150 ${
                                      isActiveWord
                                        ? "bg-[#0071E3]/16 px-1.5 py-0.5 text-[#0071E3] shadow-[0_0_18px_rgba(0,113,227,0.18)] ring-1 ring-[#0071E3]/30 dark:bg-[#2997FF]/22 dark:text-[#64D2FF] dark:shadow-[0_0_20px_rgba(41,151,255,0.22)] dark:ring-[#2997FF]/40"
                                        : "px-0.5"
                                    }`}
                                  >
                                    {w.text}
                                  </span>
                                )}{" "}
                              </React.Fragment>
                            );
                          })}
                          <span className="text-[0.75em] text-[#0071E3] dark:text-[#2997FF]">
                            ﴿{ayah.numberInSurah.toLocaleString("ar-EG")}﴾
                          </span>
                        </div>
                      ) : showTajwid ? (
                        <div
                          onClick={handleArabicClick}
                          className="font-mushaf text-right text-[25px] leading-[2.3] text-[#1d1d1f] sm:text-[30px] sm:leading-[2.35] dark:text-[#f5f5f7]"
                          dangerouslySetInnerHTML={{
                            __html: `${ayah.tajweedHtml} <span class="text-[#0071E3] dark:text-[#2997FF] text-[0.75em]">﴿${ayah.numberInSurah.toLocaleString(
                              "ar-EG"
                            )}﴾</span>`,
                          }}
                        />
                      ) : (
                        <div className="font-mushaf text-right text-[25px] leading-[2.3] text-[#1d1d1f] sm:text-[30px] sm:leading-[2.35] dark:text-[#f5f5f7]">
                          {ayah.arabic}{" "}
                          <span className="text-[0.75em] text-[#0071E3] dark:text-[#2997FF]">
                            ﴿{ayah.numberInSurah.toLocaleString("ar-EG")}﴾
                          </span>
                        </div>
                      )}

                      {showLatin && ayah.latin && (
                        <p className="mt-3 text-xs leading-relaxed italic text-[#0071E3] dark:text-[#2997FF]">
                          {ayah.latin}
                        </p>
                      )}

                      {showTerjemah && (
                        <p className="mt-3 text-sm leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                          {ayah.translation}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-2 sm:gap-3">
              <GlassButton
                size="sm"
                className="sm:h-10 sm:px-5 sm:text-sm"
                disabled={currentSurahMeta.n <= 1}
                onClick={() => openSurah(Math.max(1, currentSurahMeta.n - 1), 1)}
              >
                <span className="inline-flex items-center gap-1.5">
                  <ChevronLeft strokeWidth={1.5} className="h-4 w-4" />
                  <span className="hidden sm:inline">Surah Sebelumnya</span>
                  <span className="sm:hidden">Sebelumnya</span>
                </span>
              </GlassButton>

              <GlassButton
                size="sm"
                className="sm:h-10 sm:px-5 sm:text-sm"
                disabled={currentSurahMeta.n >= 114}
                onClick={() => openSurah(Math.min(114, currentSurahMeta.n + 1), 1)}
              >
                <span className="inline-flex items-center gap-1.5">
                  <span className="hidden sm:inline">Surah Berikutnya</span>
                  <span className="sm:hidden">Berikutnya</span>
                  <ChevronRight strokeWidth={1.5} className="h-4 w-4" />
                </span>
              </GlassButton>
            </div>
          </div>
        )}
      </main>

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          title="Kembali ke atas"
          className={`fixed left-4 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-black/[0.08] bg-white/90 text-[#1d1d1f] shadow-lg backdrop-blur-xl transition-all hover:scale-105 sm:left-5 dark:border-white/[0.12] dark:bg-[#1c1c1e]/90 dark:text-[#f5f5f7] ${
            playerVisible ? "bottom-40 sm:bottom-6" : "bottom-6"
          }`}
        >
          <ArrowUp strokeWidth={1.5} className="h-4 w-4" />
        </button>
      )}

      {activeTajwidRule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-xs dark:bg-black/55"
          onClick={() => setActiveTajwidRule(null)}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md">
            <GlassCard
              tint={dark ? 0.8 : 0.94}
              blur={4}
              optics={
                dark
                  ? undefined
                  : {
                      tintColor: "#ffffff",
                      borderColor: "#000000",
                      borderAlpha: 0.08,
                      borderWidth: 1,
                    }
              }
              className="rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{ backgroundColor: activeTajwidRule.color }}
                  />
                  <h3 className="text-base font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                    {activeTajwidRule.label}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTajwidRule(null)}
                  className="rounded-full p-1 text-[#86868b] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X strokeWidth={1.5} className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                {activeTajwidRule.desc}
              </p>
            </GlassCard>
          </div>
        </div>
      )}

      {helpModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-xs dark:bg-black/55"
          onClick={() => setHelpModalOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg">
            <GlassCard
              tint={dark ? 0.82 : 0.94}
              blur={4}
              optics={
                dark
                  ? undefined
                  : {
                      tintColor: "#ffffff",
                      borderColor: "#000000",
                      borderAlpha: 0.08,
                      borderWidth: 1,
                    }
              }
              className="overflow-hidden rounded-3xl bg-white/95 p-6 shadow-2xl dark:bg-transparent"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="text-base font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                  Panduan Penggunaan
                </span>
                <button
                  type="button"
                  onClick={() => setHelpModalOpen(false)}
                  className="rounded-full p-1 text-[#86868b] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X strokeWidth={1.5} className="h-4 w-4" />
                </button>
              </div>

              <div className="apple-scrollbar max-h-[68vh] space-y-4 overflow-x-hidden overflow-y-auto pr-1 text-xs leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                {[
                  {
                    icon: BookOpen,
                    title: "Membaca Mushaf",
                    desc: "Pilih surah dari sidebar kanan. Aktifkan Terjemah, Latin, atau Tajwid dari toolbar atas, lalu tekan Play untuk murottal otomatis per ayat.",
                  },
                  {
                    icon: Search,
                    title: "Pencarian Cepat",
                    desc: "Ketik nama surah (misal baqarah atau mulk), atau langsung lompat ke ayat tertentu dengan format nama surah + nomor ayat seperti baqarah 255 atau 2 255.",
                  },
                  {
                    icon: CheckCircle2,
                    title: "Tandai Ayat Selesai",
                    desc: "Double-tap pada kartu ayat atau ketuk tombol centang di kanan atas ayat untuk mencatat progres baca.",
                  },
                  {
                    icon: CornerUpLeft,
                    title: "Lanjut Baca",
                    desc: "Tombol Lanjut baca di bar atas menyimpan posisi terakhir kamu lintas surah agar bisa langsung dilanjutkan kapan saja.",
                  },
                  {
                    icon: Flame,
                    title: "Streak & Statistik",
                    desc: "Setiap hari membaca dihitung sebagai streak. Lihat heatmap aktivitas dan pencapaian lengkap melalui menu Akun.",
                  },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0071E3]/10 text-[#0071E3] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                      <Icon strokeWidth={1.5} className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <div className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {title}
                      </div>
                      <p className="mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      )}

      <ShareAyatModal
        open={!!shareAyatData}
        dark={dark}
        surahName={shareAyatData?.surahName || ""}
        surahNum={shareAyatData?.surahNum || 1}
        ayatNum={shareAyatData?.ayatNum || 1}
        arabicText={shareAyatData?.arabicText || ""}
        translationText={shareAyatData?.translationText || ""}
        onClose={() => setShareAyatData(null)}
      />

      <AudioPlayerBar
        visible={playerVisible && mainView === "reader" && !!currentSurahMeta}
        dark={dark}
        surahNum={currentSurahNum || 1}
        surahName={currentSurahMeta?.l || ""}
        currentAyat={playingAyatNum || 1}
        totalAyat={currentSurahMeta?.ay || 1}
        isPlaying={isPlaying}
        repeatMode={repeatMode}
        autoNext={autoNext}
        qariId={qariId}
        onTogglePlay={togglePlayPause}
        onPrev={() => playSpecificAyat(Math.max(1, (playingAyatNum || 1) - 1))}
        onNext={() =>
          playSpecificAyat(Math.min(currentSurahMeta?.ay || 1, (playingAyatNum || 1) + 1))
        }
        onChangeRepeatMode={setRepeatMode}
        onToggleAutoNext={() => setAutoNext((a) => !a)}
        onChangeQari={handleChangeQari}
        onStop={stopAudio}
      />

      {toastMsg && (
        <div className="fixed top-15 left-1/2 z-50 -translate-x-1/2">
          <GlassCard
            tint={dark ? 0.82 : 0.92}
            blur={3.5}
            className="rounded-full px-4 py-1.5 text-xs font-medium tracking-tight shadow-lg"
          >
            {toastMsg}
          </GlassCard>
        </div>
      )}
    </div>
  );
}

export default App;
