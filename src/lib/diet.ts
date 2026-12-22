import type { CatalogItem } from "./types";

export type Allergen = {
  id: number;
  it: string;
  en: string;
};

export const ALLERGENS: Allergen[] = [
  { id: 1, it: "Glutine", en: "Gluten" },
  { id: 2, it: "Crostacei", en: "Crustaceans" },
  { id: 3, it: "Uova", en: "Eggs" },
  { id: 4, it: "Pesce", en: "Fish" },
  { id: 5, it: "Arachidi", en: "Peanuts" },
  { id: 6, it: "Soia", en: "Soy" },
  { id: 7, it: "Latte", en: "Milk" },
  { id: 8, it: "Frutta a guscio", en: "Nuts" },
  { id: 9, it: "Sedano", en: "Celery" },
  { id: 10, it: "Senape", en: "Mustard" },
  { id: 11, it: "Sesamo", en: "Sesame" },
  { id: 12, it: "Solfiti", en: "Sulphites" },
  { id: 13, it: "Lupini", en: "Lupins" },
  { id: 14, it: "Molluschi", en: "Molluscs" },
];

export type DietChip = "gluten" | "lactose" | "vegan" | "vegetarian" | "crustaceans" | "nuts";

export const DIET_CHIPS: { id: DietChip; label: string }[] = [
  { id: "gluten", label: "Senza Glutine" },
  { id: "lactose", label: "Senza Lattosio" },
  { id: "vegan", label: "Vegano" },
  { id: "vegetarian", label: "Vegetariano" },
  { id: "crustaceans", label: "Senza Crostacei" },
  { id: "nuts", label: "Senza Noci" },
];

export type ActiveDiet = {
  avoid: number[];
  vegan: boolean;
  vegetarian: boolean;
};

export const EMPTY_DIET: ActiveDiet = { avoid: [], vegan: false, vegetarian: false };

const PHRASES: { pattern: RegExp; apply: (diet: ActiveDiet) => void }[] = [
  { pattern: /\b(senza glutine|gluten[\s-]*free|celiaco|celiaca|celiachia|no gluten|senza il glutine|allergia al glutine|allergia glutine|allergy gluten)\b/g, apply: (diet) => add(diet, 1) },
  { pattern: /\b(glutine|gluten)\b/g, apply: (diet) => add(diet, 1) },
  { pattern: /\b(senza crostacei|no shellfish|shellfish[\s-]*free|no crustaceans|crustacean[\s-]*free|senza gamberi|allergia ai crostacei|allergia crostacei)\b/g, apply: (diet) => add(diet, 2) },
  { pattern: /\b(crostacei|crostaceo|shellfish|crustaceans|crustacean)\b/g, apply: (diet) => add(diet, 2) },
  { pattern: /\b(senza uova|senza uovo|egg[\s-]*free|no eggs|no egg|allergia alle uova|allergia uova)\b/g, apply: (diet) => add(diet, 3) },
  { pattern: /\b(uova|uovo|eggs|egg)\b/g, apply: (diet) => add(diet, 3) },
  { pattern: /\b(senza pesce|no fish|fish[\s-]*free|allergia al pesce|allergia pesce)\b/g, apply: (diet) => add(diet, 4) },
  { pattern: /\b(pesce|fish)\b/g, apply: (diet) => add(diet, 4) },
  { pattern: /\b(senza arachidi|peanut[\s-]*free|no peanuts|no peanut|allergia alle arachidi|allergia arachidi)\b/g, apply: (diet) => add(diet, 5) },
  { pattern: /\b(arachidi|arachide|peanuts|peanut)\b/g, apply: (diet) => add(diet, 5) },
  { pattern: /\b(senza soia|soy[\s-]*free|soya[\s-]*free|no soy|no soya|allergia alla soia|allergia soia)\b/g, apply: (diet) => add(diet, 6) },
  { pattern: /\b(soia|soya|soy)\b/g, apply: (diet) => add(diet, 6) },
  { pattern: /\b(senza lattosio|senza latte|senza latticini|lactose[\s-]*free|dairy[\s-]*free|milk[\s-]*free|no lactose|no dairy|no milk|allergia al latte|allergia lattosio)\b/g, apply: (diet) => add(diet, 7) },
  { pattern: /\b(lattosio|latticini|lactose|dairy|latte|milk)\b/g, apply: (diet) => add(diet, 7) },
  { pattern: /\b(senza noci|senza frutta a guscio|senza mandorle|nut[\s-]*free|tree[\s-]*nut[\s-]*free|no nuts|no nut|no almonds|allergia alle noci|allergia noci)\b/g, apply: (diet) => add(diet, 8) },
  { pattern: /\b(frutta a guscio|mandorle|mandorla|noci|noce|tree nuts|tree nut|nuts|nut|almonds|almond)\b/g, apply: (diet) => add(diet, 8) },
  { pattern: /\b(senza sedano|celery[\s-]*free|no celery|allergia al sedano|allergia sedano)\b/g, apply: (diet) => add(diet, 9) },
  { pattern: /\b(sedano|celery)\b/g, apply: (diet) => add(diet, 9) },
  { pattern: /\b(senza senape|mustard[\s-]*free|no mustard|allergia alla senape|allergia senape)\b/g, apply: (diet) => add(diet, 10) },
  { pattern: /\b(senape|mustard)\b/g, apply: (diet) => add(diet, 10) },
  { pattern: /\b(senza sesamo|sesame[\s-]*free|no sesame|allergia al sesamo|allergia sesamo)\b/g, apply: (diet) => add(diet, 11) },
  { pattern: /\b(sesamo|sesame)\b/g, apply: (diet) => add(diet, 11) },
  { pattern: /\b(senza solfiti|senza solfiti|sulfite[\s-]*free|sulphite[\s-]*free|no sulfites|no sulphites|allergia ai solfiti|allergia solfiti)\b/g, apply: (diet) => add(diet, 12) },
  { pattern: /\b(solfiti|solfito|sulphites|sulphite|sulfites|sulfite)\b/g, apply: (diet) => add(diet, 12) },
  { pattern: /\b(senza lupini|lupin[\s-]*free|lupine[\s-]*free|no lupin|no lupins|allergia ai lupini|allergia lupini)\b/g, apply: (diet) => add(diet, 13) },
  { pattern: /\b(lupini|lupino|lupins|lupines|lupin|lupine)\b/g, apply: (diet) => add(diet, 13) },
  { pattern: /\b(senza molluschi|senza molluschi|no molluscs|no mollusks|mollusc[\s-]*free|mollusk[\s-]*free|allergia ai molluschi|allergia molluschi)\b/g, apply: (diet) => add(diet, 14) },
  { pattern: /\b(molluschi|mollusco|molluscs|mollusks|mollusc|mollusk)\b/g, apply: (diet) => add(diet, 14) },
  { pattern: /\b(vegano|vegana|vegan)\b/g, apply: (diet) => { diet.vegan = true; } },
  { pattern: /\b(vegetariano|vegetariana|vegetarian)\b/g, apply: (diet) => { diet.vegetarian = true; } },
];

function add(diet: ActiveDiet, id: number) {
  if (!diet.avoid.includes(id)) diet.avoid.push(id);
}

function fold(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, " ");
}

export function parseDietQuery(raw: string): { diet: ActiveDiet; rest: string } {
  const diet: ActiveDiet = { avoid: [], vegan: false, vegetarian: false };
  let text = fold(raw);
  for (const phrase of PHRASES) {
    if (phrase.pattern.test(text)) {
      phrase.apply(diet);
      text = text.replace(phrase.pattern, " ");
    }
    phrase.pattern.lastIndex = 0;
  }
  diet.avoid.sort((a, b) => a - b);
  return { diet, rest: text.replace(/\s+/g, " ").trim() };
}

export function chipDiet(chips: Iterable<DietChip>): ActiveDiet {
  const diet: ActiveDiet = { avoid: [], vegan: false, vegetarian: false };
  for (const chip of chips) {
    if (chip === "gluten") add(diet, 1);
    if (chip === "lactose") add(diet, 7);
    if (chip === "crustaceans") add(diet, 2);
    if (chip === "nuts") add(diet, 8);
    if (chip === "vegan") diet.vegan = true;
    if (chip === "vegetarian") diet.vegetarian = true;
  }
  return diet;
}

export function mergeDiet(a: ActiveDiet, b: ActiveDiet): ActiveDiet {
  return {
    avoid: [...new Set([...a.avoid, ...b.avoid])].sort((x, y) => x - y),
    vegan: a.vegan || b.vegan,
    vegetarian: a.vegetarian || b.vegetarian,
  };
}

export function dietActive(diet: ActiveDiet): boolean {
  return diet.avoid.length > 0 || diet.vegan || diet.vegetarian;
}

export type Safety = {
  safe: boolean;
  conflicts: string[];
  note?: string;
};

export function assessSafety(item: CatalogItem, diet: ActiveDiet): Safety {
  if (!dietActive(diet)) return { safe: true, conflicts: [] };
  const conflicts: string[] = [];
  let note: string | undefined;
  if (diet.vegan && !item.vegan) conflicts.push("Non vegano · Not vegan");
  if (diet.vegetarian && !item.vegetarian) conflicts.push("Non vegetariano · Not vegetarian");
  for (const id of diet.avoid) {
    if (!item.allergens.includes(id)) continue;
    if (id === 1 && item.glutenFreeOption) {
      note = "Versione senza glutine · Gluten-free version";
      continue;
    }
    conflicts.push(allergenLabel(id));
  }
  if (!note && item.glutenFree && diet.avoid.includes(1)) note = "Senza glutine · Gluten free";
  return { safe: conflicts.length === 0, conflicts, note };
}

export function isSafe(item: CatalogItem, diet: ActiveDiet): boolean {
  return assessSafety(item, diet).safe;
}

export function allergenLabel(id: number): string {
  const found = ALLERGENS.find((item) => item.id === id);
  return found ? `${found.it} · ${found.en}` : String(id);
}

const ALLERGY_PHRASE: Record<number, string> = {
  1: "senza glutine",
  2: "senza crostacei",
  3: "senza uova",
  4: "senza pesce",
  5: "senza arachidi",
  6: "senza soia",
  7: "senza lattosio",
  8: "senza noci",
  9: "senza sedano",
  10: "senza senape",
  11: "senza sesamo",
  12: "senza solfiti",
  13: "senza lupini",
  14: "senza molluschi",
};

export function allergyNoteFromDiet(diet: ActiveDiet): string {
  const parts = [...diet.avoid].sort((a, b) => a - b).map((id) => ALLERGY_PHRASE[id]).filter((phrase): phrase is string => Boolean(phrase));
  if (diet.vegan) parts.push("vegano");
  else if (diet.vegetarian) parts.push("vegetariano");
  return parts.join(", ");
}

export function cleanAllergyNote(value: unknown): string | undefined {
  let text = String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 160);
  if (text.startsWith("(") && text.endsWith(")")) text = text.slice(1, -1).trim();
  return text || undefined;
}

export function dietSummary(diet: ActiveDiet): string {
  const parts: string[] = [];
  if (diet.vegan) parts.push("Vegano");
  if (diet.vegetarian) parts.push("Vegetariano");
  for (const id of diet.avoid) {
    const found = ALLERGENS.find((item) => item.id === id);
    parts.push(found ? `Senza ${found.it}` : `Senza ${id}`);
  }
  return parts.join(" + ");
}
