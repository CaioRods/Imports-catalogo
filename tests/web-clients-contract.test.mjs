import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../sistema/oon0qbdj6w/', import.meta.url);
const source = (name) => readFile(new URL(name, root), 'utf8');

test('web clients have CRUD, profile history and explicit history loading', async () => {
  const [screen, core, app] = await Promise.all([source('telas-clientes.js'), source('core.js'), source('app.js')]);
  assert.match(screen, /export function clientes/);
  assert.match(screen, /loadClientHistory/);
  assert.match(screen, /archiveClient/);
  assert.match(core, /export async function createClient/);
  assert.match(core, /export async function updateClient/);
  assert.match(app, /cadastro-clientes/);
});

test('Fiado uses a client relation and no longer collects duplicate contact data', async () => {
  const [screen, core] = await Promise.all([source('telas-fiados.js'), source('core.js')]);
  assert.match(screen, /f-cliente/);
  assert.match(screen, /client_id/);
  assert.doesNotMatch(screen, /id="f-nome"|id="f-apelido"|id="f-insta"/);
  assert.match(core, /client_id: fields\.client_id/);
});

test('web routes keep site analytics under visits and make Clientes the CRM', async () => {
  const [app, menu] = await Promise.all([source('app.js'), source('telas-mais.js')]);
  assert.match(app, /cadastro-clientes/);
  assert.match(app, /visitas: \[M\.clientes/);
  assert.match(app, /clientes: \[M\.clientes/);
  assert.match(menu, /Visitas do site/);
  assert.match(menu, /cadastro-clientes/);
});
