import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, Share2, Type, X } from "lucide-react";
import { SURAHS } from "../data/quranData";
import {
  GlassButton,
  GlassCard,
  GlassTabs,
} from "./liquid-glass";

interface ShareAyatModalProps {
  open: boolean;
  dark: boolean;
  surahName: string;
  surahNum: number;
  ayatNum: number;
  arabicText: string;
  translationText: string;
  onClose: () => void;
}

type ShareThemeId = "obsidian" | "porcelain" | "parchment" | "midnight";
type ShareRatio = "portrait" | "feed" | "square";

interface ThemePalette {
  id: ShareThemeId;
  label: string;
  swatch: string;
  bg1: string;
  bg2: string;
  glow1: string;
  glow2: string;
  cardFill: string;
  cardBorder: string;
  cardSpecular: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
  arab: string;
  ayatMark: string;
  divider: string;
  trans: string;
  brand: string;
  isLight: boolean;
}

const THEMES: readonly ThemePalette[] = [
  {
    id: "obsidian",
    label: "Obsidian",
    swatch: "linear-gradient(135deg, #0b0d12 0%, #1c2230 100%)",
    bg1: "#050608",
    bg2: "#0e1118",
    glow1: "rgba(41, 151, 255, 0.22)",
    glow2: "rgba(120, 140, 255, 0.11)",
    cardFill: "rgba(255, 255, 255, 0.045)",
    cardBorder: "rgba(255, 255, 255, 0.12)",
    cardSpecular: "rgba(255, 255, 255, 0.28)",
    pillBg: "rgba(41, 151, 255, 0.14)",
    pillBorder: "rgba(41, 151, 255, 0.28)",
    pillText: "#64D2FF",
    arab: "#F5F5F7",
    ayatMark: "#2997FF",
    divider: "rgba(255, 255, 255, 0.14)",
    trans: "#B0B3BC",
    brand: "rgba(245, 245, 247, 0.45)",
    isLight: false,
  },
  {
    id: "porcelain",
    label: "Porcelain",
    swatch: "linear-gradient(135deg, #ffffff 0%, #e5e7ef 100%)",
    bg1: "#FBFBFD",
    bg2: "#EAEBF2",
    glow1: "rgba(0, 113, 227, 0.12)",
    glow2: "rgba(148, 163, 184, 0.14)",
    cardFill: "rgba(255, 255, 255, 0.80)",
    cardBorder: "rgba(0, 0, 0, 0.07)",
    cardSpecular: "rgba(255, 255, 255, 0.95)",
    pillBg: "rgba(0, 113, 227, 0.09)",
    pillBorder: "rgba(0, 113, 227, 0.20)",
    pillText: "#0071E3",
    arab: "#1D1D1F",
    ayatMark: "#0071E3",
    divider: "rgba(0, 0, 0, 0.10)",
    trans: "#515154",
    brand: "rgba(29, 29, 31, 0.45)",
    isLight: true,
  },
  {
    id: "parchment",
    label: "Mushaf",
    swatch: "linear-gradient(135deg, #f8f1e1 0%, #e3d1af 100%)",
    bg1: "#F7F1E3",
    bg2: "#E9DCC1",
    glow1: "rgba(180, 130, 55, 0.18)",
    glow2: "rgba(255, 248, 232, 0.55)",
    cardFill: "rgba(255, 252, 245, 0.72)",
    cardBorder: "rgba(120, 83, 24, 0.15)",
    cardSpecular: "rgba(255, 255, 255, 0.85)",
    pillBg: "rgba(154, 109, 40, 0.10)",
    pillBorder: "rgba(154, 109, 40, 0.24)",
    pillText: "#8C5E1A",
    arab: "#23190D",
    ayatMark: "#9A6D28",
    divider: "rgba(120, 83, 24, 0.16)",
    trans: "#5B462A",
    brand: "rgba(91, 70, 42, 0.55)",
    isLight: true,
  },
  {
    id: "midnight",
    label: "Emerald",
    swatch: "linear-gradient(135deg, #05161a 0%, #0d3b3e 100%)",
    bg1: "#041013",
    bg2: "#081F25",
    glow1: "rgba(52, 211, 153, 0.18)",
    glow2: "rgba(56, 189, 248, 0.12)",
    cardFill: "rgba(255, 255, 255, 0.045)",
    cardBorder: "rgba(167, 243, 208, 0.13)",
    cardSpecular: "rgba(167, 243, 208, 0.28)",
    pillBg: "rgba(52, 211, 153, 0.13)",
    pillBorder: "rgba(52, 211, 153, 0.28)",
    pillText: "#6EE7B7",
    arab: "#F3F8F6",
    ayatMark: "#34D399",
    divider: "rgba(167, 243, 208, 0.16)",
    trans: "#A6C2BE",
    brand: "rgba(243, 248, 246, 0.45)",
    isLight: false,
  },
];

const RATIO_DIMENSIONS: Record<ShareRatio, { w: number; h: number }> = {
  portrait: { w: 1080, h: 1920 },
  feed: { w: 1080, h: 1350 },
  square: { w: 1080, h: 1080 },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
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

export const ShareAyatModal: React.FC<ShareAyatModalProps> = ({
  open,
  dark,
  surahName,
  surahNum,
  ayatNum,
  arabicText,
  translationText,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [themeId, setThemeId] = useState<ShareThemeId>(dark ? "obsidian" : "porcelain");
  const [ratio, setRatio] = useState<ShareRatio>("portrait");
  const [showTranslation, setShowTranslation] = useState(true);
  const [showArabicSurah, setShowArabicSurah] = useState(true);
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const surahMeta = useMemo(
    () => SURAHS.find((s) => s.n === surahNum) || null,
    [surahNum]
  );

  const palette = useMemo(
    () => THEMES.find((t) => t.id === themeId) || THEMES[0],
    [themeId]
  );

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    let cancelled = false;

    const renderCard = async () => {
      try {
        await Promise.all([
          document.fonts.ready,
          document.fonts.load('400 56px "LPMQ IsepMisbah"').catch(() => []),
          document.fonts.load('400 28px "Instrument Serif"').catch(() => []),
        ]);
      } catch {
        // proceed with available fonts
      }

      if (cancelled || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { w, h } = RATIO_DIMENSIONS[ratio];
      canvas.width = w;
      canvas.height = h;

      // 1. Base editorial gradient background
      const bgGrad = ctx.createLinearGradient(0, 0, w * 0.35, h);
      bgGrad.addColorStop(0, palette.bg1);
      bgGrad.addColorStop(1, palette.bg2);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Soft ambient radial glows (Apple studio lighting feel)
      const g1 = ctx.createRadialGradient(w * 0.82, h * 0.16, 0, w * 0.82, h * 0.16, w * 0.78);
      g1.addColorStop(0, palette.glow1);
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(w * 0.16, h * 0.86, 0, w * 0.16, h * 0.86, w * 0.72);
      g2.addColorStop(0, palette.glow2);
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      // 3. Inner Liquid Glass Frame
      const outerPadX = 64;
      const outerPadTop = ratio === "portrait" ? 132 : ratio === "feed" ? 88 : 68;
      const footerSpace = ratio === "portrait" ? 156 : 112;
      const cardX = outerPadX;
      const cardY = outerPadTop;
      const cardW = w - outerPadX * 2;
      const cardH = h - outerPadTop - footerSpace;
      const cardRadius = 48;

      ctx.save();
      if (palette.isLight) {
        ctx.shadowColor = "rgba(15, 23, 42, 0.08)";
        ctx.shadowBlur = 48;
        ctx.shadowOffsetY = 20;
      } else {
        ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
        ctx.shadowBlur = 56;
        ctx.shadowOffsetY = 24;
      }
      drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, cardRadius);
      ctx.fillStyle = palette.cardFill;
      ctx.fill();
      ctx.restore();

      // Subtle inner border
      drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, cardRadius);
      ctx.strokeStyle = palette.cardBorder;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Specular top rim highlight (signature Liquid Glass sheen)
      ctx.save();
      drawRoundedRectPath(ctx, cardX + 1, cardY + 1, cardW - 2, cardH - 2, cardRadius - 1);
      ctx.clip();
      const rimGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
      rimGrad.addColorStop(0, "rgba(255,255,255,0)");
      rimGrad.addColorStop(0.5, palette.cardSpecular);
      rimGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = rimGrad;
      ctx.fillRect(cardX, cardY, cardW, 2.5);
      ctx.restore();

      // 4. Adaptive typography layout (guarantees crisp, non-overlapping Arabic readability)
      const contentMaxW = cardW - 144;
      const maxContentH = cardH - 168;
      const ayahNumAr = ayatNum.toLocaleString("ar-EG");
      const fullArabic = `${arabicText.trim()} ﴿${ayahNumAr}﴾`;
      const cleanTrans = translationText.trim();

      const pillH = 54;
      const arabicSurahBlockH = showArabicSurah && surahMeta?.a ? 58 : 0;
      const headerToArabGap = ratio === "square" ? 44 : 58;
      const dividerBlockH = showTranslation && cleanTrans ? 64 : 0;

      const candidateSizes =
        ratio === "portrait"
          ? [68, 62, 56, 50, 46, 42, 38, 34]
          : ratio === "feed"
          ? [62, 56, 50, 46, 42, 38, 34, 31]
          : [56, 50, 46, 42, 38, 34, 31, 28];

      let chosenArabSize = candidateSizes[candidateSizes.length - 1];
      let chosenArabLH = Math.round(chosenArabSize * 2.1);
      let chosenArabLines: string[] = [];
      let chosenTransSize = 26;
      let chosenTransLH = 42;
      let chosenTransLines: string[] = [];

      for (const arabSize of candidateSizes) {
        const arabLH = Math.round(arabSize * 2.12);
        ctx.direction = "rtl";
        ctx.font = `400 ${arabSize}px "LPMQ IsepMisbah", "Noto Naskh Arabic", serif`;
        const aLines = wrapCanvasText(ctx, fullArabic, contentMaxW);

        const transSize = Math.max(23, Math.min(31, Math.round(arabSize * 0.54)));
        const transLH = Math.round(transSize * 1.58);
        ctx.direction = "ltr";
        ctx.font = `400 ${transSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
        const tLines =
          showTranslation && cleanTrans
            ? wrapCanvasText(ctx, `“${cleanTrans}”`, contentMaxW - 16)
            : [];

        const totalH =
          pillH +
          arabicSurahBlockH +
          headerToArabGap +
          aLines.length * arabLH +
          dividerBlockH +
          tLines.length * transLH;

        chosenArabSize = arabSize;
        chosenArabLH = arabLH;
        chosenArabLines = aLines;
        chosenTransSize = transSize;
        chosenTransLH = transLH;
        chosenTransLines = tLines;

        if (totalH <= maxContentH) {
          break;
        }
      }

      // Graceful cap only for exceptionally long ayat (e.g., Al-Baqarah 282)
      const fixedH = pillH + arabicSurahBlockH + headerToArabGap + dividerBlockH;
      const availableLinesH = Math.max(220, maxContentH - fixedH);
      const rawLinesH =
        chosenArabLines.length * chosenArabLH + chosenTransLines.length * chosenTransLH;

      if (rawLinesH > availableLinesH) {
        const arabBudgetH = showTranslation && cleanTrans ? availableLinesH * 0.65 : availableLinesH;
        const maxArabLines = Math.max(3, Math.floor(arabBudgetH / chosenArabLH));
        if (chosenArabLines.length > maxArabLines) {
          chosenArabLines = chosenArabLines.slice(0, maxArabLines);
          chosenArabLines[maxArabLines - 1] = `${chosenArabLines[maxArabLines - 1]} …`;
        }
        const remainingH = Math.max(
          0,
          availableLinesH - chosenArabLines.length * chosenArabLH
        );
        const maxTransLines = Math.floor(remainingH / chosenTransLH);
        if (chosenTransLines.length > maxTransLines) {
          if (maxTransLines <= 0) {
            chosenTransLines = [];
          } else {
            chosenTransLines = chosenTransLines.slice(0, maxTransLines);
            chosenTransLines[maxTransLines - 1] = `${chosenTransLines[maxTransLines - 1].replace(/[”".,;:\s]+$/, "")}…”`;
          }
        }
      }

      const finalDividerH = chosenTransLines.length > 0 ? dividerBlockH : 0;
      const finalBlockH =
        pillH +
        arabicSurahBlockH +
        headerToArabGap +
        chosenArabLines.length * chosenArabLH +
        finalDividerH +
        chosenTransLines.length * chosenTransLH;

      let cursorY = cardY + Math.round((cardH - finalBlockH) / 2);

      // 5. Draw Surah Reference Pill
      ctx.direction = "ltr";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const badgeLabel = `QS. ${surahName.toUpperCase()}  ·  ${surahNum}:${ayatNum}`;
      ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif';
      const pillW = Math.min(cardW - 120, Math.ceil(ctx.measureText(badgeLabel).width) + 64);
      const pillX = Math.round((w - pillW) / 2);

      drawRoundedRectPath(ctx, pillX, cursorY, pillW, pillH, pillH / 2);
      ctx.fillStyle = palette.pillBg;
      ctx.fill();
      ctx.strokeStyle = palette.pillBorder;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = palette.pillText;
      ctx.fillText(badgeLabel, w / 2, cursorY + pillH / 2 + 1);
      cursorY += pillH;

      // Optional Arabic Surah Name subtitle
      if (showArabicSurah && surahMeta?.a) {
        cursorY += 34;
        ctx.direction = "rtl";
        ctx.fillStyle = palette.brand;
        ctx.font = '400 32px "LPMQ IsepMisbah", "Noto Naskh Arabic", serif';
        ctx.fillText(surahMeta.a, w / 2, cursorY);
        cursorY += 24;
      }

      cursorY += headerToArabGap;

      // 6. Draw Arabic Ayat (RTL, generous harakat breathing room)
      ctx.direction = "rtl";
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = palette.arab;
      ctx.font = `400 ${chosenArabSize}px "LPMQ IsepMisbah", "Noto Naskh Arabic", serif`;

      chosenArabLines.forEach((line, idx) => {
        const lineY = cursorY + idx * chosenArabLH + Math.round(chosenArabLH * 0.62);
        ctx.fillText(line, w / 2, lineY);
      });
      cursorY += chosenArabLines.length * chosenArabLH;

      // 7. Subtle Ornamental Divider + Translation
      if (chosenTransLines.length > 0) {
        const divY = cursorY + Math.round(finalDividerH * 0.45);
        const divGrad = ctx.createLinearGradient(w / 2 - 140, divY, w / 2 + 140, divY);
        divGrad.addColorStop(0, "rgba(0,0,0,0)");
        divGrad.addColorStop(0.5, palette.divider);
        divGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.strokeStyle = divGrad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(w / 2 - 140, divY);
        ctx.lineTo(w / 2 + 140, divY);
        ctx.stroke();

        // Tiny accent diamond at divider center
        ctx.fillStyle = palette.ayatMark;
        ctx.beginPath();
        ctx.moveTo(w / 2, divY - 5);
        ctx.lineTo(w / 2 + 5, divY);
        ctx.lineTo(w / 2, divY + 5);
        ctx.lineTo(w / 2 - 5, divY);
        ctx.closePath();
        ctx.fill();

        cursorY += finalDividerH;

        ctx.direction = "ltr";
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = palette.trans;
        ctx.font = `400 ${chosenTransSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;

        chosenTransLines.forEach((line, idx) => {
          const lineY = cursorY + idx * chosenTransLH + Math.round(chosenTransSize * 0.9);
          ctx.fillText(line, w / 2, lineY);
        });
      }

      // 8. Signature Footer Watermark
      ctx.direction = "ltr";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const footerY = cardY + cardH + Math.round(footerSpace / 2);
      ctx.fillStyle = palette.brand;
      ctx.font = '500 22px "Noto Sans Sundanese", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif';
      ctx.fillText("ᮙᮥᮀ  ·  quran.mungxbt.site", w / 2, footerY);
    };

    renderCard();

    return () => {
      cancelled = true;
    };
  }, [
    open,
    palette,
    ratio,
    showTranslation,
    showArabicSurah,
    surahName,
    surahNum,
    surahMeta,
    ayatNum,
    arabicText,
    translationText,
  ]);

  if (!open) return null;

  const fileName = `QS-${surahName.replace(/\s+/g, "-")}-${ayatNum}.png`;

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = fileName;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const handleCopyImage = async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current?.toBlob(resolve, "image/png")
      );
      if (blob && typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
        return;
      }
    } catch {
      // Fallback to copying text
    }
    try {
      const text = `${arabicText}\n\n“${translationText}”\n— QS. ${surahName} (${surahNum}): ${ayatNum}`;
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleNativeShare = async () => {
    if (!canvasRef.current || !navigator.share) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current?.toBlob(resolve, "image/png")
      );
      if (blob) {
        const file = new File([blob], fileName, { type: "image/png" });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            title: `QS. ${surahName} : ${ayatNum}`,
            files: [file],
          });
          return;
        }
      }
      await navigator.share({
        title: `QS. ${surahName} : ${ayatNum}`,
        text: `${arabicText}\n\n“${translationText}”\n— QS. ${surahName} (${surahNum}): ${ayatNum}`,
      });
    } catch {
      // user cancelled
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-3 backdrop-blur-md sm:p-6 dark:bg-black/60"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl"
      >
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
          className="overflow-hidden rounded-[28px] bg-white/95 shadow-2xl dark:bg-transparent"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-3.5 dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#0071E3]/12 text-[#0071E3] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                <Share2 strokeWidth={1.75} className="h-3.5 w-3.5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                  Bagikan Ayat
                </h2>
                <p className="text-[11px] text-[#86868b]">
                  QS. {surahName} · Ayat {ayatNum}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#86868b] transition hover:bg-black/[0.05] hover:text-[#1d1d1f] dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              <X strokeWidth={1.75} className="h-4 w-4" />
            </button>
          </div>

          {/* Body: Studio Preview + Controls */}
          <div className="apple-scrollbar grid max-h-[82dvh] overflow-x-hidden overflow-y-auto md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:overflow-hidden">
            {/* Preview Stage */}
            <div className="flex h-[38dvh] min-w-0 items-center justify-center overflow-hidden border-b border-black/[0.06] bg-black/[0.03] p-4 sm:p-5 md:h-[520px] md:border-r md:border-b-0 dark:border-white/[0.08] dark:bg-black/30">
              <canvas
                ref={canvasRef}
                className="max-h-full max-w-full rounded-[20px] shadow-2xl ring-1 ring-black/10 transition-all duration-300 dark:ring-white/15"
              />
            </div>

            {/* Inspector Panel */}
            <div className="flex min-w-0 flex-col justify-between gap-5 p-5">
              <div className="space-y-5">
                {/* Theme Picker */}
                <div>
                  <div className="mb-2.5 text-[11px] font-semibold tracking-wider text-[#86868b] uppercase">
                    Tema Kartu
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {THEMES.map((t) => {
                      const active = t.id === themeId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setThemeId(t.id)}
                          className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition ${
                            active
                              ? "border-[#0071E3] bg-[#0071E3]/10 dark:border-[#2997FF] dark:bg-[#2997FF]/15"
                              : "border-black/[0.08] bg-black/[0.02] hover:bg-black/[0.04] dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                          }`}
                        >
                          <span
                            className="h-6 w-6 shrink-0 rounded-full border border-black/15 shadow-xs dark:border-white/20"
                            style={{ background: t.swatch }}
                          />
                          <span
                            className={`text-xs font-medium ${
                              active
                                ? "text-[#0071E3] dark:text-[#2997FF]"
                                : "text-[#1d1d1f] dark:text-[#f5f5f7]"
                            }`}
                          >
                            {t.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Aspect Ratio */}
                <div>
                  <div className="mb-2.5 text-[11px] font-semibold tracking-wider text-[#86868b] uppercase">
                    Format Rasio
                  </div>
                  <GlassTabs
                    aria-label="Format rasio gambar"
                    size="sm"
                    value={ratio}
                    onValueChange={(v) => setRatio(v as ShareRatio)}
                    className="w-full justify-between"
                    options={[
                      { value: "portrait", label: "Story 9:16" },
                      { value: "feed", label: "Feed 4:5" },
                      { value: "square", label: "1:1" },
                    ]}
                  />
                </div>

                {/* Display Toggles */}
                <div>
                  <div className="mb-2.5 text-[11px] font-semibold tracking-wider text-[#86868b] uppercase">
                    Elemen Tampilan
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setShowTranslation((v) => !v)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-medium transition ${
                        showTranslation
                          ? "border-[#0071E3] bg-[#0071E3]/12 text-[#0071E3] dark:border-[#2997FF] dark:bg-[#2997FF]/15 dark:text-[#2997FF]"
                          : "border-black/[0.08] bg-black/[0.02] text-[#6e6e73] hover:bg-black/[0.04] dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-[#a1a1a6] dark:hover:bg-white/[0.06]"
                      }`}
                    >
                      <Type strokeWidth={1.6} className="h-3.5 w-3.5" />
                      Terjemahan
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowArabicSurah((v) => !v)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-medium transition ${
                        showArabicSurah
                          ? "border-[#0071E3] bg-[#0071E3]/12 text-[#0071E3] dark:border-[#2997FF] dark:bg-[#2997FF]/15 dark:text-[#2997FF]"
                          : "border-black/[0.08] bg-black/[0.02] text-[#6e6e73] hover:bg-black/[0.04] dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-[#a1a1a6] dark:hover:bg-white/[0.06]"
                      }`}
                    >
                      Nama Arab
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                <GlassButton
                  size="md"
                  material="tinted"
                  className="w-full bg-[#0071E3] text-white"
                  onClick={handleDownload}
                >
                  <span className="inline-flex items-center gap-2">
                    <Download strokeWidth={1.75} className="h-4 w-4" />
                    Unduh PNG (HD)
                  </span>
                </GlassButton>

                <div className="flex gap-2">
                  <GlassButton
                    size="sm"
                    className="flex-1"
                    onClick={handleCopyImage}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {copied ? (
                        <>
                          <Check strokeWidth={1.75} className="h-3.5 w-3.5 text-emerald-500" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy strokeWidth={1.6} className="h-3.5 w-3.5" />
                          Salin Gambar
                        </>
                      )}
                    </span>
                  </GlassButton>

                  {canNativeShare && (
                    <GlassButton
                      size="sm"
                      className="flex-1"
                      onClick={handleNativeShare}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Share2 strokeWidth={1.6} className="h-3.5 w-3.5" />
                        Bagikan
                      </span>
                    </GlassButton>
                  )}
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
