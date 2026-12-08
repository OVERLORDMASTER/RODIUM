import test from 'node:test';
import assert from 'node:assert/strict';

import {
  addToCart,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  clearCart,
  filterProducts,
  groupProductsByBrand,
  getNextFocusIndex,
  normalizeSearchText,
  removeFromCart,
  setCartQuantity,
} from '../app.js';
import { PRODUCTS } from '../catalog.js';

test('normalizes accents and case for search', () => {
  assert.equal(normalizeSearchText("L'Eau d'Issey"), 'l eau d issey');
});

test('filters by perfume name, brand, and category', () => {
  const byName = filterProducts(PRODUCTS, 'oud', 'Unisex');
  assert.ok(byName.length > 0);
  assert.ok(byName.every((product) => product.category === 'Unisex'));
  assert.ok(byName.some((product) => product.name.includes('Oud')));

  const byBrand = filterProducts(PRODUCTS, 'victoria secret', 'Dama');
  assert.ok(byBrand.length > 0);
  assert.ok(byBrand.every((product) => product.brand === "Victoria's Secret"));

  const allDama = filterProducts(PRODUCTS, '', 'Dama');
  assert.ok(allDama.length > 0);
  assert.ok(allDama.every((product) => product.category === 'Dama'));
});

test('groups visible perfumes by brand in alphabetical order', () => {
  const groups = groupProductsByBrand([
    { id: '1', name: 'Eros', brand: 'Versace', category: 'Caballero' },
    { id: '2', name: 'Chance', brand: 'Chanel', category: 'Dama' },
    { id: '3', name: 'Dylan Blue', brand: 'Versace', category: 'Caballero' },
  ]);

  assert.deepEqual(groups.map(({ brand, products }) => [brand, products.map((product) => product.id)]), [
    ['Chanel', ['2']],
    ['Versace', ['1', '3']],
  ]);
});

test('adding the same product increments its cart quantity', () => {
  const product = PRODUCTS.find((item) => item.name === 'Bombshell');
  const once = addToCart({}, product.id);
  const twice = addToCart(once, product.id);

  assert.deepEqual(once, { [product.id]: 1 });
  assert.deepEqual(twice, { [product.id]: 2 });
});

test('quantity updates and removing an item keep cart state predictable', () => {
  const product = PRODUCTS.find((item) => item.name === 'Bombshell');
  const cart = { [product.id]: 1 };

  assert.deepEqual(setCartQuantity(cart, product.id, 3), { [product.id]: 3 });
  assert.deepEqual(setCartQuantity(cart, product.id, 0), {});
  assert.deepEqual(removeFromCart(cart, product.id), {});
});

test('clearing the cart returns an empty cart', () => {
  assert.deepEqual(clearCart({ perfume: 2 }), {});
});

test('WhatsApp output includes recipient, category, product, and quantity', () => {
  const product = PRODUCTS.find((item) => item.name === 'Bombshell');
  const message = buildWhatsAppMessage({ [product.id]: 2 }, PRODUCTS);
  const url = buildWhatsAppUrl(message);

  assert.match(message, /Dama/);
  assert.match(message, /Bombshell/);
  assert.match(message, /x2/);
  assert.match(url, /^https:\/\/wa\.me\/584245192867\?text=/);
  assert.match(decodeURIComponent(url.split('text=')[1]), /Bombshell/);
});

test('focus trap wraps from either edge of the cart drawer', () => {
  assert.equal(getNextFocusIndex(0, 4, true), 3);
  assert.equal(getNextFocusIndex(3, 4, false), 0);
  assert.equal(getNextFocusIndex(1, 4, false), 2);
});

