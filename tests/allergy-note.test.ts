import assert from "node:assert/strict";
import test from "node:test";
import { allergyNoteFromDiet } from "../src/lib/diet";
import { addItem, emptyFloor, ensureFloor, tableById, updateItem } from "../src/lib/floor";
import { itemLine } from "../src/lib/format";
import type { OrderItem } from "../src/lib/types";

test("active filters become an Italian note beside the dish", () => {
  assert.equal(allergyNoteFromDiet({ avoid: [1], vegan: false, vegetarian: false }), "senza glutine");
  assert.equal(allergyNoteFromDiet({ avoid: [7, 1], vegan: false, vegetarian: false }), "senza glutine, senza lattosio");
  assert.equal(allergyNoteFromDiet({ avoid: [2, 8], vegan: false, vegetarian: false }), "senza crostacei, senza noci");

  const dish: OrderItem = {
    id: "risotto",
    name: "Risotto Vongole",
    course: "primi",
    qty: 1,
    positions: [1],
    allergyNote: allergyNoteFromDiet({ avoid: [1], vegan: false, vegetarian: false }),
  };
  let floor = addItem(emptyFloor(), 4, dish, 1_000);
  assert.equal(itemLine(tableById(floor, 4)!.items[0]!), "P1 Risotto Vongole (senza glutine)");

  floor = updateItem(floor, 4, "risotto", { positions: [2] });
  assert.equal(tableById(floor, 4)!.items[0]!.allergyNote, "senza glutine");

  floor = updateItem(floor, 4, "risotto", { allergyNote: "senza glutine, senza lattosio" });
  assert.equal(itemLine(tableById(floor, 4)!.items[0]!), "P2 Risotto Vongole (senza glutine, senza lattosio)");

  floor = updateItem(floor, 4, "risotto", { allergyNote: "" });
  assert.equal(tableById(floor, 4)!.items[0]!.allergyNote, undefined);
  assert.equal(itemLine(tableById(floor, 4)!.items[0]!), "P2 Risotto Vongole");

  const kept = ensureFloor(JSON.parse(JSON.stringify(addItem(emptyFloor(), 1, { ...dish, id: "polpo", name: "Polpo", positions: [], allergyNote: "senza noci" }, 1))));
  assert.equal(itemLine(tableById(kept, 1)!.items[0]!), "Shared Polpo (senza noci)");
});
