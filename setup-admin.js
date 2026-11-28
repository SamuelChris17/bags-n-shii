const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const email = (process.env.ADMIN_EMAIL || 'admin@allelouia.com').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!password) throw new Error('Set ADMIN_PASSWORD before running setup-admin.');

const dataDir = process.env.DATA_DIR || path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const hash = bcrypt.hashSync(password, 12);
fs.writeFileSync(path.join(dataDir, 'users.json'), JSON.stringify([{ email, passwordHash: hash, role: 'admin' }], null, 2), { mode: 0o600 });
console.log(`Administrator account created for ${email}.`);
