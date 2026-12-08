import { CATEGORIES, PRODUCTS } from './catalog.js';

export const WHATSAPP_NUMBER = '584245192867';
const CART_STORAGE_KEY = 'rodium-cart-v1';

export const getNextFocusIndex = (activeIndex, length, backwards = false) => {
  if (length <= 0) return -1;
  if (backwards) return activeIndex <= 0 ? length - 1 : activeIndex - 1;
  return activeIndex >= length - 1 ? 0 : activeIndex + 1;
};

export const normalizeSearchText = (value) => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

export const filterProducts = (products, query = '', category = 'Todos') => {
  const normalizedQuery = normalizeSearchText(query);
  const queryTokens = normalizedQuery.split(' ').filter(Boolean);
  return products.filter((product) => {
    const matchesCategory = category === 'Todos' || product.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = normalizeSearchText(`${product.name} ${product.brand}`);
    return queryTokens.every((token) => haystack.includes(token));
  });
};

export const groupProductsByBrand = (products) => {
  const groups = new Map();
  products.forEach((product) => {
    const brand = product.brand || 'Sin marca indicada';
    if (!groups.has(brand)) groups.set(brand, []);
    groups.get(brand).push(product);
  });

  return [...groups.entries()]
    .sort(([brandA], [brandB]) => normalizeSearchText(brandA).localeCompare(normalizeSearchText(brandB)))
    .map(([brand, items]) => ({ brand, products: items }));
};

export const addToCart = (cart, productId) => ({
  ...cart,
  [productId]: (Number(cart[productId]) || 0) + 1,
});

export const setCartQuantity = (cart, productId, quantity) => {
  const nextQuantity = Math.floor(Number(quantity));
  const nextCart = { ...cart };
  if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) {
    delete nextCart[productId];
    return nextCart;
  }
  nextCart[productId] = nextQuantity;
  return nextCart;
};

export const removeFromCart = (cart, productId) => {
  const nextCart = { ...cart };
  delete nextCart[productId];
  return nextCart;
};

export const clearCart = () => ({});

export const buildWhatsAppMessage = (cart, products) => {
  const items = products.filter((product) => Number(cart[product.id]) > 0);
  if (!items.length) return 'Hola RODIUM, quiero consultar el catálogo de perfumes.';

  const lines = items.map((product) => (
    `- ${product.category}: ${product.name} — ${product.brand} x${cart[product.id]}`
  ));

  return [
    'Hola RODIUM, quiero hacer el siguiente pedido:',
    '',
    ...lines,
    '',
    'Quedo atento(a) a la confirmación. Gracias.',
  ].join('\n');
};

export const buildWhatsAppUrl = (message) => (
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
);

const readStoredCart = () => {
  try {
    const stored = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '{}');
    return Object.fromEntries(
      Object.entries(stored).filter(([id, quantity]) => (
        PRODUCTS.some((product) => product.id === id) && Number.isInteger(quantity) && quantity > 0
      )),
    );
  } catch {
    return {};
  }
};

const saveStoredCart = (cart) => {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Private browsing or blocked storage should not prevent ordering.
  }
};

const icon = (name) => {
  const paths = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    bag: '<path d="M5 8.5h14l-1 10H6l-1-10Z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/>',
    trash: '<path d="M5 7h14M10 11v5M14 11v5M8 7l.7 12h6.6L16 7M9 7l1-2h4l1 2"/>',
    arrow: '<path d="M5 12h13M13 7l5 5-5 5"/>',
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths[name] || ''}</svg>`;
};

const createProductRow = (product) => {
  const item = document.createElement('li');
  item.className = 'product-row';
  item.dataset.productId = product.id;

  const copy = document.createElement('div');
  copy.className = 'product-copy';
  const name = document.createElement('strong');
  name.textContent = product.name;
  const brand = document.createElement('span');
  brand.textContent = product.brand;
  copy.append(name, brand);

  const addButton = document.createElement('button');
  addButton.className = 'icon-button add-button';
  addButton.type = 'button';
  addButton.dataset.action = 'add';
  addButton.dataset.productId = product.id;
  addButton.setAttribute('aria-label', `Agregar ${product.name} al carrito`);
  addButton.innerHTML = icon('plus');

  item.append(copy, addButton);
  return item;
};

const createBrandGroup = (brand, products) => {
  const group = document.createElement('div');
  group.className = 'brand-group';

  const heading = document.createElement('div');
  heading.className = 'brand-heading';
  const title = document.createElement('h3');
  title.textContent = brand;
  const count = document.createElement('span');
  count.textContent = `${products.length} ${products.length === 1 ? 'perfume' : 'perfumes'}`;
  heading.append(title, count);

  const list = document.createElement('ul');
  list.className = 'product-list';
  products.forEach((product) => list.appendChild(createProductRow(product)));
  group.append(heading, list);
  return group;
};

const createCategorySection = (category, products) => {
  const section = document.createElement('section');
  section.className = 'catalog-section';
  section.dataset.category = category;

  const heading = document.createElement('div');
  heading.className = 'section-heading';
  const title = document.createElement('h2');
  title.textContent = category;
  const count = document.createElement('span');
  count.textContent = `${products.length} ${products.length === 1 ? 'perfume' : 'perfumes'}`;
  heading.append(title, count);

  section.append(heading);
  groupProductsByBrand(products).forEach(({ brand, products: brandProducts }) => {
    section.appendChild(createBrandGroup(brand, brandProducts));
  });
  return section;
};

const init = () => {
  const productList = document.querySelector('#product-list');
  if (!productList) return;

  const searchInput = document.querySelector('#search-input');
  const resultsCount = document.querySelector('#results-count');
  const emptyState = document.querySelector('#empty-state');
  const categoryButtons = [...document.querySelectorAll('[data-category]')].filter((button) => button.matches('button'));
  const cartToggle = document.querySelector('#cart-toggle');
  const cartDrawer = document.querySelector('#cart-drawer');
  const cartBackdrop = document.querySelector('#cart-backdrop');
  const cartClose = document.querySelector('#cart-close');
  const cartItems = document.querySelector('#cart-items');
  const cartCount = document.querySelector('#cart-count');
  const cartLabel = document.querySelector('#cart-label');
  const cartTotal = document.querySelector('#cart-total');
  const whatsappOrder = document.querySelector('#whatsapp-order');
  const clearCartButton = document.querySelector('#clear-cart');
  const cartStatus = document.querySelector('#cart-status');

  let activeCategory = 'Todos';
  let cart = readStoredCart();
  let lastFocusedElement = null;

  const totalQuantity = () => Object.values(cart).reduce((total, quantity) => total + quantity, 0);

  const renderProducts = () => {
    const filtered = filterProducts(PRODUCTS, searchInput.value, activeCategory);
    productList.replaceChildren();

    if (!filtered.length) {
      emptyState.hidden = false;
      resultsCount.textContent = '0 resultados';
      return;
    }

    emptyState.hidden = true;
    resultsCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'resultado' : 'resultados'}`;
    const grouped = activeCategory === 'Todos'
      ? CATEGORIES.map((category) => [category, filtered.filter((product) => product.category === category)])
      : [[activeCategory, filtered]];
    grouped.filter(([, products]) => products.length).forEach(([category, products]) => {
      productList.appendChild(createCategorySection(category, products));
    });
  };

  const renderCart = () => {
    const quantity = totalQuantity();
    const productEntries = PRODUCTS.filter((product) => cart[product.id]);
    cartCount.textContent = quantity;
    cartLabel.textContent = quantity === 1 ? '1 perfume en tu pedido' : `${quantity} perfumes en tu pedido`;
    cartStatus.textContent = quantity
      ? `Tu pedido tiene ${quantity} ${quantity === 1 ? 'perfume' : 'perfumes'}.`
      : 'Tu pedido está vacío.';
    whatsappOrder.href = buildWhatsAppUrl(buildWhatsAppMessage(cart, PRODUCTS));
    whatsappOrder.classList.toggle('is-disabled', productEntries.length === 0);
    whatsappOrder.setAttribute('aria-disabled', String(productEntries.length === 0));
    clearCartButton.disabled = productEntries.length === 0;
    cartTotal.textContent = `${quantity} ${quantity === 1 ? 'unidad' : 'unidades'}`;
    cartItems.replaceChildren();

    if (!productEntries.length) {
      const empty = document.createElement('p');
      empty.className = 'cart-empty';
      empty.textContent = 'Tu pedido está vacío. Agrega perfumes desde el catálogo.';
      cartItems.append(empty);
      return;
    }

    productEntries.forEach((product) => {
      const item = document.createElement('article');
      item.className = 'cart-item';
      const copy = document.createElement('div');
      copy.className = 'cart-item-copy';
      const name = document.createElement('strong');
      name.textContent = product.name;
      const meta = document.createElement('span');
      meta.textContent = `${product.category} · ${product.brand}`;
      copy.append(name, meta);

      const controls = document.createElement('div');
      controls.className = 'quantity-controls';
      [['minus', 'Restar una unidad'], ['plus', 'Sumar una unidad']].forEach(([action, label]) => {
        const button = document.createElement('button');
        button.className = 'quantity-button';
        button.type = 'button';
        button.dataset.action = action === 'minus' ? 'decrease' : 'increase';
        button.dataset.productId = product.id;
        button.setAttribute('aria-label', `${label} de ${product.name}`);
        button.innerHTML = icon(action);
        controls.appendChild(button);
      });
      const number = document.createElement('span');
      number.className = 'quantity-number';
      number.textContent = cart[product.id];
      number.setAttribute('aria-label', `Cantidad ${cart[product.id]}`);
      controls.insertBefore(number, controls.lastChild);

      const remove = document.createElement('button');
      remove.className = 'remove-button';
      remove.type = 'button';
      remove.dataset.action = 'remove';
      remove.dataset.productId = product.id;
      remove.setAttribute('aria-label', `Quitar ${product.name} del pedido`);
      remove.innerHTML = icon('trash');
      controls.appendChild(remove);
      item.append(copy, controls);
      cartItems.appendChild(item);
    });
  };

  const changeCart = (nextCart) => {
    cart = nextCart;
    saveStoredCart(cart);
    renderCart();
  };

  const setDrawer = (open) => {
    if (open) lastFocusedElement = document.activeElement;
    cartDrawer.classList.toggle('is-open', open);
    cartDrawer.setAttribute('aria-hidden', String(!open));
    cartDrawer.inert = !open;
    cartToggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('cart-is-open', open);
    if (open) cartClose.focus();
    else if (lastFocusedElement instanceof HTMLElement && lastFocusedElement !== document.body) lastFocusedElement.focus();
  };

  const focusQuantityControl = (productId, action) => {
    const control = cartItems.querySelector(`[data-action="${action}"][data-product-id="${productId}"]`)
      || cartItems.querySelector(`[data-action="increase"][data-product-id="${productId}"]`);
    (control || cartClose).focus();
  };

  categoryButtons.forEach((button) => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category;
      categoryButtons.forEach((item) => item.classList.toggle('is-active', item === button));
      categoryButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      renderProducts();
    });
  });

  searchInput.addEventListener('input', () => {
    searchInput.parentElement.classList.toggle('has-value', Boolean(searchInput.value));
    renderProducts();
  });
  productList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="add"]');
    if (button) changeCart(addToCart(cart, button.dataset.productId));
  });

  cartItems.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const { productId, action } = button.dataset;
    if (action === 'increase') {
      changeCart(addToCart(cart, productId));
      focusQuantityControl(productId, 'increase');
    }
    if (action === 'decrease') {
      changeCart(setCartQuantity(cart, productId, cart[productId] - 1));
      focusQuantityControl(productId, 'decrease');
    }
    if (action === 'remove') {
      const currentItem = button.closest('.cart-item');
      const nextItem = currentItem?.nextElementSibling || currentItem?.previousElementSibling;
      const nextProductId = nextItem?.querySelector('[data-product-id]')?.dataset.productId;
      changeCart(removeFromCart(cart, productId));
      if (nextProductId) focusQuantityControl(nextProductId, 'increase');
      else cartClose.focus();
    }
  });

  cartToggle.addEventListener('click', () => setDrawer(true));
  cartClose.addEventListener('click', () => setDrawer(false));
  cartBackdrop.addEventListener('click', () => setDrawer(false));
  clearCartButton.addEventListener('click', () => {
    changeCart(clearCart());
    cartClose.focus();
  });
  document.addEventListener('keydown', (event) => {
    const drawerIsOpen = cartDrawer.classList.contains('is-open');
    if (drawerIsOpen && event.key === 'Tab') {
      const focusable = [...cartDrawer.querySelectorAll('button:not([disabled]), a[href], input:not([disabled])')];
      if (focusable.length) {
        const currentIndex = focusable.indexOf(document.activeElement);
        const shouldWrap = currentIndex === -1 || (event.shiftKey && currentIndex === 0) || (!event.shiftKey && currentIndex === focusable.length - 1);
        if (shouldWrap) {
          event.preventDefault();
          const nextIndex = currentIndex === -1 ? 0 : getNextFocusIndex(currentIndex, focusable.length, event.shiftKey);
          focusable[nextIndex].focus();
        }
      }
      return;
    }
    if (event.key === '/' && !drawerIsOpen && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      event.preventDefault();
      searchInput.focus();
    }
    if (event.key === 'Escape' && cartDrawer.classList.contains('is-open')) setDrawer(false);
  });
  whatsappOrder.addEventListener('click', (event) => {
    if (!productEntriesExist(cart)) event.preventDefault();
  });

  setDrawer(false);
  renderProducts();
  renderCart();
};

const productEntriesExist = (cart) => PRODUCTS.some((product) => cart[product.id]);

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}

