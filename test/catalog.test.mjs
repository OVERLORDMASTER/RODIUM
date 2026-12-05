import test from 'node:test';
import assert from 'node:assert/strict';

import { CATEGORIES, PRODUCTS, normalizeProductKey } from '../catalog.js';

test('exports the three RODIUM categories in the approved order', () => {
  assert.deepEqual(CATEGORIES, ['Dama', 'Caballero', 'Unisex']);
});

test('every catalog row has a visible name, brand, category, and unique id', () => {
  assert.ok(PRODUCTS.length > 0);

  const ids = new Set(PRODUCTS.map((product) => product.id));
  assert.equal(ids.size, PRODUCTS.length);

  for (const product of PRODUCTS) {
    assert.equal(typeof product.name, 'string');
    assert.ok(product.name.trim());
    assert.equal(typeof product.brand, 'string');
    assert.ok(product.brand.trim());
    assert.ok(CATEGORIES.includes(product.category));
  }
});

test('the catalog has no repeated normalized product key', () => {
  const keys = PRODUCTS.map((product) => normalizeProductKey(product.name, product.category));
  assert.equal(new Set(keys).size, keys.length);
});

test('category is part of the product key', () => {
  assert.notEqual(
    normalizeProductKey('9AM', 'Dama'),
    normalizeProductKey('9AM', 'Unisex'),
  );
});

test('keeps source rows that share a name across Dama and Caballero', () => {
  for (const name of ['9 PM', 'Carolina Herrera Clasico']) {
    assert.ok(PRODUCTS.some((product) => product.name === name && product.category === 'Dama'));
    assert.ok(PRODUCTS.some((product) => product.name === name && product.category === 'Caballero'));
  }
});

test('keeps the source spelling Gold Rush in Caballero', () => {
  assert.ok(PRODUCTS.some((product) => product.name === 'Gold Rush' && product.category === 'Caballero'));
  assert.equal(PRODUCTS.some((product) => product.name === 'Cold Rush' && product.category === 'Caballero'), false);
});

