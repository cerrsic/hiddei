import test from 'node:test';
import assert from 'node:assert/strict';
import { GIRLS, BOYS, roster, HAIR_COLORS, OUTFIT_COLORS, SKIN_TONES, palettes } from '../characters.js';
import { createServer } from '../server.js';

const HEX = /^#[0-9a-fA-F]{6}$/;

test('roster has exactly 15 girls and 15 boys', () => {
  assert.equal(GIRLS.length, 15);
  assert.equal(BOYS.length, 15);
  assert.equal(roster.length, 30);
  assert.ok(GIRLS.every((c) => c.gender === 'girl'));
  assert.ok(BOYS.every((c) => c.gender === 'boy'));
});

test('every character is unique and fully defined', () => {
  const ids = new Set();
  const names = new Set();
  const hairIds = new Set(HAIR_COLORS.map((p) => p.id));
  const outfitIds = new Set(OUTFIT_COLORS.map((p) => p.id));
  const skinIds = new Set(SKIN_TONES.map((p) => p.id));

  for (const c of roster) {
    assert.ok(c.id && !ids.has(c.id), `duplicate/empty id ${c.id}`);
    ids.add(c.id);
    assert.ok(c.name && !names.has(c.name.toLowerCase()), `duplicate/empty name ${c.name}`);
    names.add(c.name.toLowerCase());
    assert.ok(hairIds.has(c.hair), `unknown hair palette ${c.hair}`);
    assert.ok(outfitIds.has(c.outfit), `unknown outfit palette ${c.outfit}`);
    assert.ok(skinIds.has(c.skin), `unknown skin palette ${c.skin}`);
    assert.match(c.accent, HEX);
    assert.ok(c.hairStyle && c.outfitStyle);
  }
});

test('palettes have a free entry and valid hex colors', () => {
  for (const list of [HAIR_COLORS, OUTFIT_COLORS, SKIN_TONES]) {
    assert.ok(list.length >= 4);
    assert.ok(list.some((p) => p.cost === 0), 'needs a free default');
    for (const p of list) {
      assert.match(p.color, HEX);
      assert.ok(p.cost >= 0);
    }
  }
  assert.deepEqual(Object.keys(palettes).sort(), ['hair', 'outfit', 'skin']);
});

test('GET /api/characters returns 15 girls and 15 boys', async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/characters`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.girls.length, 15);
    assert.equal(data.boys.length, 15);
    assert.equal(data.total, 30);
    assert.deepEqual(data.counts, { girls: 15, boys: 15 });
    assert.equal(data.palettes.hair.length, HAIR_COLORS.length);

    const page = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(page.status, 200);
    const html = await page.text();
    assert.match(html, /hiddei/);
    assert.match(html, /\/app\.js/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
