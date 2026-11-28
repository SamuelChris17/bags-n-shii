const bagCount = document.querySelector('#bagCount');
const store = window.AllelouiaStore;
let cart = store.getCart();

function renderBagCount() {
  const quantity = cart.reduce((total, item) => total + item.quantity, 0);
  bagCount.textContent = quantity;
}

async function syncProductCards() {
  const response = await fetch('/api/products', { credentials: 'same-origin' });
  if (!response.ok) return;
  const products = await response.json();
  products.forEach((product) => {
    const existingCards = document.querySelectorAll(`[data-product-id="${product.id}"]`);
    if (!existingCards.length) {
      const card = document.createElement('article');
      card.className = 'product-card extra-bag';
      card.dataset.productId = product.id;
      card.innerHTML = `
        <div class="product-image"><img src="${product.image}" alt="${product.name}"></div>
        <div class="product-info"><div><h3>${product.name}</h3><p>${product.description}</p></div><strong>₦${Number(product.price).toLocaleString('en-NG')}</strong></div>
        <button class="add-button" data-product="${product.name}">Add to bag</button>`;
      document.querySelector('#productGrid').appendChild(card);
    }
    document.querySelectorAll(`[data-product-id="${product.id}"]`).forEach((card) => {
      card.querySelector('h3').textContent = product.name;
      card.querySelector('.product-info p').textContent = product.description;
      card.querySelector('.product-info strong').textContent = `₦${Number(product.price).toLocaleString('en-NG')}`;
      card.querySelector('.product-image img').src = product.image;
      card.querySelector('.product-image img').alt = product.name;
    });
  });
  document.querySelectorAll('.product-card[data-product-id]').forEach((card) => {
    if (!products.some((product) => product.id === card.dataset.productId)) card.remove();
  });
}

renderBagCount();
syncProductCards();
setInterval(syncProductCards, 3000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) syncProductCards();
});
document.querySelector('#cartButton').addEventListener('click', () => window.location.href = 'cart.html');

const searchOverlay = document.querySelector('#searchOverlay');

document.querySelector('#searchButton').addEventListener('click', () => {
  searchOverlay.classList.add('open');
  searchOverlay.setAttribute('aria-hidden', 'false');
  document.querySelector('#searchInput').focus();
});
document.querySelector('#searchClose').addEventListener('click', () => {
  searchOverlay.classList.remove('open');
  searchOverlay.setAttribute('aria-hidden', 'true');
});
document.querySelector('.search-overlay form').addEventListener('submit', (event) => {
  event.preventDefault();
});

const viewAllButton = document.querySelector('#viewAllButton');
const productGrid = document.querySelector('#productGrid');

viewAllButton.addEventListener('click', (event) => {
  event.preventDefault();
  const expanded = productGrid.classList.toggle('expanded');
  viewAllButton.setAttribute('aria-expanded', String(expanded));
  viewAllButton.classList.toggle('is-expanded', expanded);
  viewAllButton.firstChild.textContent = expanded ? 'Show less ' : 'View all ';
});

productGrid.addEventListener('click', (event) => {
  const button = event.target.closest('.add-button');
  if (button) {
    const card = button.closest('.product-card');
    addProductToCart(card);
    button.textContent = 'Added ✓';
    button.classList.add('added');
    setTimeout(() => {
      button.textContent = 'Add to bag';
      button.classList.remove('added');
    }, 1400);
    return;
  }

  const card = event.target.closest('.product-card');
  if (card) window.location.href = `product.html?id=${encodeURIComponent(card.dataset.productId)}`;
});

async function addProductToCart(card) {
  const response = await fetch('/api/products', { credentials: 'same-origin' });
  const products = await response.json();
  const product = products.find((item) => item.id === card.dataset.productId);
  const existing = cart.find((item) => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push({ id: product.id, quantity: 1 });
  store.saveCart(cart);
  renderBagCount();
}

// Shared mobile-sidebar.js handles navigation on all pages.
