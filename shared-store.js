window.AllelouiaStore = (() => {
  const PRODUCT_KEY = 'allelouia_products';
  const CART_KEY = 'allelouia_cart';
  const apiBaseUrl = String(window.ALLELOUIA_API_BASE_URL || '').replace(/\/+$/, '');
  const defaultProducts = [
    { id: 'weekender', name: 'The Weekender', description: 'Caramel leather', price: 248, image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85' },
    { id: 'mini', name: 'The Mini', description: 'Forest green', price: 168, image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=85' },
    { id: 'shoulder', name: 'The Shoulder', description: 'Warm black', price: 198, image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=85' }
  ];
  const apiUrl = (path) => `${apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  const apiFetch = (path, options = {}) => fetch(apiUrl(path), { ...options, credentials: 'include' });
  const assetUrl = (path) => {
    if (!path || !apiBaseUrl || /^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(path)) return path;
    return new URL(path, `${apiBaseUrl}/`).href;
  };
  const getProducts = () => JSON.parse(localStorage.getItem(PRODUCT_KEY)) || defaultProducts;
  const saveProducts = (products) => localStorage.setItem(PRODUCT_KEY, JSON.stringify(products));
  const getCart = () => JSON.parse(localStorage.getItem(CART_KEY)) || [];
  const saveCart = (cart) => localStorage.setItem(CART_KEY, JSON.stringify(cart));
  return { defaultProducts, apiUrl, apiFetch, assetUrl, getProducts, saveProducts, getCart, saveCart, resetProducts: () => saveProducts(defaultProducts) };
})();
