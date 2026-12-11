import { TAJWEED_MAP } from "../data/quranData";

const CODE_MAP: Record<string, string> = {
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
};

function resolveTajweedKey(klass: string): string {
  const clean = klass.trim().toLowerCase();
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

  html = html.replace(/<tajweed class="([^"]+)">([\s\S]*?)<\/tajweed>/gi, (_, klass, txt) => {
    const key = resolveTajweedKey(klass);
    const tj = TAJWEED_MAP[key];
    if (!tj) return txt;
    return `<span data-tj="${key}" style="color:${tj.color}" class="cursor-pointer rounded px-0.5 transition-opacity hover:opacity-80">${txt}</span>`;
  });

  html = html.replace(/\[[a-z](?::\d+)?\[/gi, "").replace(/\]/g, "");
  return html;
}
