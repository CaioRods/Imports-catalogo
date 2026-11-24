import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const project = new URL("../../", import.meta.url);
const models = readFileSync(new URL("Sources/Data/Models.swift", project), "utf8");
const store = readFileSync(new URL("Sources/Data/Store.swift", project), "utf8");

test("Mac transaction models keep optional client links in the snake_case payload", () => {
  for (const [name, next] of [["Product", "struct Fiado"], ["Fiado", "enum RepairStatus"], ["RepairOrder", "// MARK: - Atividade"]]) {
    const start = models.indexOf(`struct ${name}:`);
    const end = models.indexOf(next, start + 1);
    const section = models.slice(start, end < 0 ? undefined : end);
    assert.match(section, /var clientID: UUID\?/);
    assert.match(section, /clientID = "client_id"/);
    if (name !== "Fiado") assert.match(section, /clientID = try c\.decodeIfPresent\(UUID\.self/);
  }
});

test("Mac snapshots default new client state while retaining local pending writes", () => {
  assert.match(store, /var clients: \[Client\]\?/);
  assert.match(store, /var pendingClients: \[UUID\]\?/);
  assert.match(store, /clients = s\.clients \?\? \[\]/);
  assert.match(store, /pendingClients = Set\(s\.pendingClients \?\? \[\]\)/);
  assert.match(store, /func createClient\(_/);
  assert.match(store, /func archiveClient\(_/);
});
