import { TAJWEED_MAP } from "../data/quranData";

const CODE_MAP: Record<string, string> = {
  // alquran.cloud single-letter codes
  h: "ham_wasl",
  s: "slnt",
  l: "slnt",
  n: "madda_normal",
  p: "madda_permissible",
  m: "madda_necessary",
  o: "madda_obligatory",
  q: "qlq",
  c: "ikhf_shfw",
  f: "ikhf",
  w: "idghm_shfw",
  i: "iqlb",
  a: "idgh_ghn",
  u: "idgh_w_ghn",
  d: "idgh_mus",
  b: "idgh_mus",
  g: "ghn",
  // quran.com v4 <rule class=...> names
  laam_shamsiyah: "slnt",
  madda_obligatory_monfasel: "madda_permissible",
  madda_obligatory_mottasel: "madda_obligatory",
  qalaqah: "qlq",
  ikhafa_shafawi: "ikhf_shfw",
  ikhafa: "ikhf",
  idgham_shafawi: "idghm_shfw",
  iqlab: "iqlb",
  idgham_ghunnah: "idgh_ghn",
  idgham_wo_ghunnah: "idgh_w_ghn",
  idgham_mutajanisayn: "idgh_mus",
  idgham_mutaqaribayn: "idgh_mus",
  ghunnah: "ghn",
};

function resolveTajweedKey(klass: string): string {
  const clean = klass.trim().toLowerCase().replace(/^["']|["']$/g, "");
  if (TAJWEED_MAP[clean]) return clean;
  return CODE_MAP[clean] || clean;
}

export function parseTajweedHtml(raw = ""): string {
  if (!raw) return "";
  let html = String(raw);

  html = html.replace(/\[([a-z])(?::[0-9]+)?\[([^\]]+)\]/gi, (_, code, text) => {
    const key = CODE_MAP[String(code || "").toLowerCase()];
    const tj = key ? TAJWEED_MAP[key] : null;
    if (!tj) return text;
    return `<span data-tj="${key}" style="color:${tj.color}" class="cursor-pointer rounded px-0.5 transition-opacity hover:opacity-80">${text}</span>`;
  });

  html = html.replace(/<tajweed\s+class=["']?([^"'\s>]+)["']?[^>]*>([\s\S]*?)<\/tajweed>/gi, (_, klass, txt) => {
    const key = resolveTajweedKey(klass);
    const tj = TAJWEED_MAP[key];
    if (!tj) return txt;
    return `<span data-tj="${key}" style="color:${tj.color}" class="cursor-pointer rounded px-0.5 transition-opacity hover:opacity-80">${txt}</span>`;
  });

  html = html.replace(/<rule\s+class=["']?([^"'\s>]+)["']?[^>]*>([\s\S]*?)<\/rule>/gi, (_, klass, txt) => {
    const key = resolveTajweedKey(klass);
    const tj = TAJWEED_MAP[key];
    if (!tj) return txt;
    return `<span data-tj="${key}" style="color:${tj.color}" class="cursor-pointer rounded px-0.5 transition-opacity hover:opacity-80">${txt}</span>`;
  });

  html = html.replace(/\[[a-z](?::\d+)?\[/gi, "").replace(/\]/g, "");
  return html;
}
