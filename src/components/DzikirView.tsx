import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sunrise,
  Sunset,
  Trash2,
} from "lucide-react";
import {
  DZIKIR_PAGI,
  DZIKIR_PETANG,
  TASBIH_PRESETS,
  type DzikirItem,
} from "../data/dzikirData";
import { localDateStr } from "../lib/supabase";
import {
  GlassCard,
  GlassSlideToConfirm,
  GlassTabs,
} from "./liquid-glass";
import { Switch } from "./liquid-glass/controls/Switch";
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuLabel,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuTrigger,
} from "./liquid-glass/glass-menu";
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from "./liquid-glass/glass-popover";

interface DzikirViewProps {
  dark: boolean;
}

type DzikirTab = "pagi" | "petang" | "tasbih";
type TasbihTarget = "33" | "99" | "100" | "0";

interface TasbihState {
  presetId: string;
  target: TasbihTarget;
  count: number;
  rounds: number;
  todayTotal: number;
  todayDate: string;
  soundOn: boolean;
  vibrateOn: boolean;
}

function playBeadTick(ctxRef: React.MutableRefObject<AudioContext | null>, isMilestone: boolean) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (isMilestone) {
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.29);
    } else {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.035);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  } catch {
    // ignore audio context errors
  }
}

function triggerHaptic(pattern: number | number[]) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch {
    // ignore
  }
}

export const DzikirView: React.FC<DzikirViewProps> = ({ dark }) => {
  const todayStr = useMemo(() => localDateStr(), []);
  const [tab, setTab] = useState<DzikirTab>("tasbih");
  const [showLatin, setShowLatin] = useState(false);
  const [showMeaning, setShowMeaning] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Daily progress for Pagi & Petang
  const storageKey = `q_dzikir_counts_${todayStr}`;
  const [counts, setCounts] = useState<Record<string, number>>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      return saved && typeof saved === "object" ? saved : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(counts));
    } catch {
      // ignore
    }
  }, [counts, storageKey]);

  // Tasbih Digital State
  const [tasbih, setTasbih] = useState<TasbihState>(() => {
    const fallback: TasbihState = {
      presetId: "subhanallah",
      target: "33",
      count: 0,
      rounds: 0,
      todayTotal: 0,
      todayDate: todayStr,
      soundOn: true,
      vibrateOn: true,
    };
    try {
      const saved = JSON.parse(localStorage.getItem("q_tasbih_state") || "null");
      if (!saved || typeof saved !== "object") return fallback;
      const isSameDay = saved.todayDate === todayStr;
      const validPreset = TASBIH_PRESETS.some((p) => p.id === saved.presetId)
        ? saved.presetId
        : "subhanallah";
      return {
        ...fallback,
        ...saved,
        presetId: validPreset,
        todayDate: todayStr,
        todayTotal: isSameDay ? Number(saved.todayTotal) || 0 : 0,
      };
    } catch {
      return fallback;
    }
  });

  const [pulseTick, setPulseTick] = useState(0);
  const [benefitIdx, setBenefitIdx] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setBenefitIdx(0);
  }, [tasbih.presetId]);

  useEffect(() => {
    try {
      localStorage.setItem("q_tasbih_state", JSON.stringify(tasbih));
    } catch {
      // ignore
    }
  }, [tasbih]);

  const activeList: DzikirItem[] = tab === "pagi" ? DZIKIR_PAGI : DZIKIR_PETANG;
  const sessionPrefix = tab === "pagi" ? "pagi:" : "petang:";

  const completedInSession = useMemo(() => {
    return activeList.filter((item) => (counts[`${sessionPrefix}${item.id}`] || 0) >= item.target)
      .length;
  }, [activeList, counts, sessionPrefix]);

  const sessionPct = activeList.length
    ? Math.round((completedInSession / activeList.length) * 100)
    : 0;

  const incrementDzikirItem = useCallback(
    (item: DzikirItem) => {
      const key = `${sessionPrefix}${item.id}`;
      setCounts((prev) => {
        const current = prev[key] || 0;
        if (current >= item.target) return prev;
        const next = current + 1;
        const reached = next >= item.target;
        if (tasbih.vibrateOn) {
          triggerHaptic(reached ? [18, 45, 22] : 12);
        }
        if (tasbih.soundOn) {
          playBeadTick(audioCtxRef, reached);
        }
        return { ...prev, [key]: next };
      });
    },
    [sessionPrefix, tasbih.soundOn, tasbih.vibrateOn]
  );

  const resetDzikirItem = useCallback(
    (itemId: string) => {
      const key = `${sessionPrefix}${itemId}`;
      setCounts((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    },
    [sessionPrefix]
  );

  const resetCurrentSession = useCallback(() => {
    setCounts((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(next)) {
        if (k.startsWith(sessionPrefix)) delete next[k];
      }
      return next;
    });
  }, [sessionPrefix]);

  const resetAllDzikirAndTasbih = useCallback(async () => {
    try {
      const keysToRemove: string[] = ["q_tasbih_state"];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("q_dzikir_counts_")) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore
    }
    setCounts({});
    setTasbih((prev) => ({
      ...prev,
      count: 0,
      rounds: 0,
      todayTotal: 0,
      todayDate: todayStr,
    }));
  }, [todayStr]);

  const handleTasbihTap = useCallback(() => {
    setPulseTick((n) => n + 1);
    setTasbih((prev) => {
      const targetNum = Number(prev.target);
      const nextRaw = prev.count + 1;
      const hitTarget = targetNum > 0 && nextRaw >= targetNum;

      if (prev.vibrateOn) {
        triggerHaptic(hitTarget ? [24, 50, 30] : 12);
      }
      if (prev.soundOn) {
        playBeadTick(audioCtxRef, hitTarget);
      }

      if (hitTarget) {
        return {
          ...prev,
          count: 0,
          rounds: prev.rounds + 1,
          todayTotal: prev.todayTotal + 1,
          todayDate: todayStr,
        };
      }
      return {
        ...prev,
        count: nextRaw,
        todayTotal: prev.todayTotal + 1,
        todayDate: todayStr,
      };
    });
  }, [todayStr]);

  // Keyboard shortcut (Space) when on Tasbih tab
  useEffect(() => {
    if (tab !== "tasbih") return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        handleTasbihTap();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tab, handleTasbihTap]);

  const activePreset = useMemo(
    () => TASBIH_PRESETS.find((p) => p.id === tasbih.presetId) || TASBIH_PRESETS[0],
    [tasbih.presetId]
  );

  const targetNum = Number(tasbih.target);
  const ringProgress =
    targetNum > 0
      ? Math.min(1, tasbih.count / targetNum)
      : (tasbih.count % 33) / 33;
  const beadCount = 33;
  const activeBeads =
    targetNum > 0
      ? Math.round((tasbih.count / targetNum) * beadCount)
      : tasbih.count % beadCount;
  const ringRadius = 112;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - ringProgress);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-3 overflow-x-clip pb-20 sm:space-y-5">
      {/* Top Mode & Progress Header */}
      <GlassCard
        tint={dark ? 0.58 : 0.84}
        blur={3.5}
        className="overflow-hidden rounded-[22px] p-2.5 sm:rounded-[26px] sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-between sm:gap-3">
          <div className="hidden sm:block">
            <h1 className="text-lg font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
              Dzikir & Tasbih
            </h1>
            <p className="text-xs text-[#86868b]">
              {tab === "pagi"
                ? "Amalan dzikir pagi sesuai sunnah"
                : tab === "petang"
                ? "Amalan dzikir petang sesuai sunnah"
                : "Tasbih digital interaktif · tekan tombol atau spasi"}
            </p>
          </div>

          <GlassTabs
            aria-label="Mode dzikir"
            size="sm"
            value={tab}
            onValueChange={(v) => setTab(v as DzikirTab)}
            className="w-full justify-between sm:w-auto"
            options={[
              {
                value: "tasbih",
                label: "Tasbih",
                icon: <Sparkles strokeWidth={1.6} className="h-3.5 w-3.5" />,
              },
              {
                value: "pagi",
                label: "Pagi",
                icon: <Sunrise strokeWidth={1.6} className="h-3.5 w-3.5" />,
              },
              {
                value: "petang",
                label: "Petang",
                icon: <Sunset strokeWidth={1.6} className="h-3.5 w-3.5" />,
              },
            ]}
          />
        </div>

        {(tab === "pagi" || tab === "petang") && (
          <div className="mt-4 space-y-3 border-t border-black/[0.06] pt-3.5 dark:border-white/[0.08]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold tabular-nums text-[#0071E3] dark:text-[#2997FF]">
                  {completedInSession}/{activeList.length} selesai
                </span>
                <span className="text-[#86868b]">·</span>
                <span className="tabular-nums text-[#86868b]">{sessionPct}%</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowLatin((v) => !v)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    showLatin
                      ? "border-[#0071E3]/40 bg-[#0071E3]/10 text-[#0071E3] dark:border-[#2997FF]/40 dark:bg-[#2997FF]/15 dark:text-[#64D2FF]"
                      : "border-black/[0.08] text-[#6e6e73] dark:border-white/[0.10] dark:text-[#86868b]"
                  }`}
                >
                  Latin
                </button>
                <button
                  type="button"
                  onClick={() => setShowMeaning((v) => !v)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    showMeaning
                      ? "border-[#0071E3]/40 bg-[#0071E3]/10 text-[#0071E3] dark:border-[#2997FF]/40 dark:bg-[#2997FF]/15 dark:text-[#64D2FF]"
                      : "border-black/[0.08] text-[#6e6e73] dark:border-white/[0.10] dark:text-[#86868b]"
                  }`}
                >
                  Arti
                </button>
                {completedInSession > 0 ||
                Object.keys(counts).some((k) => k.startsWith(sessionPrefix)) ? (
                  <button
                    type="button"
                    onClick={resetCurrentSession}
                    className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] px-2.5 py-1 text-[11px] font-medium text-[#6e6e73] transition hover:bg-black/[0.04] hover:text-[#1d1d1f] dark:border-white/[0.10] dark:text-[#86868b] dark:hover:bg-white/[0.06] dark:hover:text-white"
                  >
                    <RotateCcw strokeWidth={1.6} className="h-3 w-3" />
                    Reset
                  </button>
                ) : null}
              </div>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
              <div
                style={{ width: `${sessionPct}%` }}
                className={`h-full rounded-full transition-all duration-300 ${
                  sessionPct >= 100
                    ? "bg-emerald-500"
                    : "bg-[#0071E3] dark:bg-[#2997FF]"
                }`}
              />
            </div>
          </div>
        )}
      </GlassCard>

      {/* DZIKIR PAGI / PETANG LIST */}
      {(tab === "pagi" || tab === "petang") && (
        <div className="space-y-3">
          {activeList.map((item, idx) => {
            const count = counts[`${sessionPrefix}${item.id}`] || 0;
            const done = count >= item.target;
            const pct = Math.min(100, Math.round((count / item.target) * 100));

            return (
              <article
                key={item.id}
                onClick={() => incrementDzikirItem(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    incrementDzikirItem(item);
                  }
                }}
                className={`relative cursor-pointer select-none overflow-hidden rounded-[22px] border p-5 transition-all active:scale-[0.995] sm:p-6 ${
                  done
                    ? "border-emerald-500/40 bg-white shadow-[0_2px_12px_rgba(16,185,129,0.08)] dark:border-emerald-500/35 dark:bg-[#161617]"
                    : "border-black/[0.07] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:border-[#0071E3]/35 dark:border-white/[0.08] dark:bg-[#161617] dark:hover:border-[#2997FF]/35"
                }`}
              >
                {done && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-1 bg-emerald-500"
                  />
                )}

                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-black/[0.04] text-[11px] font-semibold tabular-nums text-[#6e6e73] dark:bg-white/[0.07] dark:text-[#a1a1a6]">
                      {idx + 1}
                    </span>
                    <h2 className="truncate text-sm font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                      {item.title}
                    </h2>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {count > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          resetDzikirItem(item.id);
                        }}
                        title="Ulangi hitungan dzikir ini"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/[0.08] text-[#86868b] transition hover:bg-black/[0.05] hover:text-[#1d1d1f] dark:border-white/[0.10] dark:hover:bg-white/[0.08] dark:hover:text-white"
                      >
                        <RotateCcw strokeWidth={1.6} className="h-3 w-3" />
                      </button>
                    )}

                    <span
                      className={`inline-flex h-7 items-center gap-1 rounded-full px-3 text-xs font-semibold tabular-nums transition ${
                        done
                          ? "bg-emerald-500 text-white"
                          : "border border-[#0071E3]/25 bg-[#0071E3]/10 text-[#0071E3] dark:border-[#2997FF]/30 dark:bg-[#2997FF]/15 dark:text-[#64D2FF]"
                      }`}
                    >
                      {done && <Check strokeWidth={2.2} className="h-3.5 w-3.5" />}
                      {count}/{item.target}×
                    </span>
                  </div>
                </div>

                <div className="font-mushaf text-right text-[24px] leading-[2.25] text-[#1d1d1f] sm:text-[28px] sm:leading-[2.3] dark:text-[#f5f5f7]">
                  {item.arabic}
                </div>

                {showLatin && (
                  <p className="mt-3 text-xs leading-relaxed italic text-[#0071E3] dark:text-[#2997FF]">
                    {item.latin}
                  </p>
                )}

                {showMeaning && (
                  <p className="mt-2 text-sm leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                    {item.meaning}
                  </p>
                )}

                <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-[#86868b]">
                  <span>{item.note}</span>
                  {!done && <span className="shrink-0 opacity-75">Ketuk untuk hitung</span>}
                </div>

                {/* Subtle bottom progress strip */}
                <div className="absolute inset-x-0 bottom-0 h-1 bg-black/[0.04] dark:bg-white/[0.05]">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full transition-all duration-200 ${
                      done ? "bg-emerald-500" : "bg-[#0071E3] dark:bg-[#2997FF]"
                    }`}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TASBIH DIGITAL SIMULATOR */}
      {tab === "tasbih" && (
        <div className="space-y-3 sm:space-y-4">
          {/* Main Interactive Tactile Tasbih Card (above-the-fold on mobile) */}
          <GlassCard
            tint={dark ? 0.58 : 0.84}
            blur={4}
            className="flex flex-col items-center overflow-hidden rounded-[26px] px-4 pt-3.5 pb-6 text-center sm:rounded-[28px] sm:px-6 sm:py-7"
          >
            {/* Minimal Top Bar: Liquid Glass Bacaan Dropdown + Subtle Daily Counter */}
            <div className="mb-4 flex w-full items-center justify-between gap-2">
              <GlassMenu tempo="quick">
                <GlassMenuTrigger
                  aria-label="Pilih bacaan tasbih"
                  className="!h-8 !gap-1.5 !border-black/[0.08] !bg-black/[0.03] !px-3 !text-xs !font-semibold !text-[#1d1d1f] dark:!border-white/[0.10] dark:!bg-white/[0.06] dark:!text-[#f5f5f7]"
                >
                  <span>{activePreset.label}</span>
                  <ChevronDown strokeWidth={1.75} className="!h-3.5 !w-3.5 opacity-60" />
                </GlassMenuTrigger>

                <GlassMenuContent
                  side="bottom"
                  align="start"
                  sideOffset={8}
                  className="z-[60] min-w-[232px] !text-[13px]"
                >
                  <GlassMenuGroup>
                    <GlassMenuLabel>Pilih Bacaan</GlassMenuLabel>
                    <GlassMenuRadioGroup
                      value={tasbih.presetId}
                      onValueChange={(val) => {
                        const found = TASBIH_PRESETS.find((p) => p.id === val);
                        if (!found) return;
                        setTasbih((prev) => ({
                          ...prev,
                          presetId: found.id,
                          target: String(found.defaultTarget) as TasbihTarget,
                          count: 0,
                        }));
                      }}
                    >
                      {TASBIH_PRESETS.map((p) => (
                        <GlassMenuRadioItem key={p.id} value={p.id}>
                          <span className="flex w-full items-center justify-between gap-3">
                            <span>{p.label}</span>
                            <span className="font-mushaf text-sm opacity-65">{p.arabic}</span>
                          </span>
                        </GlassMenuRadioItem>
                      ))}
                    </GlassMenuRadioGroup>
                  </GlassMenuGroup>
                </GlassMenuContent>
              </GlassMenu>

              <div className="flex items-center gap-2.5">
                <div className="text-right text-[11px] font-medium tabular-nums text-[#86868b]">
                  Hari ini{" "}
                  <span className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                    {tasbih.todayTotal.toLocaleString("id-ID")}
                  </span>
                </div>

                <GlassPopover from="top" tempo="quick">
                  <GlassPopoverTrigger
                    aria-label="Pengaturan tasbih"
                    title="Pengaturan tasbih"
                    className="!h-8 !w-8 !p-0 !border-black/[0.08] !bg-black/[0.03] !text-[#1d1d1f] dark:!border-white/[0.10] dark:!bg-white/[0.06] dark:!text-[#f5f5f7]"
                  >
                    <SlidersHorizontal strokeWidth={1.7} className="!h-3.5 !w-3.5" />
                  </GlassPopoverTrigger>

                  <GlassPopoverContent
                    over="edge"
                    side="bottom"
                    align="end"
                    sideOffset={8}
                    className="z-[60] w-64"
                  >
                    <GlassPopoverTitle className="text-sm">Pengaturan Tasbih</GlassPopoverTitle>

                    <div className="space-y-3 px-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium">Suara Klik</span>
                        <Switch
                          size="sm"
                          theme={dark ? "dark" : "light"}
                          color="#0071E3"
                          label=""
                          checked={tasbih.soundOn}
                          onChange={(checked) =>
                            setTasbih((prev) => ({ ...prev, soundOn: checked }))
                          }
                        />
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium">Getar Haptic</span>
                        <Switch
                          size="sm"
                          theme={dark ? "dark" : "light"}
                          color="#0071E3"
                          label=""
                          checked={tasbih.vibrateOn}
                          onChange={(checked) =>
                            setTasbih((prev) => ({ ...prev, vibrateOn: checked }))
                          }
                        />
                      </div>
                    </div>

                    <div className="border-t border-black/[0.08] pt-2.5 dark:border-white/[0.10]">
                      <GlassPopoverClose
                        variant="quiet"
                        className="w-full !h-9 text-xs text-rose-600 dark:text-rose-400"
                        onClick={() =>
                          setTasbih((prev) => ({ ...prev, count: 0, rounds: 0 }))
                        }
                      >
                        <RotateCcw strokeWidth={1.7} className="h-3.5 w-3.5" />
                        Reset Hitungan
                      </GlassPopoverClose>
                    </div>
                  </GlassPopoverContent>
                </GlassPopover>
              </div>
            </div>

            {/* Active Dhikr Text & Meaning */}
            <div className="mb-3 w-full max-w-lg sm:mb-5">
              <div className="font-mushaf text-[28px] leading-snug text-[#1d1d1f] sm:text-4xl dark:text-[#f5f5f7]">
                {activePreset.arabic}
              </div>
              <div className="mt-1 text-xs font-semibold text-[#0071E3] sm:mt-1.5 dark:text-[#64D2FF]">
                {activePreset.latin}
              </div>
              <p className="mt-0.5 text-xs text-[#6e6e73] sm:text-sm dark:text-[#a1a1a6]">
                “{activePreset.meaning}”
              </p>
            </div>

            {/* Tactile Circular Tasbih Ring + Liquid Glass Button */}
            <div className="relative flex h-58 w-58 items-center justify-center sm:h-72 sm:w-72">
              {/* Bead Ring + Smooth Progress Arc */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                viewBox="0 0 280 280"
              >
                {/* Track */}
                <circle
                  cx="140"
                  cy="140"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-black/[0.06] dark:text-white/[0.08]"
                />
                {/* Progress Arc */}
                <circle
                  cx="140"
                  cy="140"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="text-[#0071E3] transition-all duration-200 dark:text-[#2997FF]"
                />
                {/* 33 Tasbih Beads along outer ring */}
                {Array.from({ length: beadCount }).map((_, idx) => {
                  const angle = (idx / beadCount) * Math.PI * 2;
                  const bx = 140 + Math.cos(angle) * 128;
                  const by = 140 + Math.sin(angle) * 128;
                  const lit = idx < activeBeads;
                  return (
                    <circle
                      key={idx}
                      cx={bx}
                      cy={by}
                      r={lit ? 3.5 : 2.3}
                      className={
                        lit
                          ? "fill-[#0071E3] transition-all duration-150 dark:fill-[#64D2FF]"
                          : "fill-black/[0.14] dark:fill-white/[0.16]"
                      }
                    />
                  );
                })}
              </svg>

              {/* Tap Ripple Halo */}
              <span
                key={pulseTick}
                aria-hidden="true"
                className={`pointer-events-none absolute h-38 w-38 rounded-full bg-[#0071E3]/15 sm:h-44 sm:w-44 dark:bg-[#2997FF]/20 ${
                  pulseTick > 0 ? "animate-ping" : "opacity-0"
                }`}
                style={{ animationIterationCount: 1, animationDuration: "420ms" }}
              />

              {/* Central Tactile Tap Button */}
              <button
                type="button"
                onClick={handleTasbihTap}
                aria-label="Hitung tasbih"
                className="relative flex h-38 w-38 cursor-pointer select-none flex-col items-center justify-center rounded-full border border-black/[0.08] bg-gradient-to-b from-white to-[#f2f2f7] shadow-[0_14px_34px_rgba(0,113,227,0.16),inset_0_2px_2px_rgba(255,255,255,0.9)] transition-transform duration-100 active:scale-[0.94] sm:h-44 sm:w-44 dark:border-white/[0.16] dark:from-[#262629] dark:to-[#161618] dark:shadow-[0_18px_40px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.18)]"
              >
                <span className="text-4xl font-bold tracking-tight tabular-nums text-[#1d1d1f] sm:text-5xl dark:text-[#f5f5f7]">
                  {tasbih.count}
                </span>
                <span className="mt-0.5 text-[11px] font-medium tabular-nums text-[#86868b] sm:mt-1 sm:text-xs">
                  {targetNum > 0 ? `dari ${targetNum}` : "Mode Bebas"}
                </span>
                <span className="mt-1.5 rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#0071E3] sm:mt-2 dark:bg-[#2997FF]/18 dark:text-[#64D2FF]">
                  Putaran {tasbih.rounds}
                </span>
              </button>
            </div>

            {/* Target Selector + Swipeable Virtues */}
            <div className="mt-4 flex w-full flex-col items-center gap-3.5 sm:mt-6 sm:gap-4">
              <GlassTabs
                aria-label="Target hitungan tasbih"
                size="sm"
                value={tasbih.target}
                onValueChange={(v) =>
                  setTasbih((prev) => ({
                    ...prev,
                    target: v as TasbihTarget,
                    count: 0,
                  }))
                }
                options={[
                  { value: "33", label: "33×" },
                  { value: "99", label: "99×" },
                  { value: "100", label: "100×" },
                  { value: "0", label: "∞ Bebas" },
                ]}
              />

              {/* Swipeable Keutamaan & Dalil Shahih Card */}
              <div
                className="mt-2 w-full max-w-lg overflow-hidden rounded-2xl border border-[#0071E3]/15 bg-[#0071E3]/[0.05] text-left dark:border-[#2997FF]/20 dark:bg-[#2997FF]/[0.09]"
                onTouchStart={(e) => {
                  touchStartXRef.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  const startX = touchStartXRef.current;
                  touchStartXRef.current = null;
                  if (startX === null) return;
                  const endX = e.changedTouches[0]?.clientX ?? startX;
                  const delta = endX - startX;
                  const total = activePreset.benefits.length;
                  if (delta < -36) {
                    setBenefitIdx((i) => (i + 1) % total);
                  } else if (delta > 36) {
                    setBenefitIdx((i) => (i - 1 + total) % total);
                  }
                }}
              >
                <div className="flex items-center justify-between border-b border-[#0071E3]/10 px-3.5 py-2 dark:border-[#2997FF]/15">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0071E3] dark:text-[#64D2FF]">
                    <BookOpen strokeWidth={1.75} className="h-3.5 w-3.5" />
                    Keutamaan & Dalil
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="mr-1 text-[10px] font-medium tabular-nums text-[#86868b]">
                      {benefitIdx + 1}/{activePreset.benefits.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setBenefitIdx(
                          (i) => (i - 1 + activePreset.benefits.length) % activePreset.benefits.length
                        )
                      }
                      aria-label="Keutamaan sebelumnya"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#6e6e73] transition hover:bg-black/[0.06] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:bg-white/[0.10] dark:hover:text-white"
                    >
                      <ChevronLeft strokeWidth={1.75} className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setBenefitIdx((i) => (i + 1) % activePreset.benefits.length)
                      }
                      aria-label="Keutamaan berikutnya"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#6e6e73] transition hover:bg-black/[0.06] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:bg-white/[0.10] dark:hover:text-white"
                    >
                      <ChevronRight strokeWidth={1.75} className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="overflow-hidden">
                  <div
                    className="flex transition-transform duration-300 ease-out"
                    style={{ transform: `translateX(-${benefitIdx * 100}%)` }}
                  >
                    {activePreset.benefits.map((b, i) => (
                      <div key={i} className="w-full shrink-0 px-3.5 py-3">
                        <p className="text-xs leading-relaxed text-[#1d1d1f]/85 dark:text-[#f5f5f7]/85">
                          {b.text}
                        </p>
                        <div className="mt-2 inline-flex items-center rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[10px] font-semibold text-[#515154] dark:bg-white/[0.08] dark:text-[#a1a1a6]">
                          {b.source}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Slide Indicator Dots */}
                <div className="flex items-center justify-center gap-1.5 pb-2.5">
                  {activePreset.benefits.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setBenefitIdx(i)}
                      aria-label={`Keutamaan ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        i === benefitIdx
                          ? "w-4 bg-[#0071E3] dark:bg-[#2997FF]"
                          : "w-1.5 bg-black/[0.16] hover:bg-black/[0.3] dark:bg-white/[0.20] dark:hover:bg-white/[0.35]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Reset All Dzikir & Tasbih Zone */}
      <GlassCard
        tint={dark ? 0.54 : 0.78}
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
                Reset Dzikir & Tasbih
              </h3>
              <p className="mt-0.5 max-w-md text-xs leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                Menghapus semua hitungan dzikir pagi, dzikir petang, putaran, dan total tasbih
                harian di perangkat ini.
              </p>
            </div>
          </div>

          <div className="w-full sm:w-72">
            <GlassSlideToConfirm
              size="md"
              fillClassName="bg-rose-500 text-white"
              pendingLabel="Mereset…"
              successLabel="Berhasil Direset"
              resetAfter={2200}
              onConfirm={resetAllDzikirAndTasbih}
            >
              Geser untuk Reset Semua
            </GlassSlideToConfirm>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
