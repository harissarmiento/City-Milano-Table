import assert from "node:assert/strict";
import test from "node:test";
import { enqueue, readQueue, shouldQueue, writeQueue } from "../src/lib/remote";

function memory() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}

test("failed writes queue in order and drop when drained", () => {
  const store = memory();
  enqueue({ method: "POST", path: "/api/tables/1/items", body: { name: "Polpo" } }, store);
  enqueue({ method: "DELETE", path: "/api/tables/1/items/abc" }, store);
  enqueue({ method: "GET", path: "/api/tables" }, store);
  const queued = readQueue(store);
  assert.equal(queued.length, 2);
  assert.equal(queued[0].method, "POST");
  assert.equal(queued[1].method, "DELETE");
  writeQueue(queued.slice(1), store);
  assert.equal(readQueue(store).length, 1);
  writeQueue([], store);
  assert.equal(readQueue(store).length, 0);
});

test("only unreachable responses are worth retrying", () => {
  assert.equal(shouldQueue(null), true);
  assert.equal(shouldQueue(403), true);
  assert.equal(shouldQueue(500), true);
  assert.equal(shouldQueue(400), false);
  assert.equal(shouldQueue(200), false);
});
