import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const root = new URL("../../", import.meta.url);
const shell = readFileSync(new URL("Sources/Screens/Shell.swift", root), "utf8");
const clientPath = new URL("Sources/Screens/ClientsPage.swift", root);
const visitsPath = new URL("Sources/Screens/SiteVisitsPage.swift", root);

test("Mac navigation separates client directory from site metrics", () => {
  assert.match(shell, /case overview, stock, add, repairs, fiados, quote, sales, labels, prices, settings, profile, clients, siteVisits/);
  assert.match(shell, /case \.clients: return "Clientes"/);
  assert.match(shell, /case \.siteVisits: return "Visitas do site"/);
  assert.match(shell, /case \.clients: p = ClientsPage\(\)/);
  assert.match(shell, /case \.siteVisits: p = SiteVisitsPage\(\)/);
});

test("client directory exposes an explicit history action and site visits remain intact", () => {
  assert.ok(existsSync(clientPath), "new client directory screen should exist");
  assert.ok(existsSync(visitsPath), "existing site metrics screen should move intact");
  const clients = readFileSync(clientPath, "utf8");
  const visits = readFileSync(visitsPath, "utf8");
  assert.match(clients, /Histórico/);
  assert.match(clients, /loadClientHistory/);
  assert.match(clients, /archiveClient/);
  assert.match(visits, /rpc\/site_stats/);
  assert.match(visits, /header\("Visitas do site"/);
});
