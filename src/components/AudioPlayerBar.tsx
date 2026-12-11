import React from "react";
import { Pause, Play, Repeat, SkipBack, SkipForward, Square } from "lucide-react";
import { GlassBadge, GlassButton, GlassCard } from "./liquid-glass";

interface AudioPlayerBarProps {
  visible: boolean;
  dark: boolean;
  surahName: string;
  currentAyat: number;
  totalAyat: number;
  isPlaying: boolean;
  repeatAyat: boolean;
  autoNext: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleRepeat: () => void;
  onToggleAutoNext: () => void;
  onStop: () => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  visible,
  dark,
  surahName,
  currentAyat,
  totalAyat,
  isPlaying,
  repeatAyat,
  autoNext,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleRepeat,
  onToggleAutoNext,
  onStop,
}) => {
  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-4 z-50 mx-auto max-w-2xl px-4">
      <GlassCard
        tint={dark ? 0.56 : 0.72}
        blur={4}
        className="rounded-3xl px-4 py-3 shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Qari & Surah Info */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-2xl border border-white/30 shadow-sm">
              <img
                src="/mishary_rashid.jpeg"
                alt="Mishary Rashid Alafasy"
                className="h-full w-full object-cover"
              />
              {isPlaying && (
                <span className="absolute right-1 bottom-1 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
                  {surahName}
                </span>
                <GlassBadge className="shrink-0 text-[11px]">
                  {`Ayat ${currentAyat}/${totalAyat}`}
                </GlassBadge>
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-300">
                <span className="truncate">Mishary Rashid Alafasy</span>
                <span className="inline-flex h-3 items-end gap-0.5" aria-hidden="true">
                  {[0, 1, 2, 3].map((bar) => (
                    <span
                      key={bar}
                      className={`w-0.5 rounded-full bg-[#0071E3] transition-all duration-300 ${
                        isPlaying ? "animate-pulse" : "h-1 opacity-40"
                      }`}
                      style={{
                        height: isPlaying ? `${6 + ((bar * 5) % 8)}px` : "4px",
                        animationDelay: `${bar * 120}ms`,
                      }}
                    />
                  ))}
                </span>
              </div>
            </div>
          </div>

          {/* Transport Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleRepeat}
              title="Ulangi ayat ini"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border text-xs transition ${
                repeatAyat
                  ? "border-sky-500/40 bg-[#0071E3]/15 text-[#0071E3] dark:text-[#2997FF]"
                  : "border-black/10 text-neutral-600 hover:bg-black/5 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/10"
              }`}
            >
              <Repeat className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onPrev}
              disabled={currentAyat <= 1}
              title="Ayat sebelumnya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 text-neutral-700 transition hover:bg-black/5 disabled:opacity-40 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/10"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>

            <GlassButton
              size="sm"
              material="tinted"
              className="bg-[#0071E3] text-white"
              onClick={onTogglePlay}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </GlassButton>

            <button
              type="button"
              onClick={onNext}
              disabled={currentAyat >= totalAyat}
              title="Ayat berikutnya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 text-neutral-700 transition hover:bg-black/5 disabled:opacity-40 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/10"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleAutoNext}
              title="Lanjut otomatis ke ayat berikutnya"
              className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                autoNext
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "border-black/10 text-neutral-500 dark:border-white/10 dark:text-neutral-400"
              }`}
            >
              Auto
            </button>

            <button
              type="button"
              onClick={onStop}
              title="Tutup pemutar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 text-neutral-500 transition hover:bg-rose-500/10 hover:text-rose-600 dark:border-white/10 dark:text-neutral-400 dark:hover:text-rose-400"
            >
              <Square className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
