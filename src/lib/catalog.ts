import { assessSafety, dietActive, mergeDiet, parseDietQuery, type ActiveDiet, EMPTY_DIET } from "./diet";
import { FOOD_ITEMS } from "./menu-data";
import type { CatalogItem, CourseId } from "./types";
import { COURSES } from "./types";
import { WINE_ITEMS } from "./wine-data";

export const CATALOG: CatalogItem[] = [...FOOD_ITEMS, ...WINE_ITEMS];

export const GROUP_ORDER = [
  "Tasting Menus",
  "Crudi",
  "Oysters & Fish",
  "Antipasti",
  "Primi",
  "Secondi",
  "Steakhouse",
  "Contorni",
  "Dolci",
  "By the glass",
  "Sparkling",
  "Champagne",
  "White bottles",
  "Rosé bottles",
  "Red bottles",
  "Sweet & no-alcohol",
];

export function norm(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function serviceName(item: CatalogItem): string {
  return item.hudName || item.name;
}

export function serviceDetail(item: CatalogItem): string | undefined {
  if (item.course !== "vini") return undefined;
  const serve = item.serve === "glass" ? "Gl" : item.serve === "bottle" ? "Bt" : "";
  return [serve, item.color, item.price].filter(Boolean).join(" ");
}

const SEARCH = CATALOG.map((item) => ({
  item,
  hay: norm([item.name, item.hudName, item.group, item.color, item.grapes, item.serve, item.price, item.aliases.join(" ")].filter(Boolean).join(" ")),
  name: norm(serviceName(item)),
}));

export type SearchHit = {
  item: CatalogItem;
  safe: boolean;
  conflicts: string[];
  note?: string;
  score: number;
};

function courseIndex(course: CourseId): number {
  return COURSES.findIndex((entry) => entry.id === course);
}

export function searchCatalog(query: string, course: CourseId | "all" = "all", diet: ActiveDiet = EMPTY_DIET, limit = 80): SearchHit[] {
  const parsed = parseDietQuery(query);
  const merged = mergeDiet(parsed.diet, diet);
  const q = norm(parsed.rest);
  const tokens = q.split(" ").filter((token) => token.length > 0);
  const filtering = dietActive(merged);
  const pool = SEARCH.filter((entry) => {
    if (course !== "all" && entry.item.course !== course) return false;
    if (filtering && !q && course === "all" && entry.item.course === "vini") return false;
    return true;
  });
  const hits = pool
    .map((entry) => {
      const safety = assessSafety(entry.item, merged);
      if (!q) return { item: entry.item, ...safety, score: 0 };
      if (!tokens.every((token) => entry.hay.includes(token))) return null;
      let score = 10 * tokens.length;
      if (entry.hay.includes(q)) score += 30;
      if (entry.name.startsWith(q)) score += 40;
      if (entry.name === q) score += 50;
      if (entry.item.serve === "glass") score += 1;
      return { item: entry.item, ...safety, score };
    })
    .filter((hit): hit is SearchHit => hit != null && (q ? hit.score > 0 : true));
  hits.sort((a, b) => {
    if (filtering && a.safe !== b.safe) return a.safe ? -1 : 1;
    if (q && a.score !== b.score) return b.score - a.score;
    const course = courseIndex(a.item.course) - courseIndex(b.item.course);
    if (course !== 0) return course;
    return a.item.name.localeCompare(b.item.name);
  });
  if (!q && filtering) return hits;
  return hits.slice(0, q ? limit : Math.min(limit, hits.length));
}

export function catalogById(id: string | undefined): CatalogItem | undefined {
  if (!id) return undefined;
  return CATALOG.find((item) => item.id === id);
}
