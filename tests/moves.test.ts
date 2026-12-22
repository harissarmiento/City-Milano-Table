import assert from "node:assert/strict";
import test from "node:test";
import { addItem, emptyFloor, moveItem, moveParty, reserveTable, reservedTables, seatGuest, tableById } from "../src/lib/floor";
import { itemLine, quoteWeight, seatBadge } from "../src/lib/format";
import type { OrderItem } from "../src/lib/types";

const fiorentina: OrderItem = {
  id: "steak",
  name: "Fiorentina Piemontese",
  course: "secondi",
  qty: 1,
  positions: [1, 2],
  weightHg: 13,
  linePrice: "€182",
  catalogId: "fiorentina",
};

test("13 hg of Fiorentina prices at €182", () => {
  const quote = quoteWeight(13, 14);
  assert.equal(quote.summary, "13 hg (1.3 kg) × €14/hg = €182");
  assert.equal(quote.linePrice, "€182");
  assert.equal(itemLine(fiorentina), "P1/P2 Fiorentina Piemontese (13 hg) — €182");
  assert.equal(seatBadge([1, 2]), "P1/P2");
  assert.equal(seatBadge([]), "All");
});

test("moving a party keeps seats, reservation and the running timer", () => {
  const seatedAt = 1_700_000_000_000;
  let floor = seatGuest(emptyFloor(), 1, seatedAt);
  floor = reserveTable(floor, 1, { name: "Rossi", arrival: "20:30" });
  floor = addItem(floor, 1, fiorentina, seatedAt);
  floor = {
    ...floor,
    tables: floor.tables.map((table) => (table.id === 1 ? { ...table, elapsedMs: 90_000 } : table)),
  };
  const moved = moveParty(floor, 1, 5, "replace");
  const source = tableById(moved, 1);
  const dest = tableById(moved, 5);
  assert.equal(source?.status, "empty");
  assert.equal(source?.items.length, 0);
  assert.equal(source?.reservation, null);
  assert.equal(dest?.status, "occupied");
  assert.equal(dest?.seatedAt, seatedAt);
  assert.equal(dest?.elapsedMs, 90_000);
  assert.equal(dest?.timerRunning, true);
  assert.equal(dest?.reservation?.name, "Rossi");
  assert.equal(dest?.items[0]?.positions.join("/"), "1/2");
  assert.equal(dest?.items[0]?.weightHg, 13);
  assert.equal(dest?.items[0]?.linePrice, "€182");
  assert.equal(itemLine(dest!.items[0]!), "P1/P2 Fiorentina Piemontese (13 hg) — €182");
});

test("moving one dish keeps its seats and weight", () => {
  let floor = addItem(emptyFloor(), 1, fiorentina, 5_000);
  floor = moveItem(floor, 1, "steak", 8, 9_000);
  const dest = tableById(floor, 8);
  assert.equal(tableById(floor, 1)?.items.length, 0);
  assert.equal(dest?.items.length, 1);
  assert.equal(dest?.status, "occupied");
  assert.equal(dest?.items[0]?.positions.join("/"), "1/2");
  assert.equal(dest?.items[0]?.linePrice, "€182");
  assert.equal(dest?.seatedAt, 9_000);
});

test("merging onto a busy table keeps that table's timer", () => {
  let floor = addItem(emptyFloor(), 1, fiorentina, 1_000);
  floor = addItem(floor, 5, { ...fiorentina, id: "other", name: "Risotto", positions: [3] }, 2_000);
  const moved = moveParty(floor, 1, 5, "merge");
  const dest = tableById(moved, 5);
  assert.equal(dest?.seatedAt, 2_000);
  assert.equal(dest?.items.map((item) => item.id).join(","), "other,steak");
  assert.equal(tableById(moved, 1)?.status, "empty");
});

test("reserved tables sort by arrival and skip seated tables", () => {
  let floor = reserveTable(emptyFloor(), 8, { name: "Late", arrival: "21:00" });
  floor = reserveTable(floor, 2, { name: "Early", arrival: "18:30" });
  floor = reserveTable(floor, 4, { name: "No time", arrival: "" });
  floor = seatGuest(floor, 6, 1_000);
  floor = reserveTable(floor, 6, { name: "Seated", arrival: "17:00" });
  const reserved = reservedTables(floor.tables);
  assert.equal(reserved.map((table) => table.id).join(","), "2,8,4");
  assert.equal(reserved[0]?.reservation?.name, "Early");
});
