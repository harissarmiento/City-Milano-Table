import { getTextWidth, measureTextWrap } from "@evenrealities/pretext";
import { HUD_ARROW, HUD_CHECK, HUD_RESERVED, courseLabel, elapsedMs, formatClock, formatTimer, itemLine, sortItems } from "./format";
import type { FloorState, PaneFocus, TableState } from "./types";
import { COURSES } from "./types";

export const HUD_BOX = {
  status: { x: 0, y: 0, w: 576, h: 28, border: 0, pad: 0 },
  left: { x: 0, y: 30, w: 122, h: 258, border: 2, pad: 2 },
  right: { x: 126, y: 30, w: 450, h: 258, border: 2, pad: 2 },
} as const;

const LEFT_INNER = HUD_BOX.left.w - 2 * (HUD_BOX.left.border + HUD_BOX.left.pad);
const RIGHT_INNER = HUD_BOX.right.w - 2 * (HUD_BOX.right.border + HUD_BOX.right.pad);
const BODY_LINES = Math.floor((HUD_BOX.left.h - 2 * (HUD_BOX.left.border + HUD_BOX.left.pad)) / 27);

const ARROW_PREFIX = `${HUD_ARROW} `;
const ARROW_WIDTH = getTextWidth(ARROW_PREFIX);

function blankPrefix(): string {
  let prefix = "";
  while (getTextWidth(prefix + " ") <= ARROW_WIDTH) prefix += " ";
  while (prefix && getTextWidth(prefix) > ARROW_WIDTH) prefix = prefix.slice(0, -1);
  return prefix.length ? prefix : " ";
}

const IDLE_PREFIX = blankPrefix();

export type HudLayout = {
  status: string;
  tables: string;
  order: string;
  focus: PaneFocus;
  lines: number;
  scroll: number;
};

function wrapLine(text: string, width: number): string[] {
  if (!text) return [""];
  if (getTextWidth(text) <= width) return [text];
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  const pushWord = (word: string) => {
    if (getTextWidth(word) <= width) {
      current = word;
      return;
    }
    let chunk = "";
    for (const char of word) {
      if (getTextWidth(chunk + char) <= width) chunk += char;
      else {
        if (chunk) lines.push(chunk);
        chunk = char;
      }
    }
    current = chunk;
  };
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (getTextWidth(next) <= width) current = next;
    else {
      if (current) lines.push(current);
      pushWord(word);
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function tableMark(table: TableState): string {
  if (table.status === "occupied") return HUD_CHECK;
  if (table.status === "reserved") return HUD_RESERVED;
  return "";
}

function tableRow(table: TableState, selected: boolean): string {
  const mark = tableMark(table);
  const label = `T${table.id}${mark ? ` ${mark}` : ""}`;
  return `${selected ? ARROW_PREFIX : IDLE_PREFIX}${label}`;
}

export function batteryIcon(level: number | null): string {
  if (level == null || Number.isNaN(level)) return "▁▁▁▁";
  const filled = Math.max(0, Math.min(4, Math.round(level / 25)));
  return `${"▄".repeat(filled)}${"▁".repeat(4 - filled)}`;
}

export function statusLine(now: Date, battery: number | null): string {
  const pct = battery == null ? "--%" : `${Math.round(battery)}%`;
  return `${batteryIcon(battery)} ${pct}  ${formatClock(now)}`;
}

function leftLines(floor: FloorState, selected: number): string[] {
  const rows = BODY_LINES;
  let start = Math.max(1, selected - 4);
  start = Math.min(start, 31 - rows);
  const end = start + rows - 1;
  const lines: string[] = [];
  for (let id = start; id <= end; id += 1) {
    const table = floor.tables[id - 1];
    lines.push(tableRow(table, id === selected));
  }
  if (start > 1) lines[0] = `${IDLE_PREFIX}↑`;
  if (end < 30) lines[lines.length - 1] = `${IDLE_PREFIX}..30`;
  return lines;
}

function headerLines(table: TableState, focus: PaneFocus, now: number, above: boolean, below: boolean): string[] {
  const focusMark = focus === "order" ? "● " : "";
  const hints = `${above ? " ↑" : ""}${below ? " ↓" : ""}`;
  if (table.status === "reserved") {
    const name = (table.reservation?.name?.trim() || "—").slice(0, 28);
    const arrival = (table.reservation?.arrival?.trim() || "—").slice(0, 8);
    return [`${focusMark}T${table.id} ${HUD_RESERVED}  RESERVED${hints}`, `Name: ${name}`, `Arrival: ${arrival}`];
  }
  if (table.status === "occupied") {
    return [`${focusMark}T${table.id} ${HUD_CHECK}  ${formatTimer(elapsedMs(table, now))}${hints}`];
  }
  return [`${focusMark}T${table.id}${hints}`];
}

function bodyLines(table: TableState): string[] {
  const lines: string[] = [];
  const grouped = new Map<string, ReturnType<typeof sortItems>>();
  for (const course of COURSES) grouped.set(course.id, []);
  for (const item of sortItems(table.items)) grouped.get(item.course)?.push(item);
  for (const course of COURSES) {
    const items = grouped.get(course.id) ?? [];
    if (!items.length) continue;
    lines.push(courseLabel(course.id));
    for (const item of items) lines.push(`  ${itemLine(item)}`);
  }
  if (!lines.length) {
    lines.push(table.status === "reserved" ? "No preorder" : table.status === "occupied" ? "Seated" : "Empty");
  }
  return lines;
}

export function buildHud(input: {
  floor: FloorState;
  selected: number;
  focus: PaneFocus;
  orderScroll: number;
  now: number;
  battery: number | null;
}): HudLayout {
  const table = input.floor.tables[Math.min(29, Math.max(0, input.selected - 1))];
  const visualBody = bodyLines(table).flatMap((line) => wrapLine(line, RIGHT_INNER));
  const probeHeader = headerLines(table, input.focus, input.now, false, false).flatMap((line) => wrapLine(line, RIGHT_INNER));
  const room = Math.max(1, BODY_LINES - probeHeader.length);
  const maxScroll = Math.max(0, visualBody.length - room);
  const scroll = Math.min(Math.max(0, input.orderScroll), maxScroll);
  const above = scroll > 0;
  const below = scroll + room < visualBody.length;
  const header = headerLines(table, input.focus, input.now, above, below).flatMap((line) => wrapLine(line, RIGHT_INNER));
  const windowLines = visualBody.slice(scroll, scroll + Math.max(1, BODY_LINES - header.length));
  const orderText = [...header, ...windowLines].slice(0, BODY_LINES).join("\n");
  const tables = leftLines(input.floor, table.id).slice(0, BODY_LINES).join("\n");
  const status = statusLine(new Date(input.now), input.battery);
  const measured = measureTextWrap(orderText, RIGHT_INNER);
  const order = measured.lineCount > BODY_LINES ? orderText.split("\n").slice(0, BODY_LINES).join("\n") : orderText;
  return { status, tables, order, focus: input.focus, lines: BODY_LINES, scroll };
}

export const HUD_METRICS = { leftInner: LEFT_INNER, rightInner: RIGHT_INNER, bodyLines: BODY_LINES };
