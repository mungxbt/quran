import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Flame,
  LogIn,
  LogOut,
  Share2,
  Sparkles,
  Trophy,
} from "lucide-react";
import { ACHIEVEMENTS, SURAHS } from "../data/quranData";
import {
  type AuthUser,
  loadFullProfileStats,
  localDateStr,
  type ProfileStats,
} from "../lib/supabase";
import {
  GlassActionButton,
  GlassBadge,
  GlassButton,
  GlassCard,
  GlassTabs,
} from "./liquid-glass";

interface ProfileViewProps {
  dark: boolean;
  user: AuthUser | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenSurah: (surahNum: number) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  dark,
  user,
  onSignIn,
  onSignOut,
  onOpenSurah,
}) => {
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [surahFilter, setSurahFilter] = useState<"all" | "progress" | "done">("all");
  const [shareOpen, setShareOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!user) {
      setStats(null);
      return;
    }
    let active = true;
    setLoading(true);
    loadFullProfileStats(user)
      .then((res) => {
        if (active) setStats(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const heatmapWeeks = useMemo(() => {
    const map: Record<string, number> = {};
    (stats?.logs || []).forEach((l) => {
      map[l.log_date] = l.ayat_count || 0;
    });
    const weeks: Array<Array<{ date: string; count: number }>> = [];
    const totalDays = 26 * 7;
    const start = new Date();
    start.setDate(start.getDate() - (totalDays - 1));
    start.setDate(start.getDate() - start.getDay());

    const cursor = new Date(start);
    for (let w = 0; w < 26; w++) {
      const col: Array<{ date: string; count: number }> = [];
      for (let d = 0; d < 7; d++) {
        const ds = localDateStr(cursor);
        col.push({ date: ds, count: map[ds] || 0 });
        cursor.setDate(cursor.getDate() + 1);
      }
      weeks.push(col);
    }
    return weeks;
  }, [stats]);

  const recent14Days = useMemo(() => {
    const map: Record<string, number> = {};
    (stats?.logs || []).forEach((l) => {
      map[l.log_date] = l.ayat_count || 0;
    });
    const arr: Array<{ date: string; label: string; count: number }> = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = localDateStr(d);
      arr.push({
        date: ds,
        label: `${d.getDate()}/${d.getMonth() + 1}`,
        count: map[ds] || 0,
      });
    }
    return arr;
  }, [stats]);

  const maxBar = Math.max(10, ...recent14Days.map((d) => d.count));

  const filteredSurahs = useMemo(() => {
    return SURAHS.map((s) => {
      const readCount = stats?.surahMap[s.n]?.size || 0;
      const pct = Math.min(100, Math.round((readCount / s.ay) * 100));
      return { ...s, readCount, pct };
    }).filter((item) => {
      if (surahFilter === "done") return item.pct >= 100;
      if (surahFilter === "progress") return item.readCount > 0 && item.pct < 100;
      return true;
    });
  }, [stats, surahFilter]);

  useEffect(() => {
    if (!shareOpen || !canvasRef.current || !stats || !user) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 720;
    const h = 420;
    canvas.width = w;
    canvas.height = h;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#071024");
    grad.addColorStop(0.55, "#0d1f3c");
    grad.addColorStop(1, "#092a3a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "600 15px Inter, sans-serif";
    ctx.fillText("QURAN.MUNGXBT.SITE · READING MILESTONE", 52, 68);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 32px Inter, sans-serif";
    ctx.fillText(user.name, 52, 114);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "400 16px Inter, sans-serif";
    ctx.fillText("Statistik Tilawah Al-Qur'an Digital", 52, 142);

    const boxes = [
      { label: "STREAK SAAT INI", val: `${stats.streak} Hari` },
      { label: "TOTAL AYAT", val: stats.totalAyat.toLocaleString("id-ID") },
      { label: "HARI AKTIF", val: `${stats.activeDays} Hari` },
      { label: "KHATAM", val: `${stats.khatamCount}×` },
    ];

    boxes.forEach((b, idx) => {
      const bx = 52 + idx * 158;
      const by = 186;
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      ctx.fillRect(bx, by, 144, 118);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 11px Inter, sans-serif";
      ctx.fillText(b.label, bx + 14, by + 32);
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 24px Inter, sans-serif";
      ctx.fillText(b.val, bx + 14, by + 76);
    });

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "italic 15px Inter, sans-serif";
    ctx.fillText("“Sebaik-baik kalian adalah yang mempelajari Al-Qur'an dan mengajarkannya.”", 52, 358);
  }, [shareOpen, stats, user]);

  const downloadSharePng = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `tilawah-stats-${localDateStr()}.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <GlassCard
          tint={dark ? 0.5 : 0.65}
          blur={3}
          className="rounded-3xl p-8 text-center"
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0071E3]/15 text-[#0071E3] dark:text-[#2997FF]">
            <Trophy className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">
            Sinkronisasi Progress & Statistik Khatam
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            Masuk dengan akun Google untuk menyimpan jejak ayat yang sudah dibaca, streak harian,
            heatmap aktivitas, dan pencapaian lintas perangkat.
          </p>
          <div className="mt-6 flex justify-center">
            <GlassActionButton
              size="lg"
              material="tinted"
              className="bg-[#0071E3] text-white"
              pendingLabel="Mengarahkan…"
              successLabel="Siap"
              sweep={{
                from: "center",
                colors: null,
                change: () => {
                  window.setTimeout(onSignIn, 900);
                },
              }}
              onAction={async () => {
                await new Promise((r) => setTimeout(r, 1100));
              }}
            >
              <span className="inline-flex items-center gap-2">
                <LogIn className="h-4 w-4" />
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

  const completedSurahCount = Object.entries(stats?.surahMap || {}).filter(([numStr, set]) => {
    const meta = SURAHS.find((s) => s.n === Number(numStr));
    return meta && set.size >= meta.ay;
  }).length;

  return (
    <div className="space-y-6 pb-20">
      {/* Header Profile Card */}
      <GlassCard
        tint={dark ? 0.5 : 0.65}
        blur={3}
        className="rounded-3xl p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-14 w-14 rounded-2xl border border-white/30 object-cover shadow"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0071E3] text-xl font-bold text-white">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
                  {user.name}
                </h2>
                <GlassBadge className="text-emerald-700 dark:text-emerald-300">
                  ✓ Tersinkron Cloud
                </GlassBadge>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-300">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <GlassButton size="sm" onClick={() => setShareOpen((v) => !v)}>
              <span className="inline-flex items-center gap-1.5">
                <Share2 className="h-3.5 w-3.5" />
                Kartu Share
              </span>
            </GlassButton>
            <GlassButton size="sm" onClick={onSignOut}>
              <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </span>
            </GlassButton>
          </div>
        </div>

        {/* Streak Highlight */}
        {stats && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-300">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-neutral-900 dark:text-white">
                  {stats.streak} Hari Berturut-turut
                </div>
                <div className="text-xs text-neutral-600 dark:text-neutral-300">
                  Rekor terbaik: {stats.bestStreak} hari · {completedSurahCount}/114 Surah selesai
                </div>
              </div>
            </div>
            <GlassBadge>
              {`7 Hari Terakhir: ${stats.weekAyat.toLocaleString("id-ID")} Ayat`}
            </GlassBadge>
          </div>
        )}
      </GlassCard>

      {/* Optional Share Card Generator */}
      {shareOpen && stats && (
        <GlassCard
          tint={dark ? 0.52 : 0.68}
          blur={3}
          className="rounded-3xl p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Kartu Pencapaian Tilawah
            </h3>
            <GlassButton size="sm" material="tinted" className="bg-[#0071E3] text-white" onClick={downloadSharePng}>
              <span className="inline-flex items-center gap-1.5">
                <Download className="h-3.5 w-3.5" />
                Unduh PNG
              </span>
            </GlassButton>
          </div>
          <div className="overflow-x-auto">
            <canvas
              ref={canvasRef}
              className="mx-auto w-full max-w-2xl rounded-2xl border border-white/15 shadow-lg"
            />
          </div>
        </GlassCard>
      )}

      {loading && !stats ? (
        <div className="py-12 text-center text-sm text-neutral-500 dark:text-neutral-400">
          Memuat statistik tilawah dari cloud…
        </div>
      ) : (
        stats && (
          <>
            {/* 4 Hero KPI Cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <GlassCard tint={dark ? 0.48 : 0.62} blur={2.5} className="rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-300">
                  <BookOpen className="h-3.5 w-3.5 text-sky-500" />
                  Total Ayat Dibaca
                </div>
                <div className="mt-2 text-2xl font-bold text-neutral-950 dark:text-white">
                  {stats.totalAyat.toLocaleString("id-ID")}
                </div>
                <div className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                  Rata-rata {stats.avgDay} ayat/hari
                </div>
              </GlassCard>

              <GlassCard tint={dark ? 0.48 : 0.62} blur={2.5} className="rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-300">
                  <Clock className="h-3.5 w-3.5 text-indigo-500" />
                  Estimasi Durasi
                </div>
                <div className="mt-2 text-2xl font-bold text-neutral-950 dark:text-white">
                  {formattedDuration}
                </div>
                <div className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                  30 hari: {stats.monthAyat.toLocaleString("id-ID")} ayat
                </div>
              </GlassCard>

              <GlassCard tint={dark ? 0.48 : 0.62} blur={2.5} className="rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-300">
                  <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                  Hari Aktif
                </div>
                <div className="mt-2 text-2xl font-bold text-neutral-950 dark:text-white">
                  {stats.activeDays}
                </div>
                <div className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                  Hari tilawah tercatat
                </div>
              </GlassCard>

              <GlassCard tint={dark ? 0.48 : 0.62} blur={2.5} className="rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-300">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  Khatam
                </div>
                <div className="mt-2 text-2xl font-bold text-neutral-950 dark:text-white">
                  {stats.khatamCount}×
                </div>
                <div className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                  {completedSurahCount} surah tuntas 100%
                </div>
              </GlassCard>
            </div>

            {/* Heatmap + 14-Day Bar Chart */}
            <div className="grid gap-4 lg:grid-cols-2">
              <GlassCard tint={dark ? 0.48 : 0.64} blur={3} className="rounded-3xl p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                    Aktivitas Tilawah (26 Pekan Terakhir)
                  </h3>
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Jejak Harian
                  </span>
                </div>
                <div className="overflow-x-auto pb-1">
                  <div className="inline-flex gap-1">
                    {heatmapWeeks.map((week, wIdx) => (
                      <div key={wIdx} className="flex flex-col gap-1">
                        {week.map((day) => {
                          let bg = "bg-black/6 dark:bg-white/8";
                          if (day.count >= 40) bg = "bg-emerald-500";
                          else if (day.count >= 20) bg = "bg-emerald-500/75";
                          else if (day.count >= 5) bg = "bg-emerald-500/45";
                          else if (day.count > 0) bg = "bg-emerald-500/25";
                          return (
                            <span
                              key={day.date}
                              title={`${day.date}: ${day.count} ayat`}
                              className={`h-3 w-3 rounded-[3px] ${bg}`}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </GlassCard>

              <GlassCard tint={dark ? 0.48 : 0.64} blur={3} className="rounded-3xl p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                    Grafik 14 Hari Terakhir
                  </h3>
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Ayat / Hari
                  </span>
                </div>
                <div className="flex h-32 items-end gap-1.5 pt-4">
                  {recent14Days.map((d) => {
                    const pct = Math.max(6, Math.round((d.count / maxBar) * 100));
                    return (
                      <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                        <div
                          title={`${d.date}: ${d.count} ayat`}
                          style={{ height: `${pct}%` }}
                          className={`w-full rounded-t-md transition-all ${
                            d.count > 0
                              ? "bg-gradient-to-t from-sky-600 to-cyan-400"
                              : "bg-black/8 dark:bg-white/10"
                          }`}
                        />
                        <span className="text-[9px] text-neutral-500 dark:text-neutral-400">
                          {d.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </GlassCard>
            </div>

            {/* Achievements Grid */}
            <GlassCard tint={dark ? 0.48 : 0.64} blur={3} className="rounded-3xl p-6">
              <div className="mb-4 flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-500" />
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                  Pencapaian ({stats.unlockedIds.size}/{ACHIEVEMENTS.length})
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {ACHIEVEMENTS.map((ach) => {
                  const unlocked = stats.unlockedIds.has(ach.id);
                  return (
                    <div
                      key={ach.id}
                      className={`rounded-2xl border p-3.5 transition ${
                        unlocked
                          ? "border-amber-500/35 bg-amber-500/10"
                          : "border-black/8 bg-black/[0.02] opacity-55 dark:border-white/10 dark:bg-white/[0.02]"
                      }`}
                    >
                      <div className="text-2xl">{ach.icon}</div>
                      <div className="mt-2 text-xs font-semibold text-neutral-900 dark:text-white">
                        {ach.title}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-neutral-600 dark:text-neutral-300">
                        {ach.desc}
                      </div>
                    </div>
                  );
                })}
              </div>
            </GlassCard>

            {/* Per-Surah Progress List */}
            <GlassCard tint={dark ? 0.48 : 0.64} blur={3} className="rounded-3xl p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                    Progres Per Surah
                  </h3>
                </div>
                <GlassTabs
                  aria-label="Filter progres surah"
                  value={surahFilter}
                  onValueChange={(v) => setSurahFilter(v as "all" | "progress" | "done")}
                  options={[
                    { value: "all", label: "Semua (114)" },
                    { value: "progress", label: "Berjalan" },
                    { value: "done", label: "Selesai" },
                  ]}
                />
              </div>

              <div className="grid max-h-96 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                {filteredSurahs.map((s) => (
                  <button
                    key={s.n}
                    type="button"
                    onClick={() => onOpenSurah(s.n)}
                    className="flex flex-col rounded-2xl border border-black/8 bg-white/50 p-3 text-left transition hover:border-sky-500/40 dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-neutral-900 dark:text-white">
                      <span>
                        {s.n}. {s.l}
                      </span>
                      <span className="text-[11px] text-[#0071E3] dark:text-[#2997FF]">
                        {s.readCount}/{s.ay}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                      <div
                        style={{ width: `${s.pct}%` }}
                        className={`h-full rounded-full ${
                          s.pct >= 100 ? "bg-emerald-500" : "bg-[#0071E3]"
                        }`}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </GlassCard>
          </>
        )
      )}
    </div>
  );
};
