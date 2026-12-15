import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
} from "lucide-react";
import { PageFlip } from "page-flip/dist/js/page-flip.module.js";
import { SURAHS } from "../data/quranData";
import { parseTajweedHtml } from "../lib/tajweed";
import { GlassButton, GlassCard, GlassTabs } from "./liquid-glass";

interface MushafVerse {
  verseKey: string;
  surahNum: number;
  ayatNum: number;
  juzNum: number;
  arabic: string;
  tajweedHtml: string;
  translation: string;
}

interface MushafPageData {
  pageNum: number;
  juzNum: number;
  surahNums: number[];
  verses: MushafVerse[];
}

interface MushafBookViewProps {
  dark: boolean;
  initialSurahNum?: number | null;
  onExitMushaf: (surahNum?: number, ayatNum?: number) => void;
  onArabicClick: (e: React.MouseEvent<HTMLDivElement>) => void;
}

type PaperTheme = "krem" | "terang";

const TOTAL_PAGES = 604;
const QURAN_COM_API = "https://api.quran.com/api/v4";
const pageCache = new Map<number, MushafPageData>();
const verseLookup = new Map<string, MushafVerse>();
const surahStartPageCache = new Map<number, number>();

function stripFootnotes(html: string): string {
  return html
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function fetchSurahStartPage(surahNum: number): Promise<number> {
  const cached = surahStartPageCache.get(surahNum);
  if (cached) return cached;
  try {
    const res = await fetch(`${QURAN_COM_API}/chapters/${surahNum}`);
    if (!res.ok) return 1;
    const json = await res.json();
    const startPage = Number(json?.chapter?.pages?.[0]) || 1;
    surahStartPageCache.set(surahNum, startPage);
    return startPage;
  } catch {
    return 1;
  }
}

async function fetchMushafPage(pageNum: number): Promise<MushafPageData> {
  const cached = pageCache.get(pageNum);
  if (cached) return cached;

  const url = `${QURAN_COM_API}/verses/by_page/${pageNum}?fields=text_uthmani,text_uthmani_tajweed,chapter_id,juz_number&translations=33&per_page=50`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Gagal memuat halaman ${pageNum}`);
  const json = await res.json();
  const rawVerses: Array<{
    verse_key: string;
    verse_number: number;
    chapter_id?: number;
    juz_number?: number;
    text_uthmani?: string;
    text_uthmani_tajweed?: string;
    translations?: Array<{ text?: string }>;
  }> = json?.verses || [];

  const surahSet = new Set<number>();
  const verses: MushafVerse[] = rawVerses.map((v) => {
    const [sStr] = (v.verse_key || "1:1").split(":");
    const surahNum = Number(v.chapter_id || sStr) || 1;
    surahSet.add(surahNum);
    const plain = v.text_uthmani || "";
    const tjRaw = (v.text_uthmani_tajweed || plain)
      .replace(/<span\s+class=["']?end["']?[^>]*>[\s\S]*?<\/span>/gi, "")
      .trim();
    const transRaw = v.translations?.[0]?.text || "";
    const verseObj: MushafVerse = {
      verseKey: v.verse_key,
      surahNum,
      ayatNum: v.verse_number,
      juzNum: v.juz_number || 1,
      arabic: plain,
      tajweedHtml: parseTajweedHtml(tjRaw),
      translation: stripFootnotes(transRaw),
    };
    verseLookup.set(verseObj.verseKey, verseObj);
    return verseObj;
  });

  const data: MushafPageData = {
    pageNum,
    juzNum: verses[0]?.juzNum || 1,
    surahNums: Array.from(surahSet),
    verses,
  };
  pageCache.set(pageNum, data);
  return data;
}

function toOddRightPage(page: number): number {
  const clamped = Math.max(1, Math.min(TOTAL_PAGES, Math.floor(page)));
  return clamped % 2 === 1 ? clamped : clamped - 1;
}

// Reversed RTL mapping for StPageFlip:
// idx = 604 - mushafPage  =>  spread [602, 603] shows Page 2 (left) & Page 1 (right)
function mushafRightToFlipIndex(rightPage: number): number {
  return Math.max(0, Math.min(TOTAL_PAGES - 2, TOTAL_PAGES - 1 - rightPage));
}

function flipIndexToMushafRight(idx: number): number {
  const evenLeft = idx % 2 === 0 ? idx : idx - 1;
  return toOddRightPage(TOTAL_PAGES - 1 - evenLeft);
}

function getThemeColors(paperTheme: PaperTheme) {
  if (paperTheme === "krem") {
    return {
      pageBg: "#faf4e6",
      frameBorder: "#d8c59e",
      headerText: "#7a5d31",
      ink: "#22190d",
      bannerBg: "rgba(241, 229, 202, 0.85)",
      bannerBorder: "#d5be90",
      bannerText: "#3c2b14",
      ayatMark: "#9a6d28",
      spineShadowRight: "inset 18px 0 28px -14px rgba(92,70,42,0.22)",
      spineShadowLeft: "inset -18px 0 28px -14px rgba(92,70,42,0.22)",
    };
  }
  return {
    pageBg: "#ffffff",
    frameBorder: "rgba(0,0,0,0.09)",
    headerText: "#6e6e73",
    ink: "#1d1d1f",
    bannerBg: "rgba(245, 245, 247, 0.92)",
    bannerBorder: "rgba(0,0,0,0.08)",
    bannerText: "#1d1d1f",
    ayatMark: "#0071E3",
    spineShadowRight: "inset 18px 0 26px -14px rgba(0,0,0,0.12)",
    spineShadowLeft: "inset -18px 0 26px -14px rgba(0,0,0,0.12)",
  };
}

function buildPageHtml(
  pageNum: number,
  data: MushafPageData | null,
  paperTheme: PaperTheme,
  showTajwid: boolean
): string {
  const c = getThemeColors(paperTheme);
  const isRight = pageNum % 2 === 1;
  const spineShadow = isRight ? c.spineShadowRight : c.spineShadowLeft;

  if (!data) {
    return `
      <div style="width:100%;height:100%;background:${c.pageBg};box-shadow:${spineShadow};padding:22px;box-sizing:border-box;display:flex;flex-direction:column;">
        <div style="flex:1;border:1px solid ${c.frameBorder};border-radius:16px;padding:18px 20px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:10px;color:${c.headerText};font-size:12px;">
          <div style="opacity:0.55;">Memuat halaman ${pageNum}…</div>
        </div>
      </div>
    `;
  }

  const primarySurah = SURAHS.find((s) => s.n === data.surahNums[0]);
  const headerLeft = primarySurah ? `${primarySurah.n}. ${escapeHtml(primarySurah.l)}` : "—";
  const headerCenter = primarySurah ? primarySurah.a : "";

  const versesHtml = data.verses
    .map((v) => {
      const sMeta = SURAHS.find((s) => s.n === v.surahNum);
      let chunk = "";

      if (v.ayatNum === 1 && sMeta) {
        chunk += `
          <div dir="rtl" style="margin:10px 0 8px;border:1px solid ${c.bannerBorder};background:${c.bannerBg};color:${c.bannerText};border-radius:12px;padding:6px 14px;display:flex;align-items:center;justify-content:space-between;font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;font-size:11px;">
            <span style="opacity:0.75;">${escapeHtml(sMeta.t)}</span>
            <span class="font-mushaf" style="font-size:19px;font-weight:400;">سُورَةُ ${sMeta.a}</span>
            <span style="opacity:0.75;">${sMeta.ay} Ayat</span>
          </div>
        `;
        if (v.surahNum !== 1 && v.surahNum !== 9) {
          chunk += `<div style="text-align:center;font-size:20px;line-height:1.95;margin-bottom:6px;opacity:0.92;">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>`;
        }
      }

      const body = showTajwid ? v.tajweedHtml : escapeHtml(v.arabic);
      const ayahNumAr = v.ayatNum.toLocaleString("ar-EG");
      chunk += `<span data-verse-key="${v.verseKey}" style="cursor:pointer;border-radius:6px;transition:background 0.15s;" title="QS. ${escapeHtml(
        sMeta?.l || String(v.surahNum)
      )}:${v.ayatNum} — Klik untuk terjemahan">${body} <span style="color:${c.ayatMark};font-size:0.76em;margin:0 2px;">﴿${ayahNumAr}﴾</span> </span>`;
      return chunk;
    })
    .join("");

  // Count base Arabic letters (excluding harakat/diacritics) so short pages (Hal. 1-2) render lush & full
  const baseLetters = data.verses.reduce(
    (sum, v) =>
      sum + v.arabic.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\s]/g, "").length,
    0
  );
  const bannerCount = data.verses.filter((v) => v.ayatNum === 1).length;
  const effectiveLoad = baseLetters + bannerCount * 65;
  const arabFontSize =
    effectiveLoad < 220
      ? 33
      : effectiveLoad < 360
      ? 29
      : effectiveLoad < 520
      ? 25.5
      : effectiveLoad < 680
      ? 23.5
      : 21.5;
  const arabLineHeight =
    effectiveLoad < 260 ? 2.4 : effectiveLoad < 520 ? 2.25 : 2.12;

  return `
    <div style="width:100%;height:100%;background:${c.pageBg};box-shadow:${spineShadow};padding:18px 20px;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;">
      <div style="flex:1;border:1px solid ${c.frameBorder};border-radius:14px;padding:12px 18px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid ${c.frameBorder};padding-bottom:7px;margin-bottom:6px;font-size:11px;font-weight:500;color:${c.headerText};">
          <span>${headerLeft}</span>
          <span class="font-mushaf" style="font-size:15px;">${headerCenter}</span>
          <span style="font-variant-numeric:tabular-nums;">Juz ${data.juzNum}</span>
        </div>
        <div data-mushaf-scroll style="flex:1;overflow:hidden;display:flex;align-items:center;">
          <div data-mushaf-text dir="rtl" class="font-mushaf" style="width:100%;text-align:justify;text-align-last:center;font-size:${arabFontSize}px;line-height:${arabLineHeight};color:${c.ink};padding:2px;">
            ${versesHtml}
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:center;gap:8px;border-top:1px solid ${c.frameBorder};padding-top:7px;margin-top:6px;font-size:11px;font-weight:500;font-variant-numeric:tabular-nums;color:${c.headerText};">
          <span class="font-mushaf" style="font-size:15px;">${pageNum.toLocaleString("ar-EG")}</span>
          <span style="opacity:0.4;">·</span>
          <span>Hal. ${pageNum}</span>
        </div>
      </div>
    </div>
  `;
}

function fitPageTypography(el: HTMLElement) {
  const scrollBox = el.querySelector("[data-mushaf-scroll]") as HTMLElement | null;
  const textBox = el.querySelector("[data-mushaf-text]") as HTMLElement | null;
  if (!scrollBox || !textBox || scrollBox.clientHeight < 100) return;
  let fs = parseFloat(textBox.style.fontSize) || 23;
  let lh = parseFloat(textBox.style.lineHeight) || 2.15;
  let guard = 0;
  while (scrollBox.scrollHeight > scrollBox.clientHeight + 1 && fs > 14.5 && guard < 24) {
    fs = Math.round((fs - 0.5) * 10) / 10;
    if (lh > 1.88) lh = Math.round((lh - 0.04) * 100) / 100;
    textBox.style.fontSize = `${fs}px`;
    textBox.style.lineHeight = String(lh);
    guard++;
  }
}

export const MushafBookView: React.FC<MushafBookViewProps> = ({
  dark,
  initialSurahNum,
  onExitMushaf,
  onArabicClick,
}) => {
  const [rightPage, setRightPage] = useState<number>(1);
  const [pageInput, setPageInput] = useState<string>("1");
  const [paperTheme, setPaperTheme] = useState<PaperTheme>("krem");
  const [showTajwid, setShowTajwid] = useState<boolean>(false);
  const [selectedVerse, setSelectedVerse] = useState<MushafVerse | null>(null);
  const [bookReady, setBookReady] = useState<boolean>(false);

  const bookContainerRef = useRef<HTMLDivElement | null>(null);
  const pageFlipRef = useRef<PageFlip | null>(null);
  const pageNodesRef = useRef<HTMLDivElement[]>([]);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const paperThemeRef = useRef(paperTheme);
  paperThemeRef.current = paperTheme;
  const showTajwidRef = useRef(showTajwid);
  showTajwidRef.current = showTajwid;

  const leftPage = rightPage + 1 <= TOTAL_PAGES ? rightPage + 1 : null;

  // Populate active window of 6 pages (prev spread, current spread, next spread) into StPageFlip DOM nodes
  const syncWindowPages = useCallback(
    async (centerRightPage: number) => {
      const nodes = pageNodesRef.current;
      if (nodes.length !== TOTAL_PAGES) return;

      const theme = paperThemeRef.current;
      const tj = showTajwidRef.current;

      const windowPages = [
        centerRightPage - 2,
        centerRightPage - 1,
        centerRightPage,
        centerRightPage + 1,
        centerRightPage + 2,
        centerRightPage + 3,
      ].filter((p) => p >= 1 && p <= TOTAL_PAGES);

      // Paint cached pages or placeholders immediately
      for (const p of windowPages) {
        const idx = TOTAL_PAGES - p;
        const el = nodes[idx];
        if (!el) continue;
        el.innerHTML = buildPageHtml(p, pageCache.get(p) || null, theme, tj);
        if (pageCache.has(p)) {
          requestAnimationFrame(() => fitPageTypography(el));
        }
      }

      // Fetch any uncached pages in the 6-page window
      await Promise.all(
        windowPages.map(async (p) => {
          try {
            const data = await fetchMushafPage(p);
            const idx = TOTAL_PAGES - p;
            const el = pageNodesRef.current[idx];
            if (el) {
              el.innerHTML = buildPageHtml(
                p,
                data,
                paperThemeRef.current,
                showTajwidRef.current
              );
              requestAnimationFrame(() => fitPageTypography(el));
            }
          } catch {
            // ignore transient network errors
          }
        })
      );
    },
    []
  );

  // Initialize StPageFlip once on mount
  useEffect(() => {
    const container = bookContainerRef.current;
    if (!container) return;

    let disposed = false;
    let flipInstance: PageFlip | null = null;

    (async () => {
      let startRight = 1;
      if (initialSurahNum) {
        const p = await fetchSurahStartPage(initialSurahNum);
        startRight = toOddRightPage(p);
      }
      if (disposed) return;

      setRightPage(startRight);
      setPageInput(String(startRight));

      // Create 604 lightweight page nodes in reversed RTL order (idx 0 = Page 604, idx 603 = Page 1)
      container.innerHTML = "";
      const nodes: HTMLDivElement[] = [];
      const bg = getThemeColors(paperThemeRef.current).pageBg;

      for (let idx = 0; idx < TOTAL_PAGES; idx++) {
        const el = document.createElement("div");
        el.className = "stf-mushaf-page";
        el.style.backgroundColor = bg;
        el.style.overflow = "hidden";
        container.appendChild(el);
        nodes.push(el);
      }
      pageNodesRef.current = nodes;

      const startIdx = mushafRightToFlipIndex(startRight);

      flipInstance = new PageFlip(container, {
        width: 560,
        height: 760,
        size: "stretch",
        minWidth: 380,
        maxWidth: 640,
        minHeight: 540,
        maxHeight: 820,
        showCover: false,
        usePortrait: false,
        drawShadow: true,
        maxShadowOpacity: 0.65,
        flippingTime: 620,
        useMouseEvents: true,
        clickEventForward: true,
        showPageCorners: false,
        disableFlipByClick: true,
        swipeDistance: 20,
        startPage: startIdx,
      });

      flipInstance.loadFromHTML(nodes);
      flipInstance.on("flip", (e) => {
        const newIdx = Number(e?.data);
        if (Number.isNaN(newIdx)) return;
        const newRight = flipIndexToMushafRight(newIdx);
        setRightPage(newRight);
        setPageInput(String(newRight));
        setSelectedVerse(null);
      });

      pageFlipRef.current = flipInstance;
      setBookReady(true);
      await syncWindowPages(startRight);
    })();

    return () => {
      disposed = true;
      pageFlipRef.current = null;
      pageNodesRef.current = [];
      if (flipInstance) {
        try {
          flipInstance.destroy();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, [initialSurahNum, syncWindowPages]);

  // Re-render active window whenever current spread, paper theme, or tajwid toggle changes
  useEffect(() => {
    if (!bookReady) return;
    syncWindowPages(rightPage);
  }, [bookReady, rightPage, paperTheme, showTajwid, syncWindowPages]);

  const goNextSpread = useCallback(() => {
    if (rightPage >= TOTAL_PAGES - 1) return;
    pageFlipRef.current?.flipPrev("top");
  }, [rightPage]);

  const goPrevSpread = useCallback(() => {
    if (rightPage <= 1) return;
    pageFlipRef.current?.flipNext("top");
  }, [rightPage]);

  const jumpToPage = useCallback((targetPage: number) => {
    const odd = toOddRightPage(targetPage);
    setRightPage(odd);
    setPageInput(String(odd));
    setSelectedVerse(null);
    pageFlipRef.current?.turnToPage(mushafRightToFlipIndex(odd));
  }, []);

  // Natural RTL keyboard page turns: ArrowLeft = Next page, ArrowRight = Previous page
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goNextSpread();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goPrevSpread();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNextSpread, goPrevSpread]);

  const handleBookClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Ignore if user dragged to flip a page
    if (pointerDownPosRef.current) {
      const dx = Math.abs(e.clientX - pointerDownPosRef.current.x);
      const dy = Math.abs(e.clientY - pointerDownPosRef.current.y);
      if (dx > 8 || dy > 8) return;
    }

    const target = e.target as HTMLElement;
    if (showTajwid && target.closest("[data-tj]")) {
      onArabicClick(e);
      return;
    }

    const verseEl = target.closest("[data-verse-key]") as HTMLElement | null;
    if (verseEl) {
      const key = verseEl.getAttribute("data-verse-key") || "";
      const found = verseLookup.get(key);
      if (found) setSelectedVerse(found);
    }
  };

  const frameStyle =
    paperTheme === "krem"
      ? "border-[#c9b386] bg-[#e9dcbf] shadow-[0_30px_76px_rgba(92,70,42,0.28),inset_6px_0_0_rgba(255,250,240,0.6),inset_-6px_0_0_rgba(255,250,240,0.6)]"
      : "border-black/[0.12] bg-[#e4e5ea] shadow-[0_26px_68px_rgba(15,23,42,0.16),inset_6px_0_0_rgba(255,255,255,0.7),inset_-6px_0_0_rgba(255,255,255,0.7)]";

  return (
    <div className="mx-auto max-w-[1280px] space-y-4 pb-16">
      {/* Mushaf Top Control Bar */}
      <GlassCard
        tint={dark ? 0.65 : 0.86}
        blur={3.5}
        className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] px-4 py-2.5"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
            <BookOpen strokeWidth={1.7} className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
            <span>Mode Mushaf</span>
          </div>
          <span className="text-xs text-[#86868b]">
            Hal. {rightPage}–{leftPage ?? rightPage} / 604 · Tarik sudut halaman untuk membalik
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Paper Theme */}
          <GlassTabs
            aria-label="Tema kertas mushaf"
            size="sm"
            value={paperTheme}
            onValueChange={(v) => setPaperTheme(v as PaperTheme)}
            options={[
              { value: "krem", label: "Krem" },
              { value: "terang", label: "Terang" },
            ]}
          />

          {/* Tajwid Toggle */}
          <button
            type="button"
            onClick={() => setShowTajwid((v) => !v)}
            className={`h-8 rounded-full border px-3 text-xs font-medium transition ${
              showTajwid
                ? "border-[#0071E3]/40 bg-[#0071E3]/12 text-[#0071E3] dark:border-[#2997FF]/40 dark:bg-[#2997FF]/18 dark:text-[#64D2FF]"
                : "border-black/[0.08] text-[#6e6e73] dark:border-white/[0.10] dark:text-[#a1a1a6]"
            }`}
          >
            Tajwid
          </button>

          {/* Direct Page Jump */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const num = Number(pageInput);
              if (num >= 1 && num <= TOTAL_PAGES) {
                jumpToPage(num);
              }
            }}
            className="flex items-center gap-1"
          >
            <input
              type="number"
              min={1}
              max={TOTAL_PAGES}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              aria-label="Lompat ke halaman mushaf"
              className="h-8 w-16 rounded-full border border-black/[0.08] bg-black/[0.04] px-2.5 text-center text-xs font-medium tabular-nums text-[#1d1d1f] focus:border-[#0071E3] focus:bg-white focus:outline-none dark:border-white/[0.10] dark:bg-white/[0.06] dark:text-[#f5f5f7] dark:focus:border-[#2997FF]"
            />
          </form>

          <GlassButton
            size="sm"
            onClick={() => onExitMushaf(pageCache.get(rightPage)?.surahNums[0])}
          >
            Mode Kartu
          </GlassButton>
        </div>
      </GlassCard>

      {/* StPageFlip Realistic Curved-Paper Open Book */}
      <div
        className={`relative mx-auto overflow-hidden rounded-[26px] border p-2.5 sm:p-3 ${frameStyle}`}
        onPointerDown={(e) => {
          pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
        }}
        onClick={handleBookClick}
      >
        <div
          ref={bookContainerRef}
          className="mx-auto w-full max-w-[1220px] select-none"
        />
      </div>

      {/* Selected Ayat Quick Translation Drawer */}
      {selectedVerse && (
        <GlassCard
          tint={dark ? 0.72 : 0.92}
          blur={3.5}
          className="flex flex-wrap items-start justify-between gap-4 rounded-[22px] p-4 shadow-lg"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0071E3] dark:text-[#64D2FF]">
              <span>
                QS. {SURAHS.find((s) => s.n === selectedVerse.surahNum)?.l || selectedVerse.surahNum}{" "}
                : {selectedVerse.ayatNum}
              </span>
              <span className="text-[#86868b]">· Juz {selectedVerse.juzNum}</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-[#1d1d1f] dark:text-[#f5f5f7]">
              {selectedVerse.translation}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <GlassButton
              size="sm"
              onClick={() => onExitMushaf(selectedVerse.surahNum, selectedVerse.ayatNum)}
            >
              <span className="inline-flex items-center gap-1.5">
                <ExternalLink strokeWidth={1.6} className="h-3.5 w-3.5" />
                Buka Ayat
              </span>
            </GlassButton>
            <button
              type="button"
              onClick={() => setSelectedVerse(null)}
              aria-label="Tutup terjemahan"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#86868b] hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X strokeWidth={1.6} className="h-4 w-4" />
            </button>
          </div>
        </GlassCard>
      )}

      {/* RTL Page Turn Navigation (Left = Next, Right = Prev) */}
      <div className="flex items-center justify-between gap-3">
        <GlassButton
          size="md"
          disabled={rightPage >= TOTAL_PAGES - 1}
          onClick={goNextSpread}
        >
          <span className="inline-flex items-center gap-1.5">
            <ChevronLeft strokeWidth={1.6} className="h-4 w-4" />
            Halaman Berikutnya ({Math.min(603, rightPage + 2)}–{Math.min(604, rightPage + 3)})
          </span>
        </GlassButton>

        <span className="text-xs text-[#86868b]">
          Tarik sudut kertas dengan mouse atau tekan{" "}
          <kbd className="rounded border border-black/15 px-1.5 py-0.5 text-[11px] dark:border-white/15">
            ←
          </kbd>{" "}
          <kbd className="rounded border border-black/15 px-1.5 py-0.5 text-[11px] dark:border-white/15">
            →
          </kbd>
        </span>

        <GlassButton
          size="md"
          disabled={rightPage <= 1}
          onClick={goPrevSpread}
        >
          <span className="inline-flex items-center gap-1.5">
            Halaman Sebelumnya ({Math.max(1, rightPage - 2)}–{Math.max(2, rightPage - 1)})
            <ChevronRight strokeWidth={1.6} className="h-4 w-4" />
          </span>
        </GlassButton>
      </div>
    </div>
  );
};
