const store = window.AllelouiaStore;
const cartItems = document.querySelector('#cartItems');

async function renderCart() {
  const cart = store.getCart();
  const response = await fetch('/api/products', { credentials: 'same-origin' });
  const products = response.ok ? await response.json() : store.getProducts();
  const enriched = cart.map((item) => ({ ...item, product: products.find((product) => product.id === item.id) })).filter((item) => item.product);
  const quantity = enriched.reduce((total, item) => total + item.quantity, 0);
  const subtotal = enriched.reduce((total, item) => total + item.product.price * item.quantity, 0);

  document.querySelector('#cartCountHeading').textContent = `(${quantity})`;
  document.querySelector('#cartSubtotal').textContent = `₦${subtotal.toLocaleString('en-NG')}`;
  document.querySelector('#cartTotal').textContent = `₦${subtotal.toLocaleString('en-NG')}`;

  if (!enriched.length) {
    cartItems.innerHTML = '<div class="empty-cart"><h2>Your bag is empty.</h2><a href="index.html#shop">Continue shopping</a></div>';
    return;
  }

  cartItems.innerHTML = enriched.map((item) => `
    <article class="cart-item" data-cart-id="${item.id}">
      <img src="${item.product.image}" alt="${item.product.name}">
      <div class="cart-item-info"><h2>${item.product.name}</h2><p>${item.product.description}</p><strong>₦${Number(item.product.price).toLocaleString('en-NG')}</strong></div>
      <div class="cart-item-actions"><div class="quantity-control"><button data-action="decrease" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button data-action="increase" aria-label="Increase quantity">+</button></div><button class="remove-item" data-action="remove">Remove</button></div>
    </article>`).join('');
}

cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const itemElement = button.closest('[data-cart-id]');
  const cart = store.getCart();
  const item = cart.find((entry) => entry.id === itemElement.dataset.cartId);

  if (button.dataset.action === 'increase') item.quantity += 1;
  if (button.dataset.action === 'decrease') item.quantity -= 1;
  if (button.dataset.action === 'remove' || item.quantity <= 0) cart.splice(cart.indexOf(item), 1);
  store.saveCart(cart);
  renderCart();
});

document.querySelector('#checkoutButton').addEventListener('click', () => alert('Checkout is ready to be connected to a payment provider.'));
renderCart();
