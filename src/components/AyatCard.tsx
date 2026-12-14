import React from "react";
import { Bookmark, Check, Play, Share2 } from "lucide-react";
import type { AyahWord } from "../lib/wordSync";

export interface AyahItem {
  numberInSurah: number;
  globalNumber: number;
  arabic: string;
  tajweedHtml: string;
  translation: string;
  latin: string;
  words?: AyahWord[];
}

interface AyatCardProps {
  ayah: AyahItem;
  surahNum: number;
  surahName: string;
  isRead: boolean;
  isBookmarked: boolean;
  isCurrentlyPlaying: boolean;
  isHighlighted: boolean;
  activeWordPos: number | null;
  showTajwid: boolean;
  showLatin: boolean;
  showTerjemah: boolean;
  onPlay: (numberInSurah: number) => void;
  onShare: (payload: {
    surahName: string;
    surahNum: number;
    ayatNum: number;
    arabicText: string;
    translationText: string;
  }) => void;
  onToggleBookmark: (ayatNum: number) => void;
  onMarkRead: (ayatNum: number) => void;
  onArabicClick: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export const AyatCard = React.memo<AyatCardProps>(function AyatCard({
  ayah,
  surahNum,
  surahName,
  isRead,
  isBookmarked,
  isCurrentlyPlaying,
  isHighlighted,
  activeWordPos,
  showTajwid,
  showLatin,
  showTerjemah,
  onPlay,
  onShare,
  onToggleBookmark,
  onMarkRead,
  onArabicClick,
}) {
  return (
    <article
      id={`ayat-card-${ayah.numberInSurah}`}
      onDoubleClick={() => onMarkRead(ayah.numberInSurah)}
      title="Double-tap untuk menandai ayat sudah dibaca"
      className={`ayat-card-opt relative overflow-hidden rounded-[22px] border p-5 transition-colors sm:p-6 ${
        isHighlighted ? "animate-ayat-blink " : ""
      }${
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
            isCurrentlyPlaying ? "bg-[#0071E3] dark:bg-[#2997FF]" : "bg-emerald-500"
          }`}
        />
      )}

      <div className="mb-4 flex items-center justify-between gap-2">
        <span className="inline-flex h-7 items-center rounded-full border border-black/10 bg-black/[0.03] px-2.5 text-[11px] font-medium tabular-nums text-zinc-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400">
          {surahNum}:{ayah.numberInSurah}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPlay(ayah.numberInSurah)}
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
              onShare({
                surahName,
                surahNum,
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
            onClick={() => onToggleBookmark(ayah.numberInSurah)}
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
            onClick={() => onMarkRead(ayah.numberInSurah)}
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
          onClick={showTajwid ? onArabicClick : undefined}
          className="font-mushaf text-right text-[25px] leading-[2.3] text-[#1d1d1f] sm:text-[30px] sm:leading-[2.35] dark:text-[#f5f5f7]"
        >
          {ayah.words.map((w) => {
            const isActiveWord = isCurrentlyPlaying && activeWordPos === w.position;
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
          onClick={onArabicClick}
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
});
