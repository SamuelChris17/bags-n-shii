const store = window.AllelouiaStore;
const fallbackDetails = {
  weekender: { eyebrow: 'The travel essential', color: 'Caramel', material: 'Full-grain leather', size: '42 × 28 × 18 cm', capacity: '18 litres', storyTitle: 'Built for weekends that become stories.', story: 'The Weekender was imagined for early departures, spontaneous roads, and the quiet confidence of carrying only what matters. Its structured silhouette holds its shape, while its soft leather handles make every journey feel easy.' },
  mini: { eyebrow: 'The compact essential', color: 'Forest green', material: 'Smooth vegan leather', size: '24 × 19 × 10 cm', capacity: '5 litres', storyTitle: 'A little bag with a life of its own.', story: 'The Mini is designed for days that ask for freedom. Small enough to feel effortless and thoughtfully divided to keep everyday essentials close, it turns a simple outing into a moment of intention.' },
  shoulder: { eyebrow: 'The everyday essential', color: 'Warm black', material: 'Soft pebbled leather', size: '31 × 22 × 8 cm', capacity: '8 litres', storyTitle: 'Made to settle naturally into your rhythm.', story: 'The Shoulder follows the curve of the day—from morning plans to evenings that run late. Its understated form gives it ease, while the secure interior keeps everything personal, organised, and within reach.' }
};

const id = new URLSearchParams(window.location.search).get('id') || 'weekender';

async function loadProduct() {
  const response = await fetch('/api/products', { credentials: 'same-origin' });
  const products = await response.json();
  const product = products.find((item) => item.id === id) || products[0];
  const detail = { ...fallbackDetails[product.id] };

  document.title = `${product.name} — Allelouia`;
  document.querySelector('#detailImage').src = product.image;
  document.querySelector('#detailImage').alt = product.name;
  document.querySelector('#detailName').textContent = product.name;
  document.querySelector('#detailDescription').textContent = product.description;
  document.querySelector('#detailPrice').textContent = `₦${Number(product.price).toLocaleString('en-NG')}`;
  document.querySelector('#detailEyebrow').textContent = detail.eyebrow;
  document.querySelector('#detailColor').textContent = detail.color;
  document.querySelector('#detailMaterial').textContent = detail.material;
  document.querySelector('#detailSize').textContent = detail.size;
  document.querySelector('#detailCapacity').textContent = detail.capacity;
  document.querySelector('#storyTitle').textContent = detail.storyTitle;
  document.querySelector('#storyText').textContent = detail.story;

  document.querySelector('#detailQuantity').addEventListener('input', (event) => {
    event.target.value = event.target.value.replace(/[^0-9]/g, '').slice(0, 3);
  });

  document.querySelector('#detailAddButton').addEventListener('click', () => {
    const quantityInput = document.querySelector('#detailQuantity');
    const quantity = Math.max(1, parseInt(quantityInput.value, 10) || 1);
    quantityInput.value = String(quantity);

    const cart = store.getCart();
    const existing = cart.find((item) => item.id === product.id);
    if (existing) existing.quantity += quantity;
    else cart.push({ id: product.id, quantity });
    store.saveCart(cart);
    renderCount();
  });
}

function renderCount() {
  const quantity = store.getCart().reduce((total, item) => total + item.quantity, 0);
  document.querySelector('#detailBagCount').textContent = quantity;
}

document.querySelector('#detailCartButton').addEventListener('click', () => window.location.href = 'cart.html');
renderCount();
loadProduct();
