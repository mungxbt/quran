import React from "react";
import { ChevronUp, Pause, Play, Repeat, Repeat1, SkipBack, SkipForward, Square } from "lucide-react";
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassCard,
} from "./liquid-glass";
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuLabel,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuTrigger,
} from "./liquid-glass/glass-menu";

export type RepeatMode = "off" | "ayat" | "surah";

export const IBI_IDRIS_SURAHS: ReadonlySet<number> = new Set([
  2, 3, 15, 17, 18, 19, 20, 23, 25, 36, 55, 56, 67,
  78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90,
  91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103,
  104, 105, 106, 107, 108, 109, 110, 111, 112,
]);

export const QARIS = [
  {
    id: "ar.alafasy",
    name: "Mishary Rashid Alafasy",
    source: "islamic" as const,
    bitrate: 128,
    initials: "MR",
    avatar: "/mishary_rashid.jpeg",
    quranComRecitationId: 7 as number | null,
  },
  {
    id: "Yasser_Ad-Dussary_128kbps",
    name: "Yasser Al-Dosari",
    source: "everyayah" as const,
    bitrate: 128,
    initials: "YD",
    avatar: "",
    quranComRecitationId: null as number | null,
  },
  {
    id: "Nasser_Alqatami_128kbps",
    name: "Nasser Al-Qatami",
    source: "everyayah" as const,
    bitrate: 128,
    initials: "NQ",
    avatar: "",
    quranComRecitationId: null as number | null,
  },
  {
    id: "ar.shaatree",
    name: "Abu Bakr Ash-Shaatree",
    source: "islamic" as const,
    bitrate: 128,
    initials: "AS",
    avatar: "",
    quranComRecitationId: 4 as number | null,
  },
  {
    id: "ibrahim-idris",
    name: "Ibi Idris",
    source: "archive-surah" as const,
    bitrate: 128,
    initials: "II",
    avatar: "",
    quranComRecitationId: null as number | null,
  },
] as const;

export type QariId = (typeof QARIS)[number]["id"];

export function getQariWordSyncId(qariId: QariId): number | null {
  const qari = QARIS.find((q) => q.id === qariId);
  return qari?.quranComRecitationId ?? null;
}

export function isFullSurahQari(qariId: QariId): boolean {
  const qari = QARIS.find((q) => q.id === qariId);
  return qari?.source === "archive-surah";
}

export function isQariAvailableForSurah(qariId: QariId, surahNum: number): boolean {
  if (qariId === "ibrahim-idris") {
    return IBI_IDRIS_SURAHS.has(surahNum);
  }
  return true;
}

export function getQariAudioUrl(
  qariId: QariId,
  surahNum: number,
  ayatNum: number,
  globalNumber: number
): string {
  const qari = QARIS.find((q) => q.id === qariId) || QARIS[0];
  const s = String(surahNum).padStart(3, "0");
  if (qari.source === "archive-surah") {
    return `https://archive.org/download/ibrahim-idris/${s}.mp3`;
  }
  if (qari.source === "everyayah") {
    const a = String(ayatNum).padStart(3, "0");
    return `https://everyayah.com/data/${qari.id}/${s}${a}.mp3`;
  }
  return `https://cdn.islamic.network/quran/audio/${qari.bitrate}/${qari.id}/${globalNumber}.mp3`;
}

interface AudioPlayerBarProps {
  visible: boolean;
  dark: boolean;
  surahNum: number;
  surahName: string;
  currentAyat: number;
  totalAyat: number;
  isPlaying: boolean;
  repeatMode: RepeatMode;
  autoNext: boolean;
  qariId: QariId;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onChangeRepeatMode: (mode: RepeatMode) => void;
  onToggleAutoNext: () => void;
  onChangeQari: (id: QariId) => void;
  onStop: () => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  visible,
  dark,
  surahNum,
  surahName,
  currentAyat,
  totalAyat,
  isPlaying,
  repeatMode,
  autoNext,
  qariId,
  onTogglePlay,
  onPrev,
  onNext,
  onChangeRepeatMode,
  onToggleAutoNext,
  onChangeQari,
  onStop,
}) => {
  if (!visible) return null;

  const currentQari = QARIS.find((q) => q.id === qariId) || QARIS[0];
  const fullSurahMode = isFullSurahQari(qariId);

  const repeatLabel =
    repeatMode === "ayat" && !fullSurahMode
      ? "Ulangi Ayat"
      : repeatMode === "surah"
        ? "Ulangi Surah"
        : "Mode Ulangi";

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-50 px-3 pb-[env(safe-area-inset-bottom)] sm:bottom-4 sm:px-4 lg:pr-[22rem]">
      <div className="pointer-events-auto mx-auto max-w-2xl">
        <div className="relative rounded-[26px]">
        {/* Subtle outer prismatic mini-spectrum halo */}
        <div
          aria-hidden="true"
          className={`player-spectrum-ring pointer-events-none absolute -inset-[2px] rounded-[26px] blur-[8px] transition-opacity duration-500 ${
            isPlaying
              ? "opacity-35 dark:opacity-45"
              : "paused opacity-18 dark:opacity-22"
          }`}
        />
        {/* Crisp 1.5px outer spectrum rim */}
        <div
          className={`player-spectrum-ring relative rounded-[25.5px] p-[1.5px] shadow-[0_14px_34px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.05)] dark:shadow-2xl ${
            isPlaying ? "" : "paused"
          }`}
        >
          <GlassCard
            tint={dark ? 0.62 : 0.86}
            blur={4.5}
            className="rounded-[24px] px-3 py-2.5 sm:px-4 sm:py-3"
          >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          {/* Qari & Surah Info */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-2xl border border-black/10 bg-black/[0.06] shadow-sm dark:border-white/15 dark:bg-white/[0.08]">
              {currentQari.avatar ? (
                <img
                  src={currentQari.avatar}
                  alt={currentQari.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0071E3]/20 to-[#0071E3]/5 text-xs font-semibold tracking-tight text-[#0071E3] dark:from-[#2997FF]/25 dark:to-[#2997FF]/5 dark:text-[#2997FF]">
                  {currentQari.initials}
                </div>
              )}
              {isPlaying && (
                <span className="absolute right-1 bottom-1 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2997FF] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#0071E3] ring-1 ring-white/80" />
                </span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                  {surahName}
                </span>
                <span className="inline-flex h-5 shrink-0 items-center rounded-full border border-black/10 bg-black/[0.04] px-2 text-[11px] font-medium tabular-nums text-[#6e6e73] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#a1a1a6]">
                  {fullSurahMode ? "Full Surah" : `Ayat ${currentAyat}/${totalAyat}`}
                </span>
              </div>

              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#6e6e73] dark:text-[#a1a1a6]">
                <GlassMenu tempo="quick">
                  <GlassMenuTrigger
                    aria-label="Pilih Qari"
                    title="Ganti Qari"
                    className="!-ml-1.5 !h-5 !gap-1 !rounded-md !border-0 !bg-transparent !px-1.5 !text-xs !font-normal !text-[#6e6e73] hover:!bg-black/[0.05] hover:!text-[#1d1d1f] dark:!text-[#a1a1a6] dark:hover:!bg-white/[0.08] dark:hover:!text-[#f5f5f7]"
                  >
                    <span className="max-w-[160px] truncate">{currentQari.name}</span>
                    <ChevronUp strokeWidth={1.75} className="!h-3 !w-3 opacity-70" />
                  </GlassMenuTrigger>

                  <GlassMenuContent
                    side="top"
                    align="start"
                    sideOffset={10}
                    className="z-[60] min-w-[240px]"
                  >
                    <GlassMenuGroup>
                      <GlassMenuLabel>Pilih Qari</GlassMenuLabel>
                      <GlassMenuRadioGroup
                        value={qariId}
                        onValueChange={(val) => onChangeQari(val as QariId)}
                      >
                        {QARIS.map((q) => {
                          const available = isQariAvailableForSurah(q.id, surahNum);
                          return (
                            <GlassMenuRadioItem
                              key={q.id}
                              value={q.id}
                              disabled={!available}
                              className={!available ? "opacity-45" : ""}
                            >
                              <span className="flex items-center gap-1.5">
                                <span>{q.name}</span>
                                {q.quranComRecitationId && (
                                  <span className="rounded-full bg-[#0071E3]/12 px-1.5 py-0.5 text-[9px] font-semibold text-[#0071E3] dark:bg-[#2997FF]/20 dark:text-[#64D2FF]">
                                    Word Sync
                                  </span>
                                )}
                                {q.source === "archive-surah" && (
                                  <span className="text-[10px] opacity-60">
                                    {available ? "Full Surah" : "Belum tersedia"}
                                  </span>
                                )}
                              </span>
                            </GlassMenuRadioItem>
                          );
                        })}
                      </GlassMenuRadioGroup>
                    </GlassMenuGroup>
                  </GlassMenuContent>
                </GlassMenu>

                <span className="inline-flex h-3 shrink-0 items-end gap-0.5" aria-hidden="true">
                  {[0, 1, 2, 3].map((bar) => (
                    <span
                      key={bar}
                      className={`w-0.5 rounded-full bg-[#0071E3] transition-all duration-300 dark:bg-[#2997FF] ${
                        isPlaying ? "animate-pulse" : "h-1 opacity-35"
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

          {/* Unified Liquid Glass Transport Controls */}
          <div className="flex justify-center sm:justify-end">
          <GlassMenu tempo="quick">
            <GlassButtonGroup size="sm" aria-label="Kontrol pemutar audio">
              <GlassMenuTrigger asChild>
                <GlassButtonGroupItem
                  aria-label={repeatLabel}
                  title={repeatLabel}
                  className={
                    repeatMode !== "off" && !(fullSurahMode && repeatMode === "ayat")
                      ? "!text-[#0071E3] dark:!text-[#2997FF]"
                      : ""
                  }
                >
                  {repeatMode === "ayat" && !fullSurahMode ? (
                    <Repeat1 strokeWidth={1.5} className="h-3.5 w-3.5" />
                  ) : (
                    <Repeat strokeWidth={1.5} className="h-3.5 w-3.5" />
                  )}
                </GlassButtonGroupItem>
              </GlassMenuTrigger>

              <GlassButtonGroupSeparator />

              <GlassButtonGroupItem
                onClick={onPrev}
                disabled={fullSurahMode || currentAyat <= 1}
                aria-label="Ayat sebelumnya"
                title={fullSurahMode ? "Mode Full Surah" : "Ayat sebelumnya"}
              >
                <SkipBack strokeWidth={1.5} className="h-3.5 w-3.5" />
              </GlassButtonGroupItem>

              <GlassButtonGroupItem
                onClick={onTogglePlay}
                aria-label={isPlaying ? "Jeda" : "Putar"}
                title={isPlaying ? "Jeda" : "Putar"}
                className="!text-[#0071E3] dark:!text-[#2997FF]"
              >
                {isPlaying ? (
                  <Pause strokeWidth={1.5} className="h-4 w-4 fill-current" />
                ) : (
                  <Play strokeWidth={1.5} className="ml-0.5 h-4 w-4 fill-current" />
                )}
              </GlassButtonGroupItem>

              <GlassButtonGroupItem
                onClick={onNext}
                disabled={fullSurahMode || currentAyat >= totalAyat}
                aria-label="Ayat berikutnya"
                title={fullSurahMode ? "Mode Full Surah" : "Ayat berikutnya"}
              >
                <SkipForward strokeWidth={1.5} className="h-3.5 w-3.5" />
              </GlassButtonGroupItem>

              <GlassButtonGroupSeparator />

              <GlassButtonGroupItem
                onClick={onToggleAutoNext}
                disabled={fullSurahMode}
                aria-label="Lanjut otomatis ke ayat berikutnya"
                title={fullSurahMode ? "Otomatis penuh 1 surah" : "Lanjut otomatis ke ayat berikutnya"}
                className={`text-[11px] font-medium ${
                  autoNext && !fullSurahMode
                    ? "!text-[#0071E3] dark:!text-[#2997FF]"
                    : "opacity-60"
                }`}
              >
                Auto
              </GlassButtonGroupItem>

              <GlassButtonGroupItem
                onClick={onStop}
                aria-label="Tutup pemutar"
                title="Tutup pemutar"
                className="hover:!text-rose-600 dark:hover:!text-rose-400"
              >
                <Square strokeWidth={1.5} className="h-3 w-3" />
              </GlassButtonGroupItem>
            </GlassButtonGroup>

            <GlassMenuContent
              side="top"
              align="start"
              sideOffset={10}
              className="z-[60] min-w-[168px]"
            >
              <GlassMenuGroup>
                <GlassMenuLabel>Mode Ulangi</GlassMenuLabel>
                <GlassMenuRadioGroup
                  value={fullSurahMode && repeatMode === "ayat" ? "off" : repeatMode}
                  onValueChange={(val) => onChangeRepeatMode(val as RepeatMode)}
                >
                  <GlassMenuRadioItem value="off">Mati</GlassMenuRadioItem>
                  <GlassMenuRadioItem value="ayat" disabled={fullSurahMode} className={fullSurahMode ? "opacity-45" : ""}>
                    Ulangi 1 Ayat
                  </GlassMenuRadioItem>
                  <GlassMenuRadioItem value="surah">Ulangi 1 Surah</GlassMenuRadioItem>
                </GlassMenuRadioGroup>
              </GlassMenuGroup>
            </GlassMenuContent>
          </GlassMenu>
          </div>
        </div>
          </GlassCard>
        </div>
      </div>
      </div>
    </div>
  );
};
