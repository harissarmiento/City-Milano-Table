import { sql, withTransaction } from "./db";
import { emptyFloor, ensureFloor } from "./floor";
import type { FloorState } from "./types";

function parseState(value: unknown): FloorState {
  const raw = typeof value === "string" ? JSON.parse(value) : value;
  return ensureFloor(raw as FloorState);
}

export async function readFloor(): Promise<FloorState> {
  const rows = await sql<{ state: unknown }>("select state from floor where id = 1");
  if (!rows[0]) {
    const fresh = emptyFloor();
    await sql(
      "insert into floor (id, revision, state) values (1, $1, $2::jsonb) on conflict (id) do nothing",
      [fresh.revision, JSON.stringify(fresh)],
    );
    const again = await sql<{ state: unknown }>("select state from floor where id = 1");
    return again[0] ? parseState(again[0].state) : fresh;
  }
  return parseState(rows[0].state);
}

export async function mutateFloor(mutator: (floor: FloorState) => FloorState): Promise<FloorState> {
  return withTransaction(async (query) => {
    const rows = await query<{ state: unknown }>("select state from floor where id = 1 for update");
    const current = rows[0] ? parseState(rows[0].state) : emptyFloor();
    const next = mutator(current);
    const bumped: FloorState = { ...next, revision: current.revision + 1 };
    const payload = JSON.stringify(bumped);
    if (!rows[0]) {
      await query("insert into floor (id, revision, state) values (1, $1, $2::jsonb)", [bumped.revision, payload]);
    } else {
      await query("update floor set revision = $1, state = $2::jsonb, updated_at = now() where id = 1", [
        bumped.revision,
        payload,
      ]);
    }
    return bumped;
  });
}
