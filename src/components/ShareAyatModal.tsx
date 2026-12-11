import React, { useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";
import { GlassButton, GlassCard } from "./liquid-glass";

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

type ShareTheme = "dark" | "light" | "amber";
type ShareRatio = "square" | "portrait";

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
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
  const [theme, setTheme] = useState<ShareTheme>("dark");
  const [ratio, setRatio] = useState<ShareRatio>("portrait");

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 1080;
    const h = ratio === "square" ? 1080 : 1920;
    canvas.width = w;
    canvas.height = h;

    const palette =
      theme === "dark"
        ? {
            bg1: "#0c0c0e",
            bg2: "#18181b",
            border: "rgba(255,255,255,0.14)",
            arab: "#ffffff",
            trans: "#d4d4d8",
            meta: "#38bdf8",
            brand: "#71717a",
          }
        : theme === "amber"
        ? {
            bg1: "#f5e9cc",
            bg2: "#efe0bc",
            border: "rgba(120,83,24,0.22)",
            arab: "#291d0e",
            trans: "#574124",
            meta: "#9a671f",
            brand: "#8c6d46",
          }
        : {
            bg1: "#f7f6f2",
            bg2: "#eeece6",
            border: "rgba(0,0,0,0.12)",
            arab: "#111827",
            trans: "#374151",
            meta: "#0284c7",
            brand: "#6b7280",
          };

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, palette.bg1);
    grad.addColorStop(1, palette.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, w - 112, h - 112);

    ctx.textAlign = "center";
    ctx.fillStyle = palette.meta;
    ctx.font = "600 28px Inter, sans-serif";
    ctx.fillText(`QS. ${surahName} (${surahNum}) : ${ayatNum}`, w / 2, ratio === "square" ? 150 : 260);

    // Arabic lines
    ctx.fillStyle = palette.arab;
    ctx.font = '500 54px "LPMQ IsepMisbah", "Noto Naskh Arabic", serif';
    const arabLines = wrapCanvasText(ctx, arabicText, w - 180).slice(0, ratio === "square" ? 5 : 9);
    const arabLineHeight = 96;
    const arabStartY = ratio === "square" ? 280 : 480;
    arabLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, arabStartY + idx * arabLineHeight);
    });

    // Translation lines
    ctx.fillStyle = palette.trans;
    ctx.font = "400 32px Inter, sans-serif";
    const transLines = wrapCanvasText(ctx, `“${translationText}”`, w - 200).slice(
      0,
      ratio === "square" ? 6 : 11
    );
    const transStartY = arabStartY + arabLines.length * arabLineHeight + 56;
    transLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, transStartY + idx * 48);
    });

    // Footer watermark
    ctx.fillStyle = palette.brand;
    ctx.font = "500 24px Inter, sans-serif";
    ctx.fillText("quran.mungxbt.site", w / 2, h - 105);
  }, [open, theme, ratio, surahName, surahNum, ayatNum, arabicText, translationText]);

  if (!open) return null;

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `QS-${surahName.replace(/\s+/g, "-")}-${ayatNum}.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md">
        <GlassCard
          tint={dark ? 0.78 : 0.9}
          blur={4}
          className="rounded-3xl p-5 shadow-2xl"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-neutral-900 dark:text-white">
              Bagikan Ayat
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1 text-neutral-500 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex max-h-[54vh] items-center justify-center overflow-hidden rounded-2xl border border-black/10 bg-black/5 p-3 dark:border-white/10 dark:bg-black/30">
            <canvas
              ref={canvasRef}
              className="max-h-[48vh] w-auto rounded-xl shadow-md"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            {/* Theme Dots */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTheme("dark")}
                title="Gelap"
                className={`h-7 w-7 rounded-full border-2 bg-[#141414] transition ${
                  theme === "dark" ? "scale-110 border-sky-500" : "border-white/25"
                }`}
              />
              <button
                type="button"
                onClick={() => setTheme("light")}
                title="Terang"
                className={`h-7 w-7 rounded-full border-2 bg-[#f2efe8] transition ${
                  theme === "light" ? "scale-110 border-sky-500" : "border-black/20"
                }`}
              />
              <button
                type="button"
                onClick={() => setTheme("amber")}
                title="Krem"
                className={`h-7 w-7 rounded-full border-2 bg-[#f5e9cc] transition ${
                  theme === "amber" ? "scale-110 border-sky-500" : "border-amber-800/30"
                }`}
              />
            </div>

            {/* Ratio Chips */}
            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setRatio("square")}
                className={`rounded-full border px-2.5 py-1 font-medium transition ${
                  ratio === "square"
                    ? "border-sky-500 bg-[#0071E3]/15 text-[#0071E3] dark:text-[#2997FF]"
                    : "border-black/10 text-neutral-600 dark:border-white/15 dark:text-neutral-300"
                }`}
              >
                1:1
              </button>
              <button
                type="button"
                onClick={() => setRatio("portrait")}
                className={`rounded-full border px-2.5 py-1 font-medium transition ${
                  ratio === "portrait"
                    ? "border-sky-500 bg-[#0071E3]/15 text-[#0071E3] dark:text-[#2997FF]"
                    : "border-black/10 text-neutral-600 dark:border-white/15 dark:text-neutral-300"
                }`}
              >
                9:16
              </button>
            </div>

            <GlassButton
              size="sm"
              material="tinted"
              className="bg-[#0071E3] text-white"
              onClick={handleDownload}
            >
              <span className="inline-flex items-center gap-1.5">
                <Download className="h-3.5 w-3.5" />
                Simpan
              </span>
            </GlassButton>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
