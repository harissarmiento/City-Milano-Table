export const TABLE_COUNT = 30;
export const SEAT_COUNT = 20;

export const COURSES = [
  { id: "antipasti", label: "Antipasti" },
  { id: "primi", label: "Primi" },
  { id: "secondi", label: "Secondi" },
  { id: "dolci", label: "Dolci" },
  { id: "vini", label: "Vini" },
] as const;

export type CourseId = (typeof COURSES)[number]["id"];
export type TableStatus = "empty" | "reserved" | "occupied";
export type WineColor = "White" | "Red" | "Rosé" | "Sparkling";
export type WineServe = "glass" | "bottle";

export type OrderItem = {
  id: string;
  name: string;
  course: CourseId;
  qty: number;
  positions: number[];
  detail?: string;
  catalogId?: string;
  allergens?: number[];
  vegetarian?: boolean;
  vegan?: boolean;
  glutenFree?: boolean;
  glutenFreeOption?: boolean;
  weightHg?: number;
  linePrice?: string;
  allergyNote?: string;
  ordinal?: number;
};

export type Reservation = {
  name: string;
  arrival: string;
};

export type TableState = {
  id: number;
  status: TableStatus;
  reservation: Reservation | null;
  seatedAt: number | null;
  elapsedMs: number;
  timerRunning: boolean;
  items: OrderItem[];
};

export type FloorState = {
  revision: number;
  tables: TableState[];
};

export type CatalogItem = {
  id: string;
  name: string;
  hudName?: string;
  course: CourseId;
  group: string;
  price: string;
  aliases: string[];
  allergens: number[];
  vegetarian: boolean;
  vegan: boolean;
  glutenFree?: boolean;
  glutenFreeOption?: boolean;
  pricePerHg?: number;
  color?: WineColor;
  serve?: WineServe;
  grapes?: string;
};

export type ParsedItem = {
  name: string;
  course: CourseId;
  qty: number;
  positions: number[] | null;
  detail?: string;
  catalogId?: string;
};

export type VoiceAction =
  | { type: "clear"; table: number | null }
  | { type: "seat"; table: number | null }
  | { type: "remove"; table: number | null; items: ParsedItem[] }
  | { type: "add"; table: number | null; items: ParsedItem[]; seat: boolean }
  | { type: "noop"; reason: string };

export type Gesture = "up" | "down" | "tap" | "double";
export type PaneFocus = "tables" | "order";
