import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('repair orders select or create a client and persist its id', async () => {
  const [repairs, store] = await Promise.all([
    read('../../Sources/Screens/RepairsPage.swift'),
    read('../../Sources/Data/Store.swift'),
  ]);
  assert.match(repairs, /ClientPicker|ClientPrompt/);
  assert.match(repairs, /order\.clientID/);
  assert.match(store, /func update\(_ r: RepairOrder/);
});

test('Fiados use an existing client, amount, description and linked service', async () => {
  const fiados = await read('../../Sources/Screens/FiadosPage.swift');
  assert.match(fiados, /ClientPicker|ClientPrompt/);
  assert.match(fiados, /clientID/);
  assert.match(fiados, /description\.text/);
  assert.match(fiados, /Theme\.parseMoney/);
  assert.doesNotMatch(fiados, /nickname\.placeholderString|instagram\.placeholderString/);
});

test('sales link existing client identity to purchased product', async () => {
  const [sheets, store] = await Promise.all([
    read('../../Sources/Screens/Sheets.swift'),
    read('../../Sources/Data/Store.swift'),
  ]);
  assert.match(sheets, /ClientPicker|ClientPrompt/);
  assert.match(store, /func sell\([^\n]*clientID/);
  assert.match(store, /p\.clientID = clientID/);
});
