import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Flame,
  Lock,
  LogIn,
  LogOut,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import { ACHIEVEMENTS, SURAHS } from "../data/quranData";
import {
  type AuthUser,
  loadFullProfileStats,
  localDateStr,
  type ProfileStats,
  resetAllUserProgress,
} from "../lib/supabase";
import {
  GlassActionButton,
  GlassButton,
  GlassCard,
  GlassSlideToConfirm,
  GlassTabs,
} from "./liquid-glass";

interface ProfileViewProps {
  dark: boolean;
  user: AuthUser | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenSurah: (surahNum: number) => void;
  onResetComplete?: () => void;
}

const TOTAL_QURAN_AYAT = 6236;
const MONTH_SHORT_ID = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

function formatDateId(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  if (!y || !m || !d) return ymd;
  return `${d} ${MONTH_SHORT_ID[m - 1] || ""} ${y}`;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  dark,
  user,
  onSignIn,
  onSignOut,
  onOpenSurah,
  onResetComplete,
}) => {
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetNote, setResetNote] = useState<string | null>(null);
  const [surahFilter, setSurahFilter] = useState<"all" | "progress" | "done">("all");
  const [surahQuery, setSurahQuery] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);
  const [hoveredHeat, setHoveredHeat] = useState<{ date: string; count: number } | null>(null);
  const [hoveredBar, setHoveredBar] = useState<{ date: string; count: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const fetchStats = useCallback(async () => {
    if (!user) {
      setStats(null);
      setErrorMsg(null);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await loadFullProfileStats(user);
      setStats(res);
    } catch {
      setErrorMsg("Gagal memuat statistik dari cloud. Periksa koneksi internet kamu.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const todayStr = useMemo(() => localDateStr(), []);

  // Fixed 26-week heatmap anchored so the current week (including today) is ALWAYS the last column
  const { heatmapWeeks, monthLabels } = useMemo(() => {
    const map: Record<string, number> = {};
    (stats?.logs || []).forEach((l) => {
      map[l.log_date] = l.ayat_count || 0;
    });

    const today = new Date();
    const startOfThisWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    startOfThisWeek.setDate(startOfThisWeek.getDate() - startOfThisWeek.getDay());

    const start = new Date(startOfThisWeek);
    start.setDate(start.getDate() - 25 * 7);

    const weeks: Array<Array<{ date: string; count: number; isFuture: boolean; isToday: boolean }>> = [];
    const months: Array<{ colIdx: number; label: string }> = [];
    let lastMonth = -1;

    const cursor = new Date(start);
    for (let w = 0; w < 26; w++) {
      const col: Array<{ date: string; count: number; isFuture: boolean; isToday: boolean }> = [];
      const firstDayMonth = cursor.getMonth();
      if (firstDayMonth !== lastMonth) {
        months.push({ colIdx: w, label: MONTH_SHORT_ID[firstDayMonth] });
        lastMonth = firstDayMonth;
      }
      for (let d = 0; d < 7; d++) {
        const ds = localDateStr(cursor);
        col.push({
          date: ds,
          count: map[ds] || 0,
          isFuture: ds > todayStr,
          isToday: ds === todayStr,
        });
        cursor.setDate(cursor.getDate() + 1);
      }
      weeks.push(col);
    }
    return { heatmapWeeks: weeks, monthLabels: months };
  }, [stats, todayStr]);

  const recent14Days = useMemo(() => {
    const map: Record<string, number> = {};
    (stats?.logs || []).forEach((l) => {
      map[l.log_date] = l.ayat_count || 0;
    });
    const arr: Array<{ date: string; label: string; count: number; isToday: boolean }> = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = localDateStr(d);
      arr.push({
        date: ds,
        label: `${d.getDate()}/${d.getMonth() + 1}`,
        count: map[ds] || 0,
        isToday: ds === todayStr,
      });
    }
    return arr;
  }, [stats, todayStr]);

  const maxBar = useMemo(
    () => Math.max(10, ...recent14Days.map((d) => d.count)),
    [recent14Days]
  );

  const { surahProgressList, completedSurahCount, uniqueAyatRead } = useMemo(() => {
    let doneCount = 0;
    let uniqueCount = 0;
    const list = SURAHS.map((s) => {
      const readCount = Math.min(s.ay, stats?.surahMap[s.n]?.size || 0);
      const pct = Math.min(100, Math.round((readCount / s.ay) * 100));
      if (readCount >= s.ay) doneCount++;
      uniqueCount += readCount;
      return { ...s, readCount, pct };
    });
    return {
      surahProgressList: list,
      completedSurahCount: doneCount,
      uniqueAyatRead: uniqueCount,
    };
  }, [stats]);

  const overallQuranPct = Math.min(
    100,
    Math.round((uniqueAyatRead / TOTAL_QURAN_AYAT) * 1000) / 10
  );

  const filteredSurahs = useMemo(() => {
    const q = surahQuery.trim().toLowerCase();
    return surahProgressList.filter((item) => {
      if (surahFilter === "done" && item.pct < 100) return false;
      if (surahFilter === "progress" && !(item.readCount > 0 && item.pct < 100)) return false;
      if (q) {
        return (
          item.l.toLowerCase().includes(q) ||
          String(item.n) === q ||
          item.t.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [surahProgressList, surahFilter, surahQuery]);

  // HiDPI Liquid Glass Shareable Milestone Card (1440 x 840)
  useEffect(() => {
    if (!shareOpen || !canvasRef.current || !stats || !user) return;
    let cancelled = false;

    const renderMilestoneCard = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // ignore
      }
      if (cancelled || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const w = 1440;
      const h = 840;
      canvas.width = w;
      canvas.height = h;

      // Deep Apple Space Black base
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, "#05070c");
      bgGrad.addColorStop(0.55, "#0b1220");
      bgGrad.addColorStop(1, "#071722");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Ambient studio radial glows
      const g1 = ctx.createRadialGradient(w * 0.85, h * 0.15, 0, w * 0.85, h * 0.15, 760);
      g1.addColorStop(0, "rgba(41, 151, 255, 0.24)");
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(w * 0.15, h * 0.88, 0, w * 0.15, h * 0.88, 680);
      g2.addColorStop(0, "rgba(52, 211, 153, 0.16)");
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      // Inner frosted glass container
      const cx = 56;
      const cy = 56;
      const cw = w - 112;
      const ch = h - 112;
      drawRoundedRectPath(ctx, cx, cy, cw, ch, 44);
      ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.13)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Top specular rim
      ctx.save();
      drawRoundedRectPath(ctx, cx + 1, cy + 1, cw - 2, ch - 2, 43);
      ctx.clip();
      const rim = ctx.createLinearGradient(cx, cy, cx + cw, cy);
      rim.addColorStop(0, "rgba(255,255,255,0)");
      rim.addColorStop(0.5, "rgba(255,255,255,0.32)");
      rim.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = rim;
      ctx.fillRect(cx, cy, cw, 2.5);
      ctx.restore();

      // Top pill badge
      const pillText = "READING MILESTONE  ·  AL-QURAN DIGITAL";
      ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif';
      const pillW = Math.ceil(ctx.measureText(pillText).width) + 56;
      drawRoundedRectPath(ctx, 116, 112, pillW, 48, 24);
      ctx.fillStyle = "rgba(41, 151, 255, 0.15)";
      ctx.fill();
      ctx.strokeStyle = "rgba(41, 151, 255, 0.32)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#64D2FF";
      ctx.textBaseline = "middle";
      ctx.fillText(pillText, 144, 137);

      // User Name
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#F5F5F7";
      ctx.font = '700 62px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif';
      const displayName = user.name.length > 26 ? `${user.name.slice(0, 25)}…` : user.name;
      ctx.fillText(displayName, 116, 242);

      ctx.fillStyle = "#A1A1A6";
      ctx.font = '400 28px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif';
      ctx.fillText(
        `${completedSurahCount}/114 Surah selesai · ${overallQuranPct}% Al-Qur'an · Rekor ${stats.bestStreak} hari`,
        116,
        290
      );

      // 4 Frosted KPI Tiles
      const boxes = [
        { label: "STREAK SAAT INI", val: `${stats.streak} Hari`, accent: "#F59E0B" },
        { label: "TOTAL AYAT", val: stats.totalAyat.toLocaleString("id-ID"), accent: "#2997FF" },
        { label: "HARI AKTIF", val: `${stats.activeDays} Hari`, accent: "#34D399" },
        { label: "KHATAM", val: `${stats.khatamCount}×`, accent: "#A78BFA" },
      ];

      const tileW = 282;
      const tileH = 220;
      const tileGap = 26;
      const startX = 116;
      const startY = 362;

      boxes.forEach((b, idx) => {
        const bx = startX + idx * (tileW + tileGap);
        drawRoundedRectPath(ctx, bx, startY, tileW, tileH, 28);
        ctx.fillStyle = "rgba(255, 255, 255, 0.055)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.11)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Accent dot
        ctx.fillStyle = b.accent;
        ctx.beginPath();
        ctx.arc(bx + 36, startY + 46, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#A1A1A6";
        ctx.font = '600 19px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif';
        ctx.fillText(b.label, bx + 56, startY + 52);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = '700 50px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif';
        ctx.fillText(b.val, bx + 30, startY + 150);
      });

      // Quote + Brand Footer
      ctx.fillStyle = "rgba(245, 245, 247, 0.72)";
      ctx.font = 'italic 26px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif';
      ctx.fillText(
        "“Sebaik-baik kalian adalah yang mempelajari Al-Qur'an dan mengajarkannya.”",
        116,
        674
      );

      ctx.fillStyle = "rgba(245, 245, 247, 0.45)";
      ctx.font = '500 24px "Noto Sans Sundanese", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif';
      ctx.fillText("ᮙᮥᮀ  ·  quran.mungxbt.site", 116, 730);
    };

    renderMilestoneCard();

    return () => {
      cancelled = true;
    };
  }, [shareOpen, stats, user, completedSurahCount, overallQuranPct]);

  const downloadSharePng = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `tilawah-stats-${localDateStr()}.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const copySharePng = async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current?.toBlob(resolve, "image/png")
      );
      if (blob && typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopiedCard(true);
        window.setTimeout(() => setCopiedCard(false), 2000);
      }
    } catch {
      // ignore
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <GlassCard
          tint={dark ? 0.58 : 0.78}
          blur={3.5}
          className="rounded-[28px] p-8 text-center shadow-xl"
        >
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#0071E3]/20 bg-[#0071E3]/12 text-[#0071E3] dark:border-[#2997FF]/25 dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
            <Trophy strokeWidth={1.6} className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
            Activity & Statistik Tilawah
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
            Masuk dengan akun Google untuk menyinkronkan jejak ayat yang sudah dibaca, streak
            harian, heatmap 26 pekan, dan pencapaian khatam lintas perangkat.
          </p>
          <div className="mt-7 flex justify-center">
            <GlassActionButton
              size="lg"
              material="tinted"
              className="bg-[#0071E3] text-white"
              pendingLabel="Mengarahkan…"
              successLabel="Siap"
              sweep={{
                from: "center",
                colors: ["#0071E3", "#2997FF", "#0A84FF", "#64D2FF"],
                change: () => {
                  window.setTimeout(onSignIn, 900);
                },
              }}
              onAction={async () => {
                await new Promise((r) => setTimeout(r, 1100));
              }}
            >
              <span className="inline-flex items-center gap-2">
                <LogIn strokeWidth={1.75} className="h-4 w-4" />
                Masuk dengan Google
              </span>
            </GlassActionButton>
          </div>
        </GlassCard>
      </div>
    );
  }

  const totalSeconds = stats ? stats.totalSeconds || stats.totalAyat * 25 : 0;
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const formattedDuration = hrs > 0 ? `${hrs}j ${mins}m` : `${mins}m`;

  const ringRadius = 24;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - overallQuranPct / 100);

  return (
    <div className="space-y-5 pb-20">
      {/* Header Profile & Streak Hero Card */}
      <GlassCard
        tint={dark ? 0.58 : 0.8}
        blur={3.5}
        className="rounded-[28px] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-14 w-14 shrink-0 rounded-2xl border border-black/10 object-cover shadow-md dark:border-white/20"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0071E3] to-[#2997FF] text-xl font-bold text-white shadow-md">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                  {user.name}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300">
                  ✓ Tersinkron Cloud
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-[#6e6e73] dark:text-[#a1a1a6]">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <GlassButton
              size="sm"
              onClick={fetchStats}
              disabled={loading}
              aria-label="Segarkan statistik"
              title="Segarkan statistik"
            >
              <RefreshCw
                strokeWidth={1.6}
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
            </GlassButton>
            <GlassButton size="sm" onClick={() => setShareOpen((v) => !v)}>
              <span className="inline-flex items-center gap-1.5">
                <Share2 strokeWidth={1.6} className="h-3.5 w-3.5" />
                Kartu Share
              </span>
            </GlassButton>
            <GlassButton size="sm" onClick={onSignOut}>
              <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                <LogOut strokeWidth={1.6} className="h-3.5 w-3.5" />
                Keluar
              </span>
            </GlassButton>
          </div>
        </div>

        {/* Integrated Streak & Overall Khatam Ring Strip */}
        {stats && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/[0.08] px-4 py-3.5 dark:border-amber-400/20 dark:bg-amber-500/[0.10]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-300">
                  <Flame strokeWidth={1.75} className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                    {stats.streak} Hari Berturut-turut
                  </div>
                  <div className="mt-0.5 text-xs text-[#6e6e73] dark:text-[#a1a1a6]">
                    Rekor terbaik: <span className="font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">{stats.bestStreak} hari</span>
                  </div>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center rounded-full border border-amber-500/25 bg-amber-500/12 px-2.5 py-1 text-[11px] font-medium tabular-nums text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-200">
                7 Hari: {stats.weekAyat.toLocaleString("id-ID")} ayat
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#0071E3]/20 bg-[#0071E3]/[0.06] px-4 py-3.5 dark:border-[#2997FF]/20 dark:bg-[#2997FF]/[0.09]">
              <div className="flex items-center gap-3.5">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                  <svg className="h-14 w-14 -rotate-90" viewBox="0 0 60 60">
                    <circle
                      cx="30"
                      cy="30"
                      r={ringRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5"
                      className="text-black/[0.08] dark:text-white/[0.10]"
                    />
                    <circle
                      cx="30"
                      cy="30"
                      r={ringRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringOffset}
                      className="text-[#0071E3] transition-all duration-700 dark:text-[#2997FF]"
                    />
                  </svg>
                  <span className="absolute text-[11px] font-bold tabular-nums text-[#1d1d1f] dark:text-[#f5f5f7]">
                    {Math.round(overallQuranPct)}%
                  </span>
                </div>
                <div>
                  <div className="text-sm font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                    Progres Mushaf
                  </div>
                  <div className="mt-0.5 text-xs tabular-nums text-[#6e6e73] dark:text-[#a1a1a6]">
                    {uniqueAyatRead.toLocaleString("id-ID")} / {TOTAL_QURAN_AYAT.toLocaleString("id-ID")} ayat · {completedSurahCount}/114 surah
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </GlassCard>

      {/* Optional Share Milestone Card Drawer */}
      {shareOpen && stats && (
        <GlassCard
          tint={dark ? 0.62 : 0.84}
          blur={3.5}
          className="rounded-[28px] p-5 sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                Kartu Pencapaian Tilawah (HD)
              </h3>
              <p className="text-[11px] text-[#86868b]">
                Siap dibagikan ke Instagram, X, atau WhatsApp
              </p>
            </div>
            <div className="flex items-center gap-2">
              <GlassButton size="sm" onClick={copySharePng}>
                <span className="inline-flex items-center gap-1.5">
                  {copiedCard ? (
                    <>
                      <Check strokeWidth={1.75} className="h-3.5 w-3.5 text-emerald-500" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy strokeWidth={1.6} className="h-3.5 w-3.5" />
                      Salin
                    </>
                  )}
                </span>
              </GlassButton>
              <GlassButton
                size="sm"
                material="tinted"
                className="bg-[#0071E3] text-white"
                onClick={downloadSharePng}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Download strokeWidth={1.75} className="h-3.5 w-3.5" />
                  Unduh PNG
                </span>
              </GlassButton>
            </div>
          </div>
          <div className="flex justify-center overflow-hidden rounded-2xl bg-black/[0.04] p-3 dark:bg-black/30">
            <canvas
              ref={canvasRef}
              className="max-h-[420px] max-w-full rounded-2xl shadow-2xl ring-1 ring-black/10 dark:ring-white/15"
            />
          </div>
        </GlassCard>
      )}

      {/* Error State */}
      {errorMsg && (
        <GlassCard
          tint={dark ? 0.58 : 0.8}
          blur={3}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/25 p-4"
        >
          <div className="flex items-center gap-2.5 text-xs text-rose-600 dark:text-rose-400">
            <AlertCircle strokeWidth={1.75} className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <GlassButton size="sm" onClick={fetchStats}>
            Coba Lagi
          </GlassButton>
        </GlassCard>
      )}

      {/* Loading Skeleton */}
      {loading && !stats ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <GlassCard
                key={i}
                tint={dark ? 0.48 : 0.72}
                blur={3}
                className="h-28 animate-pulse rounded-[22px] p-4"
              />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <GlassCard tint={dark ? 0.48 : 0.72} blur={3} className="h-56 animate-pulse rounded-[26px]" />
            <GlassCard tint={dark ? 0.48 : 0.72} blur={3} className="h-56 animate-pulse rounded-[26px]" />
          </div>
        </div>
      ) : (
        stats && (
          <>
            {/* 4 Hero KPI Liquid Glass Cards */}
            <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
              <GlassCard tint={dark ? 0.54 : 0.76} blur={3} className="rounded-[22px] p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#0071E3]/12 text-[#0071E3] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                    <BookOpen strokeWidth={1.75} className="h-3.5 w-3.5" />
                  </span>
                  Total Ayat
                </div>
                <div className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[#1d1d1f] sm:text-3xl dark:text-[#f5f5f7]">
                  {stats.totalAyat.toLocaleString("id-ID")}
                </div>
                <div className="mt-1 text-[11px] text-[#86868b]">
                  Rata-rata {stats.avgDay} ayat/hari
                </div>
              </GlassCard>

              <GlassCard tint={dark ? 0.54 : 0.76} blur={3} className="rounded-[22px] p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/12 text-indigo-500 dark:bg-indigo-400/15 dark:text-indigo-400">
                    <Clock strokeWidth={1.75} className="h-3.5 w-3.5" />
                  </span>
                  Estimasi Durasi
                </div>
                <div className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[#1d1d1f] sm:text-3xl dark:text-[#f5f5f7]">
                  {formattedDuration}
                </div>
                <div className="mt-1 text-[11px] text-[#86868b]">
                  30 hari: {stats.monthAyat.toLocaleString("id-ID")} ayat
                </div>
              </GlassCard>

              <GlassCard tint={dark ? 0.54 : 0.76} blur={3} className="rounded-[22px] p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400">
                    <Calendar strokeWidth={1.75} className="h-3.5 w-3.5" />
                  </span>
                  Hari Aktif
                </div>
                <div className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[#1d1d1f] sm:text-3xl dark:text-[#f5f5f7]">
                  {stats.activeDays}
                </div>
                <div className="mt-1 text-[11px] text-[#86868b]">
                  Hari tilawah tercatat
                </div>
              </GlassCard>

              <GlassCard tint={dark ? 0.54 : 0.76} blur={3} className="rounded-[22px] p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400">
                    <Sparkles strokeWidth={1.75} className="h-3.5 w-3.5" />
                  </span>
                  Khatam
                </div>
                <div className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[#1d1d1f] sm:text-3xl dark:text-[#f5f5f7]">
                  {stats.khatamCount}×
                </div>
                <div className="mt-1 text-[11px] text-[#86868b]">
                  {completedSurahCount} surah tuntas 100%
                </div>
              </GlassCard>
            </div>

            {/* Heatmap + 14-Day Bar Chart */}
            <div className="grid gap-4 lg:grid-cols-2">
              {/* 26-Week Heatmap */}
              <GlassCard tint={dark ? 0.54 : 0.76} blur={3.5} className="min-w-0 rounded-[26px] p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                      Aktivitas Tilawah
                    </h3>
                    <p className="text-[11px] text-[#86868b]">26 pekan terakhir</p>
                  </div>
                  <span className="rounded-full border border-black/[0.06] bg-black/[0.03] px-2.5 py-1 text-[11px] font-medium tabular-nums text-[#6e6e73] dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-[#a1a1a6]">
                    {hoveredHeat
                      ? `${formatDateId(hoveredHeat.date)} · ${hoveredHeat.count} ayat`
                      : "Arahkan ke kotak"}
                  </span>
                </div>

                <div className="apple-scrollbar overflow-x-auto pb-2">
                  <div className="inline-flex flex-col gap-1.5">
                    {/* Month labels row */}
                    <div className="relative ml-7 h-3.5 text-[10px] font-medium text-[#86868b]">
                      {monthLabels.map((m) => (
                        <span
                          key={`${m.colIdx}-${m.label}`}
                          style={{ left: `${m.colIdx * 16}px` }}
                          className="absolute top-0 whitespace-nowrap"
                        >
                          {m.label}
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-1.5">
                      {/* Day labels */}
                      <div className="flex w-5 flex-col justify-between py-0.5 text-[9px] text-[#86868b]">
                        <span>Min</span>
                        <span>Rab</span>
                        <span>Sab</span>
                      </div>

                      {/* Grid */}
                      <div className="inline-flex gap-1">
                        {heatmapWeeks.map((week, wIdx) => (
                          <div key={wIdx} className="flex flex-col gap-1">
                            {week.map((day) => {
                              if (day.isFuture) {
                                return (
                                  <span
                                    key={day.date}
                                    className="h-3 w-3 rounded-[3.5px] opacity-0"
                                  />
                                );
                              }
                              let bg = "bg-black/[0.06] dark:bg-white/[0.07]";
                              if (day.count >= 40) bg = "bg-emerald-500";
                              else if (day.count >= 20) bg = "bg-emerald-500/75";
                              else if (day.count >= 5) bg = "bg-emerald-500/45";
                              else if (day.count > 0) bg = "bg-emerald-500/25";
                              return (
                                <button
                                  key={day.date}
                                  type="button"
                                  onMouseEnter={() => setHoveredHeat({ date: day.date, count: day.count })}
                                  onFocus={() => setHoveredHeat({ date: day.date, count: day.count })}
                                  onMouseLeave={() => setHoveredHeat(null)}
                                  aria-label={`${formatDateId(day.date)}: ${day.count} ayat`}
                                  className={`h-3 w-3 rounded-[3.5px] transition-transform hover:scale-125 ${bg} ${
                                    day.isToday
                                      ? "ring-1.5 ring-[#0071E3] ring-offset-1 ring-offset-transparent dark:ring-[#2997FF]"
                                      : ""
                                  }`}
                                />
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-end gap-1.5 text-[10px] text-[#86868b]">
                  <span>Sedikit</span>
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-black/[0.06] dark:bg-white/[0.07]" />
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-500/25" />
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-500/45" />
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-500/75" />
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-500" />
                  <span>Banyak</span>
                </div>
              </GlassCard>

              {/* Fixed 14-Day Bar Chart */}
              <GlassCard tint={dark ? 0.54 : 0.76} blur={3.5} className="min-w-0 rounded-[26px] p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                      Grafik 14 Hari Terakhir
                    </h3>
                    <p className="text-[11px] text-[#86868b]">Jumlah ayat dibaca per hari</p>
                  </div>
                  <span className="rounded-full border border-black/[0.06] bg-black/[0.03] px-2.5 py-1 text-[11px] font-medium tabular-nums text-[#6e6e73] dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-[#a1a1a6]">
                    {hoveredBar
                      ? `${formatDateId(hoveredBar.date)} · ${hoveredBar.count} ayat`
                      : `Puncak: ${Math.max(0, ...recent14Days.map((d) => d.count))} ayat`}
                  </span>
                </div>

                <div className="flex h-36 items-end gap-1.5 border-b border-black/[0.06] pt-2 pb-1 dark:border-white/[0.08]">
                  {recent14Days.map((d) => {
                    const pct = d.count > 0 ? Math.max(10, Math.round((d.count / maxBar) * 100)) : 5;
                    const active = hoveredBar?.date === d.date;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        onMouseEnter={() => setHoveredBar({ date: d.date, count: d.count })}
                        onFocus={() => setHoveredBar({ date: d.date, count: d.count })}
                        onMouseLeave={() => setHoveredBar(null)}
                        aria-label={`${formatDateId(d.date)}: ${d.count} ayat`}
                        className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5 outline-none"
                      >
                        <div className="flex w-full flex-1 items-end">
                          <div
                            style={{ height: `${pct}%` }}
                            className={`w-full rounded-t-lg transition-all duration-300 ${
                              d.count > 0
                                ? d.isToday
                                  ? "bg-gradient-to-t from-[#0071E3] to-[#64D2FF] shadow-xs"
                                  : active
                                  ? "bg-gradient-to-t from-[#0071E3] to-[#2997FF]"
                                  : "bg-gradient-to-t from-[#0071E3]/80 to-[#2997FF]/80 group-hover:from-[#0071E3] group-hover:to-[#64D2FF]"
                                : "bg-black/[0.06] group-hover:bg-black/[0.12] dark:bg-white/[0.08] dark:group-hover:bg-white/[0.16]"
                            }`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1.5 flex gap-1.5">
                  {recent14Days.map((d, idx) => (
                    <span
                      key={d.date}
                      className={`flex-1 text-center text-[9px] tabular-nums ${
                        d.isToday
                          ? "font-semibold text-[#0071E3] dark:text-[#2997FF]"
                          : idx % 2 === 0
                          ? "text-[#86868b]"
                          : "hidden text-[#86868b] sm:block"
                      }`}
                    >
                      {d.isToday ? "Ini" : d.label}
                    </span>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Achievements Grid */}
            <GlassCard tint={dark ? 0.54 : 0.76} blur={3.5} className="rounded-[26px] p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <Award strokeWidth={1.75} className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                      Pencapaian
                    </h3>
                    <p className="text-[11px] text-[#86868b]">
                      {stats.unlockedIds.size} dari {ACHIEVEMENTS.length} terbuka
                    </p>
                  </div>
                </div>
                <div className="h-1.5 w-32 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.10]">
                  <div
                    style={{
                      width: `${Math.round((stats.unlockedIds.size / ACHIEVEMENTS.length) * 100)}%`,
                    }}
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {ACHIEVEMENTS.map((ach) => {
                  const unlocked = stats.unlockedIds.has(ach.id);
                  return (
                    <div
                      key={ach.id}
                      className={`relative rounded-2xl border p-3.5 transition ${
                        unlocked
                          ? "border-amber-500/30 bg-amber-500/[0.08] dark:border-amber-400/25 dark:bg-amber-500/[0.10]"
                          : "border-black/[0.06] bg-black/[0.02] opacity-60 dark:border-white/[0.07] dark:bg-white/[0.02]"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <span className={`text-2xl ${unlocked ? "" : "grayscale"}`}>{ach.icon}</span>
                        {unlocked ? (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300">
                            <Check strokeWidth={2.25} className="h-3 w-3" />
                          </span>
                        ) : (
                          <Lock strokeWidth={1.6} className="h-3.5 w-3.5 text-[#86868b]" />
                        )}
                      </div>
                      <div className="mt-2.5 text-xs font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {ach.title}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-[#6e6e73] dark:text-[#a1a1a6]">
                        {ach.desc}
                      </div>
                    </div>
                  );
                })}
              </div>
            </GlassCard>

            {/* Per-Surah Progress List */}
            <GlassCard tint={dark ? 0.54 : 0.76} blur={3.5} className="rounded-[26px] p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 strokeWidth={1.75} className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                      Progres Per Surah
                    </h3>
                    <p className="text-[11px] text-[#86868b]">
                      {completedSurahCount} selesai · {filteredSurahs.length} ditampilkan
                    </p>
                  </div>
                </div>

                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">
                  <div className="relative flex-1 sm:flex-none">
                    <Search
                      strokeWidth={1.5}
                      className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#86868b]"
                    />
                    <input
                      type="text"
                      value={surahQuery}
                      onChange={(e) => setSurahQuery(e.target.value)}
                      placeholder="Cari surah…"
                      className="h-8 w-full rounded-full border border-black/[0.08] bg-black/[0.04] pr-7 pl-8 text-xs text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#0071E3] focus:bg-white focus:outline-none sm:w-44 dark:border-white/[0.10] dark:bg-white/[0.06] dark:text-[#f5f5f7] dark:focus:border-[#2997FF] dark:focus:bg-white/[0.09]"
                    />
                    {surahQuery && (
                      <button
                        type="button"
                        onClick={() => setSurahQuery("")}
                        className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white"
                      >
                        <X strokeWidth={1.5} className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  <GlassTabs
                    aria-label="Filter progres surah"
                    size="sm"
                    value={surahFilter}
                    onValueChange={(v) => setSurahFilter(v as "all" | "progress" | "done")}
                    options={[
                      { value: "all", label: "Semua" },
                      { value: "progress", label: "Berjalan" },
                      { value: "done", label: "Selesai" },
                    ]}
                  />
                </div>
              </div>

              {filteredSurahs.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#86868b]">
                  Tidak ada surah pada filter ini.
                </div>
              ) : (
                <div className="apple-scrollbar grid max-h-[26rem] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredSurahs.map((s) => (
                    <button
                      key={s.n}
                      type="button"
                      onClick={() => onOpenSurah(s.n)}
                      className="group flex flex-col rounded-2xl border border-black/[0.06] bg-black/[0.02] p-3.5 text-left transition hover:border-[#0071E3]/40 hover:bg-black/[0.04] dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-[#2997FF]/40 dark:hover:bg-white/[0.06]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-black/[0.05] text-[10px] font-semibold tabular-nums text-[#6e6e73] dark:bg-white/[0.08] dark:text-[#a1a1a6]">
                            {s.n}
                          </span>
                          <span className="truncate text-xs font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                            {s.l}
                          </span>
                        </div>
                        <span className="font-mushaf shrink-0 text-sm text-[#6e6e73] dark:text-[#a1a1a6]">
                          {s.a}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-[11px] tabular-nums">
                        <span className="text-[#86868b]">
                          {s.readCount}/{s.ay} ayat
                        </span>
                        <span
                          className={`font-semibold ${
                            s.pct >= 100
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-[#0071E3] dark:text-[#2997FF]"
                          }`}
                        >
                          {s.pct}%
                        </span>
                      </div>

                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.10]">
                        <div
                          style={{ width: `${s.pct}%` }}
                          className={`h-full rounded-full transition-all duration-300 ${
                            s.pct >= 100
                              ? "bg-emerald-500"
                              : "bg-[#0071E3] dark:bg-[#2997FF]"
                          }`}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </GlassCard>

            {/* Reset to Default Zone */}
            <GlassCard
              tint={dark ? 0.54 : 0.76}
              blur={3.5}
              className="rounded-[26px] border border-rose-500/20 p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:bg-rose-500/18 dark:text-rose-400">
                    <Trash2 strokeWidth={1.75} className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                      Reset ke Default
                    </h3>
                    <p className="mt-0.5 max-w-md text-xs leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                      Menghapus seluruh progres ceklis ayat, bookmark tersimpan, streak harian,
                      heatmap, dan pencapaian — baik di perangkat ini maupun di cloud. Akun tetap login.
                    </p>
                  </div>
                </div>

                <div className="w-full sm:w-72">
                  <GlassSlideToConfirm
                    size="md"
                    fillClassName="bg-rose-500 text-white"
                    pendingLabel="Menghapus data…"
                    successLabel="Berhasil Direset"
                    errorLabel="Sebagian gagal — coba lagi"
                    resetAfter={2600}
                    onConfirm={async () => {
                      setResetNote(null);
                      const res = await resetAllUserProgress(user);
                      onResetComplete?.();
                      await fetchStats();
                      if (!res.ok) {
                        setResetNote(
                          "Data lokal terhapus, namun sebagian data di cloud gagal dihapus. Coba lagi nanti."
                        );
                        throw new Error("Partial reset");
                      }
                      setResetNote("Semua progress lokal & cloud berhasil direset ke default.");
                    }}
                  >
                    Geser untuk Reset Semua
                  </GlassSlideToConfirm>
                </div>
              </div>

              {resetNote && (
                <p className="mt-3 text-xs text-[#6e6e73] dark:text-[#a1a1a6]">
                  {resetNote}
                </p>
              )}
            </GlassCard>
          </>
        )
      )}
    </div>
  );
};
