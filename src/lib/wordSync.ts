import { parseTajweedHtml } from "./tajweed";

export interface AyahWord {
  position: number;
  text: string;
  tajweedHtml: string;
}

export interface WordSegment {
  position: number;
  startMs: number;
  endMs: number;
}

export interface AyahTiming {
  ayahNum: number;
  fromMs: number;
  toMs: number;
  segments: WordSegment[];
}

export interface ChapterAudioSync {
  recitationId: number;
  surahNum: number;
  audioUrl: string;
  timings: Map<number, AyahTiming>;
  orderedTimings: AyahTiming[];
}

const QURAN_COM_API = "https://api.quran.com/api/v4";

const wordsCache = new Map<number, Map<number, AyahWord[]>>();
const audioSyncCache = new Map<string, ChapterAudioSync>();

interface QuranComWordRaw {
  position: number;
  char_type_name: string;
  text_uthmani?: string;
  text_uthmani_tajweed?: string;
  text?: string;
}

interface QuranComVerseRaw {
  verse_number: number;
  words?: QuranComWordRaw[];
}

export async function fetchSurahWords(surahNum: number): Promise<Map<number, AyahWord[]>> {
  const cached = wordsCache.get(surahNum);
  if (cached) return cached;

  const fetchPage = async (page: number) => {
    const url = `${QURAN_COM_API}/verses/by_chapter/${surahNum}?words=true&word_fields=text_uthmani,text_uthmani_tajweed&per_page=50&page=${page}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch words page ${page}`);
    return res.json();
  };

  const first = await fetchPage(1);
  const totalPages: number = first?.pagination?.total_pages || 1;
  const allVerses: QuranComVerseRaw[] = [...(first?.verses || [])];

  if (totalPages > 1) {
    const restPages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) => fetchPage(i + 2))
    );
    for (const p of restPages) {
      if (Array.isArray(p?.verses)) {
        allVerses.push(...p.verses);
      }
    }
  }

  const map = new Map<number, AyahWord[]>();
  for (const verse of allVerses) {
    const words: AyahWord[] = [];
    for (const w of verse.words || []) {
      if (w.char_type_name !== "word") continue;
      const plain = w.text_uthmani || w.text || "";
      const tjRaw = w.text_uthmani_tajweed || plain;
      words.push({
        position: w.position,
        text: plain,
        tajweedHtml: parseTajweedHtml(tjRaw),
      });
    }
    map.set(verse.verse_number, words);
  }

  wordsCache.set(surahNum, map);
  return map;
}

export async function fetchChapterAudioSync(
  recitationId: number,
  surahNum: number
): Promise<ChapterAudioSync | null> {
  const key = `${recitationId}:${surahNum}`;
  const cached = audioSyncCache.get(key);
  if (cached) return cached;

  try {
    const res = await fetch(
      `${QURAN_COM_API}/chapter_recitations/${recitationId}/${surahNum}?segments=true`
    );
    if (!res.ok) return null;
    const json = await res.json();
    const audioFile = json?.audio_file;
    if (!audioFile?.audio_url || !Array.isArray(audioFile?.timestamps)) return null;

    const timings = new Map<number, AyahTiming>();
    const orderedTimings: AyahTiming[] = [];

    for (const ts of audioFile.timestamps) {
      const verseKey: string = ts.verse_key || "";
      const ayahNum = Number(verseKey.split(":")[1]);
      if (!ayahNum) continue;

      const segments: WordSegment[] = [];
      if (Array.isArray(ts.segments)) {
        for (const seg of ts.segments) {
          if (
            Array.isArray(seg) &&
            seg.length >= 3 &&
            typeof seg[0] === "number" &&
            typeof seg[1] === "number" &&
            typeof seg[2] === "number"
          ) {
            segments.push({
              position: seg[0],
              startMs: seg[1],
              endMs: seg[2],
            });
          }
        }
      }

      const item: AyahTiming = {
        ayahNum,
        fromMs: Number(ts.timestamp_from) || 0,
        toMs: Number(ts.timestamp_to) || 0,
        segments,
      };
      timings.set(ayahNum, item);
      orderedTimings.push(item);
    }

    orderedTimings.sort((a, b) => a.ayahNum - b.ayahNum);

    const sync: ChapterAudioSync = {
      recitationId,
      surahNum,
      audioUrl: audioFile.audio_url,
      timings,
      orderedTimings,
    };
    audioSyncCache.set(key, sync);
    return sync;
  } catch {
    return null;
  }
}

export function findAyahTimingAtMs(
  sync: ChapterAudioSync,
  currentMs: number
): AyahTiming | null {
  const list = sync.orderedTimings;
  if (list.length === 0) return null;

  let lo = 0;
  let hi = list.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const item = list[mid];
    if (currentMs < item.fromMs) {
      hi = mid - 1;
    } else if (currentMs >= item.toMs) {
      lo = mid + 1;
    } else {
      return item;
    }
  }
  return list[Math.min(Math.max(0, lo), list.length - 1)] || null;
}

export function findActiveWordPosition(
  timing: AyahTiming | null,
  currentMs: number
): number | null {
  if (!timing || timing.segments.length === 0) return null;

  for (let i = 0; i < timing.segments.length; i++) {
    const seg = timing.segments[i];
    if (currentMs >= seg.startMs && currentMs < seg.endMs) {
      return seg.position;
    }
  }

  // Between tiny inter-word pauses inside the same ayah, keep the most recent spoken word
  let lastSpoken: number | null = null;
  for (let i = 0; i < timing.segments.length; i++) {
    if (currentMs >= timing.segments[i].startMs) {
      lastSpoken = timing.segments[i].position;
    } else {
      break;
    }
  }
  return lastSpoken;
}
