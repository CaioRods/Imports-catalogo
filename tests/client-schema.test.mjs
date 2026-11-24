import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const masterSQL = readFileSync(new URL("supabase/banco-completo.sql", root), "utf8").toLowerCase();
const fiadosSQL = readFileSync(new URL("supabase/fiados.sql", root), "utf8").toLowerCase();

test("full SQL adds a business-scoped clients table idempotently", () => {
  assert.match(masterSQL, /create table if not exists public\.clients/);
  assert.match(masterSQL, /business\s+text not null/);
  assert.match(masterSQL, /nickname\s+text/);
  assert.match(masterSQL, /instagram\s+text/);
  assert.match(masterSQL, /photo_path\s+text/);
  assert.match(masterSQL, /archived_at\s+timestamptz/);
});

test("services, products, and Fiados gain nullable client links", () => {
  for (const table of ["repairs", "products", "fiados"]) {
    assert.match(masterSQL, new RegExp(`alter table public\\.${table} add column if not exists client_id uuid`));
  }
  assert.match(masterSQL, /alter table public\.fiados add column if not exists client_id uuid/);
  assert.match(fiadosSQL, /add column if not exists client_id uuid/);
});

test("legacy Fiado details backfill clients without destructive SQL", () => {
  assert.match(masterSQL, /person_name/);
  assert.match(masterSQL, /update public\.fiados/);
  assert.match(masterSQL, /set client_id/);
  assert.doesNotMatch(masterSQL, /drop\s+table\b/);
  assert.doesNotMatch(masterSQL, /drop\s+column\b/);
  assert.doesNotMatch(masterSQL, /delete\s+from\s+public\.(fiados|repairs|products|clients)\b/);
});

test("new Fiados can omit legacy person fields after profiles move to clients", () => {
  assert.match(masterSQL, /alter table public\.fiados alter column person_name drop not null/);
  assert.match(fiadosSQL, /alter table public\.fiados alter column person_name drop not null/);
});

test("client table is private to authenticated store accounts and realtime", () => {
  assert.match(masterSQL, /alter table public\.clients enable row level security/);
  assert.match(masterSQL, /clients_loja/);
  assert.match(masterSQL, /public\.eh_loja\(\)/);
  assert.match(masterSQL, /supabase_realtime add table public\.clients/);
});
