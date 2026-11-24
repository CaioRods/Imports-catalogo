import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const sync = readFileSync(new URL("../../Sources/Data/SyncEngine.swift", import.meta.url), "utf8");
const store = readFileSync(new URL("../../Sources/Data/Store.swift", import.meta.url), "utf8");
const realtime = readFileSync(new URL("../../Sources/Data/Realtime.swift", import.meta.url), "utf8");

test("Mac sync pushes clients before linked records and pulls clients before records", () => {
  assert.match(sync, /static let clientColumns = "id,business,name,nickname,phone,instagram,photo_path,created_by,created_at,updated_at,archived_at"/);
  assert.match(sync, /private func pushClients\(/);
  assert.match(sync, /private func pullClients\(/);
  const normal = sync.slice(sync.indexOf("let normal = {"), sync.indexOf("// primeira vez deste Mac"));
  assert.ok(normal.indexOf("pullClients") < normal.indexOf("migratePendingFiadosToClients"));
  assert.ok(normal.indexOf("migratePendingFiadosToClients") < normal.indexOf("pushClients"));
  assert.ok(normal.indexOf("pushClients") < normal.indexOf("pushProducts"));
  assert.ok(normal.indexOf("pushClients") < normal.indexOf("pushRepairs"));
  assert.ok(normal.indexOf("pushClients") < normal.indexOf("pushFiados"));
  assert.ok(normal.indexOf("pullClients") < normal.indexOf("pullProducts"));
  assert.ok(normal.indexOf("pullClients") < normal.indexOf("pullRepairs"));
  assert.ok(normal.indexOf("pullClients") < normal.indexOf("pullFiados"));
});

test("Mac Fiado writes use client_id and history queries stay business-scoped", () => {
  assert.match(sync, /static let fiadoColumns = "id,business,description,amount,repair_id,client_id,paid,created_by,created_at,updated_at,paid_at"/);
  assert.match(sync, /func loadClientHistory\(/);
  assert.ok(sync.includes("client_id=eq.\\(clientID)&"));
  assert.ok(sync.includes("business=eq.\\(business)"));
  assert.match(store, /func migratePendingFiadosToClients\(/);
  assert.match(store, /pendingClientPhotos\[client\.id\]/);
  assert.match(realtime, /"clients"/);
});
