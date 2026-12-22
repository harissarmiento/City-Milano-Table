import { CATALOG, norm, serviceDetail, serviceName } from "./catalog";
import { normalizePositions } from "./format";
import type { ParsedItem, VoiceAction } from "./types";

const SMALL: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  uno: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9,
};

const WORDS: Record<string, number> = {};
const EN = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "twenty one", "twenty two", "twenty three", "twenty four", "twenty five", "twenty six", "twenty seven", "twenty eight", "twenty nine", "thirty"];
const IT = ["uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci", "undici", "dodici", "tredici", "quattordici", "quindici", "sedici", "diciassette", "diciotto", "diciannove", "venti", "ventuno", "ventidue", "ventitre", "ventiquattro", "venticinque", "ventisei", "ventisette", "ventotto", "ventinove", "trenta"];
EN.forEach((word, index) => {
  WORDS[word] = index + 1;
});
IT.forEach((word, index) => {
  WORDS[word] = index + 1;
});
WORDS.a = 1;
WORDS.an = 1;

const FILLER = new Set(["please", "per", "favore", "add", "aggiungi", "aggiungere", "metti", "vorrei", "to", "from", "on", "onto", "the", "then", "poi", "also", "anche", "plus"]);
const STOP = new Set(["and", "e", "ed", "with", "con", "di", "da", "del", "della", "dei", "il", "lo", "la", "i", "gli", "le", "un", "una"]);

type Alias = { tokens: string[]; itemIndex: number };

const ALIASES: Alias[] = [];
CATALOG.forEach((item, itemIndex) => {
  const phrases = new Set<string>([serviceName(item), item.name, ...item.aliases]);
  for (const phrase of phrases) {
    const tokens = norm(phrase).split(" ").filter(Boolean);
    if (tokens.length) ALIASES.push({ tokens, itemIndex });
  }
});
ALIASES.sort((a, b) => b.tokens.length - a.tokens.length || a.itemIndex - b.itemIndex);

function wordsToDigits(text: string): string {
  let value = text.replace(/\b(?:twenty|venti)\s+(one|two|three|four|five|six|seven|eight|nine|uno|due|tre|quattro|cinque|sei|sette|otto|nove)\b/g, (_, word: string) => String(20 + SMALL[word]));
  const keys = Object.keys(WORDS).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (key.includes(" ")) continue;
    value = value.replace(new RegExp(`\\b${key}\\b`, "g"), String(WORDS[key]));
  }
  return value;
}

export function prepareUtterance(raw: string): string {
  let text = norm(raw).replace(/\b(\d+)\s*x\b/g, "$1");
  text = text
    .replace(/\brisotti\b/g, "risotto")
    .replace(/\bspaghetti\b/g, "spaghetto")
    .replace(/\bfiletti\b/g, "filetto")
    .replace(/\bostriche\b/g, "ostrica")
    .replace(/\bcalici\b/g, "calice")
    .replace(/\bbottiglie\b/g, "bottiglia");
  text = wordsToDigits(text);
  return text.replace(/\s+,/g, ",").replace(/,\s*/g, " , ").replace(/\s+/g, " ").trim();
}

function findTable(text: string): { table: number | null; rest: string } {
  const labeled = text.match(/\b(?:tables?|tavoli|tavolo|tav)\s+(\d{1,2})\b/);
  if (labeled) {
    const table = Number(labeled[1]);
    if (table >= 1 && table <= 30) {
      const rest = text.replace(labeled[0], " ").replace(/\s+/g, " ").trim();
      return { table, rest };
    }
  }
  const leading = text.match(/^(\d{1,2})\s+,/);
  if (leading) {
    const table = Number(leading[1]);
    if (table >= 1 && table <= 30) {
      return { table, rest: text.replace(/^\d{1,2}\s+,/, " ").trim() };
    }
  }
  const leadingOrder = text.match(/^(\d{1,2})\s+(p\d{1,2}|shared|all|tutti)\b/);
  if (leadingOrder) {
    const table = Number(leadingOrder[1]);
    if (table >= 1 && table <= 30) {
      return { table, rest: text.replace(/^\d{1,2}\s+/, "").trim() };
    }
  }
  return { table: null, rest: text };
}

function isPosition(token: string | undefined): boolean {
  return Boolean(token && (/^p\d{1,2}$/.test(token) || token === "p" || token === "shared" || token === "all" || token === "tutti" || token === "condiviso" || token === "seat" || token === "posto" || token === "position"));
}

function takePositions(tokens: string[], start: number): { positions: number[]; next: number } | null {
  const token = tokens[start];
  if (!token) return null;
  if (token === "shared" || token === "all" || token === "tutti" || token === "condiviso") {
    return { positions: [], next: start + 1 };
  }
  const found: number[] = [];
  let index = start;
  while (index < tokens.length) {
    const current = tokens[index];
    const compact = current.match(/^p(\d{1,2})$/);
    if (compact) {
      const seat = Number(compact[1]);
      if (seat < 1 || seat > 20) break;
      found.push(seat);
      index += 1;
    } else if ((current === "p" || current === "seat" || current === "posto" || current === "position") && /^\d{1,2}$/.test(tokens[index + 1] ?? "")) {
      const seat = Number(tokens[index + 1]);
      if (seat < 1 || seat > 20) break;
      found.push(seat);
      index += 2;
    } else break;
    if ((tokens[index] === "and" || tokens[index] === "e") && isPosition(tokens[index + 1])) index += 1;
  }
  if (!found.length) return null;
  return { positions: normalizePositions(found), next: index };
}

function prefer(itemIndex: number, tokens: string[]): number {
  const item = CATALOG[itemIndex];
  const text = tokens.join(" ");
  let score = 0;
  if (/\b(glass|calice)\b/.test(text)) score += item.serve === "glass" ? 8 : -4;
  if (/\b(bottle|bottiglia|btl)\b/.test(text)) score += item.serve === "bottle" ? 8 : -4;
  if (item.serve === "glass") score += 1;
  score -= item.name.length / 200;
  return score;
}

function matchAt(tokens: string[], start: number): { itemIndex: number; consumed: number } | null {
  const rest = tokens.slice(start);
  let best: { itemIndex: number; consumed: number; score: number } | null = null;
  for (const alias of ALIASES) {
    if (alias.tokens.length > rest.length) continue;
    let matches = true;
    for (let index = 0; index < alias.tokens.length; index += 1) {
      if (rest[index] !== alias.tokens[index]) {
        matches = false;
        break;
      }
    }
    if (!matches) continue;
    const score = alias.tokens.length * 20 + prefer(alias.itemIndex, rest);
    if (!best || score > best.score) best = { itemIndex: alias.itemIndex, consumed: alias.tokens.length, score };
  }
  if (best) return best;
  const significant = rest.filter((token) => !STOP.has(token) && !FILLER.has(token) && token.length > 2 && !/^\d+$/.test(token));
  if (!significant.length) return null;
  let fallback: { itemIndex: number; score: number } | null = null;
  for (let itemIndex = 0; itemIndex < CATALOG.length; itemIndex += 1) {
    const item = CATALOG[itemIndex];
    const hay = norm([item.name, item.hudName, item.aliases.join(" "), item.grapes].filter(Boolean).join(" "));
    if (!hay.includes(significant[0])) continue;
    let hits = 0;
    for (const token of significant) if (hay.includes(token)) hits += 1;
    if (hits === 0) continue;
    const score = hits * 10 + prefer(itemIndex, rest);
    if (!fallback || score > fallback.score) fallback = { itemIndex, score };
  }
  if (!fallback) return null;
  let consumed = 0;
  const hay = norm([CATALOG[fallback.itemIndex].name, CATALOG[fallback.itemIndex].hudName, CATALOG[fallback.itemIndex].aliases.join(" ")].join(" "));
  while (consumed < rest.length) {
    const token = rest[consumed];
    if (STOP.has(token) || FILLER.has(token) || hay.includes(token)) {
      consumed += 1;
      continue;
    }
    break;
  }
  return { itemIndex: fallback.itemIndex, consumed: Math.max(1, consumed) };
}

function toParsed(itemIndex: number, qty: number, positions: number[] | null): ParsedItem {
  const item = CATALOG[itemIndex];
  return {
    name: serviceName(item),
    course: item.course,
    qty,
    positions,
    detail: serviceDetail(item),
    catalogId: item.id,
  };
}

export function parseItems(text: string): ParsedItem[] {
  const tokens = text.split(/\s+/).filter((token) => token && token !== ",");
  const items: ParsedItem[] = [];
  let index = 0;
  while (index < tokens.length) {
    if (FILLER.has(tokens[index]) || tokens[index] === ",") {
      index += 1;
      continue;
    }
    let positions: number[] | null = null;
    const seat = takePositions(tokens, index);
    if (seat) {
      positions = seat.positions;
      index = seat.next;
    }
    let qty = 1;
    if (/^\d{1,2}$/.test(tokens[index] ?? "")) {
      const value = Number(tokens[index]);
      if (value >= 1 && value <= 99) {
        qty = value;
        index += 1;
      }
    }
    while (FILLER.has(tokens[index] ?? "") || STOP.has(tokens[index] ?? "")) {
      const maybe = matchAt(tokens, index);
      if (maybe && maybe.consumed > 1) break;
      if (STOP.has(tokens[index] ?? "") && matchAt(tokens, index)) break;
      if (!FILLER.has(tokens[index] ?? "") && !STOP.has(tokens[index] ?? "")) break;
      if (matchAt(tokens, index)?.consumed) break;
      index += 1;
    }
    if (index >= tokens.length) break;
    const matched = matchAt(tokens, index);
    if (matched) {
      items.push(toParsed(matched.itemIndex, qty, positions));
      index += matched.consumed;
      continue;
    }
    if (!isPosition(tokens[index]) && !/^\d+$/.test(tokens[index] ?? "x")) {
      const start = index;
      index += 1;
      while (index < tokens.length && !isPosition(tokens[index]) && !/^\d+$/.test(tokens[index]) && tokens[index] !== ",") index += 1;
      const name = tokens.slice(start, index).filter((token) => !FILLER.has(token)).join(" ").trim();
      if (name.length > 1) {
        items.push({ name, course: "antipasti", qty, positions, catalogId: undefined });
      }
      continue;
    }
    index += 1;
  }
  return items;
}

function hasClear(text: string): boolean {
  return /\b(clear|svuota|svuotare|svuotato|reset|wipe|libera|libero|liberi|liberate)\b/.test(text);
}

function hasSeat(text: string): boolean {
  return /\b(seated|seduti|seduta|seduto|occupato|occupata|occupy|sit)\b/.test(text);
}

function hasRemove(text: string): boolean {
  return /\b(remove|removes|togli|togliere|elimina|eliminare|leva|levare|delete|cancella)\b/.test(text);
}

export function parseOrder(raw: string): VoiceAction {
  const prepared = prepareUtterance(raw);
  if (!prepared) return { type: "noop", reason: "empty" };
  const { table, rest } = findTable(prepared);
  if (hasClear(prepared)) return { type: "clear", table };
  const cleaned = rest
    .replace(/\b(remove|removes|togli|togliere|elimina|eliminare|leva|levare|delete|cancella|seated|seduti|seduta|seduto|occupato|occupata|occupy|sit)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const items = parseItems(cleaned);
  if (hasRemove(prepared) && items.length) return { type: "remove", table, items };
  if (hasSeat(prepared) && items.length === 0) return { type: "seat", table };
  if (items.length === 0 && table != null && hasSeat(prepared)) return { type: "seat", table };
  if (items.length === 0) return { type: "noop", reason: "no-items" };
  return { type: "add", table, items, seat: hasSeat(prepared) };
}
