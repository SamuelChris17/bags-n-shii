const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 5500;
const bundledDataDir = path.join(__dirname, 'data');
const dataDir = process.env.DATA_DIR || bundledDataDir;
const usersFile = path.join(dataDir, 'users.json');
const productsFile = path.join(dataDir, 'products.json');
const secretFile = path.join(dataDir, 'session-secret.txt');
const uploadsDir = process.env.UPLOADS_DIR || path.join(__dirname, 'uploads');

fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });

const defaultProducts = [
  { id: 'weekender', name: 'The Weekender', description: 'Caramel leather', price: 248000, image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85' },
  { id: 'mini', name: 'The Mini', description: 'Forest green', price: 168000, image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=85' },
  { id: 'shoulder', name: 'The Shoulder', description: 'Warm black', price: 198000, image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=85' }
];

function readJson(file, fallback) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; } }
function writeJson(file, value) { fs.writeFileSync(file, JSON.stringify(value, null, 2)); }

if (!fs.existsSync(productsFile)) {
  const bundledProductsFile = path.join(bundledDataDir, 'products.json');
  writeJson(productsFile, readJson(bundledProductsFile, defaultProducts));
  const bundledUploadsDir = path.join(__dirname, 'uploads');
  if (uploadsDir !== bundledUploadsDir && fs.existsSync(bundledUploadsDir)) {
    for (const filename of fs.readdirSync(bundledUploadsDir)) {
      const source = path.join(bundledUploadsDir, filename);
      const destination = path.join(uploadsDir, filename);
      if (fs.statSync(source).isFile() && !fs.existsSync(destination)) fs.copyFileSync(source, destination);
    }
  }
}

if (!fs.existsSync(secretFile)) fs.writeFileSync(secretFile, crypto.randomBytes(48).toString('hex'), { mode: 0o600 });

const allowedOrigins = new Set([
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  ...(process.env.ALLOWED_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean)
]);
const isProduction = process.env.NODE_ENV === 'production';

const allowedExtensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (req, file, callback) => callback(null, `${req.params.id}-${crypto.randomBytes(8).toString('hex')}${allowedExtensions[file.mimetype] || ''}`)
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!allowedExtensions[file.mimetype]) return callback(new Error('Only JPG, PNG, WEBP, or GIF images are allowed.'));
    callback(null, true);
  }
});

app.disable('x-powered-by');
if (isProduction) app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));
app.use((req, res, next) => {
  const origin = req.get('Origin');
  if (!origin) return next();
  if (!allowedOrigins.has(origin)) return res.status(403).json({ error: 'Origin not allowed.' });
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(session({
  secret: fs.readFileSync(secretFile, 'utf8'),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: process.env.COOKIE_SAME_SITE || (isProduction ? 'none' : 'lax'),
    secure: isProduction,
    maxAge: 1000 * 60 * 60 * 8
  }
}));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

function requireAdmin(req, res, next) {
  if (!req.session?.user || req.session.user.role !== 'admin') return res.status(401).json({ error: 'Administrator authentication required.' });
  const users = readJson(usersFile, []);
  if (!users.some((user) => user.email === req.session.user.email && user.role === 'admin')) return res.status(403).json({ error: 'Administrator access denied.' });
  next();
}

app.get('/api/products', (req, res) => res.json(readJson(productsFile, defaultProducts)));

app.post('/api/admin/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const user = readJson(usersFile, []).find((entry) => entry.email === email);
  if (!user || user.role !== 'admin' || !await bcrypt.compare(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }
  req.session.regenerate((error) => {
    if (error) return res.status(500).json({ error: 'Unable to create session.' });
    req.session.user = { email: user.email, role: 'admin' };
    res.json({ authenticated: true, email: user.email });
  });
});

app.get('/api/admin/session', requireAdmin, (req, res) => res.json({ authenticated: true, email: req.session.user.email }));

app.post('/api/admin/logout', (req, res) => req.session.destroy(() => res.json({ authenticated: false })));

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const products = readJson(productsFile, defaultProducts);
  const product = products.find((entry) => entry.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  const name = String(req.body.name || '').trim();
  const description = String(req.body.description || '').trim();
  const price = Number(req.body.price);
  if (!name || !description || !Number.isFinite(price) || price < 0) return res.status(400).json({ error: 'Name, description, and a valid price are required.' });

  Object.assign(product, { name, description, price });
  writeJson(productsFile, products);
  res.json(product);
});

app.post('/api/admin/reset-products', requireAdmin, (req, res) => {
  writeJson(productsFile, defaultProducts);
  res.json(defaultProducts);
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const products = readJson(productsFile, defaultProducts);
  const name = String(req.body.name || '').trim();
  const description = String(req.body.description || '').trim();
  const price = Number(req.body.price);
  if (!name || !description || !Number.isFinite(price) || price < 0) {
    return res.status(400).json({ error: 'Name, description, and a valid price are required.' });
  }
  const baseId = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'bag';
  let id = baseId;
  let suffix = 2;
  while (products.some((product) => product.id === id)) id = `${baseId}-${suffix++}`;
  const product = { id, name, description, price, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85' };
  products.push(product);
  writeJson(productsFile, products);
  res.status(201).json(product);
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const products = readJson(productsFile, defaultProducts);
  const index = products.findIndex((product) => product.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Product not found.' });
  products.splice(index, 1);
  writeJson(productsFile, products);
  res.json({ deleted: req.params.id });
});

app.post('/api/admin/products/:id/image', requireAdmin, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No valid image was uploaded.' });
  const products = readJson(productsFile, defaultProducts);
  const product = products.find((entry) => entry.id === req.params.id);
  if (!product) {
    fs.unlinkSync(req.file.path);
    return res.status(404).json({ error: 'Product not found.' });
  }
  const imageUrl = `/uploads/${req.file.filename}`;
  product.image = imageUrl;
  writeJson(productsFile, products);
  res.json({ image: imageUrl });
});

app.use('/uploads', express.static(uploadsDir, { fallthrough: false, maxAge: '1h' }));

app.use(express.static(__dirname));
app.listen(PORT, () => console.log(`Alleluia secure server running at http://localhost:${PORT}`));
