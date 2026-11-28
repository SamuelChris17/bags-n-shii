const loginSection = document.querySelector('#adminLogin');
const dashboard = document.querySelector('#adminDashboard');
const grid = document.querySelector('#adminGrid');

async function getSession() {
  const response = await fetch('/api/admin/session', { credentials: 'same-origin' });
  return response.ok;
}

async function renderAdminProducts() {
  const response = await fetch('/api/products', { credentials: 'same-origin' });
  if (!response.ok) return;
  const products = await response.json();
  grid.innerHTML = products.map((product) => `
    <article class="admin-product" data-admin-id="${product.id}">
      <img src="${product.image}" alt="${product.name}" class="admin-product-preview">
      <label>Product name<input type="text" data-field="name" value="${product.name}"></label>
      <label>Description<input type="text" data-field="description" value="${product.description}"></label>
      <label>Price (NGN)<input type="number" min="0" step="1" data-field="price" value="${product.price}"></label>
      <label>Bag picture<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-image-input></label>
      <button type="button" class="save-product">Save changes</button>
      <button type="button" class="delete-product">Delete product</button>
    </article>`).join('');
}

async function showDashboard() {
  loginSection.hidden = true;
  dashboard.hidden = false;
  await renderAdminProducts();
}

document.querySelector('#loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const response = await fetch('/api/admin/login', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: document.querySelector('#adminEmail').value,
      password: document.querySelector('#adminPassword').value
    })
  });
  const result = await response.json();
  if (response.ok) {
    document.querySelector('#adminPassword').value = '';
    await showDashboard();
  } else {
    document.querySelector('#loginError').textContent = result.error || 'Unable to sign in.';
  }
});

document.querySelector('#adminLogout').addEventListener('click', async () => {
  await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' });
  dashboard.hidden = true;
  loginSection.hidden = false;
  document.querySelector('#adminPassword').value = '';
});

grid.addEventListener('change', (event) => {
  const input = event.target.closest('[data-image-input]');
  if (!input || !input.files[0]) return;
  const card = input.closest('[data-admin-id]');
  card.querySelector('.admin-product-preview').src = URL.createObjectURL(input.files[0]);
});

document.querySelector('#newProductForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector('button');
  submitButton.disabled = true;
  const response = await fetch('/api/admin/products', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: document.querySelector('#newProductName').value,
      description: document.querySelector('#newProductDescription').value,
      price: Number(document.querySelector('#newProductPrice').value)
    })
  });
  submitButton.disabled = false;
  if (!response.ok) {
    const result = await response.json();
    alert(result.error || 'Unable to add product.');
    return;
  }
  form.reset();
  await renderAdminProducts();
});

grid.addEventListener('click', async (event) => {
  const button = event.target.closest('.save-product');
  if (button) {
    const card = button.closest('[data-admin-id]');
    const payload = {};
    card.querySelectorAll('[data-field]').forEach((input) => {
      payload[input.dataset.field] = input.dataset.field === 'price' ? Number(input.value) : input.value;
    });
    const response = await fetch(`/api/admin/products/${encodeURIComponent(card.dataset.adminId)}`, {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      const result = await response.json();
      alert(result.error || 'Unable to save product.');
      return;
    }

    const imageInput = card.querySelector('[data-image-input]');
    if (imageInput.files[0]) {
      const formData = new FormData();
      formData.append('image', imageInput.files[0]);
      const imageResponse = await fetch(`/api/admin/products/${encodeURIComponent(card.dataset.adminId)}/image`, {
        method: 'POST',
        credentials: 'same-origin',
        body: formData
      });
      if (!imageResponse.ok) {
        const result = await imageResponse.json();
        alert(result.error || 'Unable to upload picture.');
        return;
      }
    }

    button.textContent = 'Saved ✓';
    setTimeout(() => button.textContent = 'Save changes', 1400);
    await renderAdminProducts();
  }

  const deleteButton = event.target.closest('.delete-product');
  if (deleteButton) {
    const card = deleteButton.closest('[data-admin-id]');
    if (!confirm('Delete this product permanently?')) return;
    const response = await fetch(`/api/admin/products/${encodeURIComponent(card.dataset.adminId)}`, {
      method: 'DELETE',
      credentials: 'same-origin'
    });
    if (response.ok) await renderAdminProducts();
    else alert('Unable to delete product.');
  }
});

document.querySelector('#resetProducts').addEventListener('click', async () => {
  const response = await fetch('/api/admin/reset-products', { method: 'POST', credentials: 'same-origin' });
  if (response.ok) await renderAdminProducts();
});

getSession().then((authenticated) => authenticated ? showDashboard() : Promise.resolve());
