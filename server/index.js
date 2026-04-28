const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const Database = require('better-sqlite3');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// --- CONFIG & DB ---
const PORT = 3005;
const SECRET_KEY = 'GCM-PRIVATE-KEY-SECRET-2026';

const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEArlInhc+CorHcB6P7GT+h
FzMl2Fd2XnMrVh//6KISZ72227eI7tFDkhChpq+GkxhoXpw22wl3chCXyexLLosR
Kl0MAw/5Eq5sEv44IZ7h+lLt0IIUPqR+YPDMuu62JlVL+quFoh1TNu3P9MJgB/07
RvfWqxk6JPP9wtoUeAhdaJrqJqgDfZqyfL33SA306mKrePEgtWFNTfNNYSyhSt9m
yB1TkzdGSu+iDKMlUwYCVb7vKWino62qye9bMR1m2PsC5EqgpvsrftQEjRE4jYtj
Wump8gdQDsuT06HXIAC5wPgKTTUPUVhH12Q/gn10+/tTxC8ExhhqVmNOjcdpJj+l
FwIDAQAB
-----END PUBLIC KEY-----`;

const MOCK_PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCuUieFz4KisdwH
o/sZP6EXMyXYV3ZecytWH//oohJnvbbbt4ju0UOSEKGmr4aTGGhenDbbCXdyEJfJ
7EsuixEqXQwDD/kSrmwS/jghnuH6Uu3QghQ+pH5g8My67rYmVUv6q4WiHVM27c/0
wmAH/TtG99arGTok8/3C2hR4CF1omuomqAN9mrJ8vfdIDfTqYqt48SC1YU1N801h
LKFK32bIHVOTN0ZK76IMoyVTBgJVvu8paKejrarJ71sxHWbY+wLkSqCm+yt+1ASN
ETiNi2Na6anyB1AOy5PTodcgALnA+ApNNQ9RWEfXZD+CfXT7+1PELwTGGGpWY06N
x2kmP6UXAgMBAAECggEABcv5ldDhY+OiO3wlJ3Z0Nunz146Lrcxf+Tc13ViLtXjG
PJGNM36F+V964KjJmC6hmd57/ICuFimdwpCMV3nhvOo8h1rf9NJpXvWmjDJVCsFN
4zcle90geWdzMhbUu9BDpzb49KZ2U/HzOQ0VqxkCqvN8PKhUGf0lx8r/ZJZyn2h+
ixk/6POs0ty14S967eC0mozI0TP511Ceou8cxSifSN03tYiGzhkWcZHmUr6vjjN2
7e4QfsZoEMy4KY97xwBlRADnGJ7V0WjOIxH6ZPUGs4MlA2iqOwb79WhjEeOq6r6X
LXlzKqyHuv070zQf75ELO99OsaHxyjEQ58S8h8ayIQKBgQDxNHy0M2792p+UWfMF
3B4JQLVT+D4MhkdnCemxBMrbBd3Ba5xphggzplcdnPe4VBndC/r0XqExIhJBJqvo
2PBl172ujT1tinGLM5PjanRMJtFk/7O1tCpT0zs9yq5xB+4KrfBxLw6cy6sveo2v
PkebCnVUb6M4nPj/qtLulU5k3wKBgQC5A2wIePisROePRD6hXjBLYadlSnmWEOq2
Ez0Fiui3wHdq/TX1IQLG0HJqTs0ZRVe5EVSDKo1G7MOJmgedWJdi0Repo+P8GutC
T6/oBInbY33HCP8RqJBMGAKeE+xOZCEH/mvGw1TlwesqIrmajKRvZY4o065Z4c0+
Q8o721nOyQKBgQDuxMFpdLy7iG6N4VjkBRiqmialn8h0h3wpMLPn6tGQbMcvEAJ+
pxJ5ZoE4LElAa+hKW/CpdP9l7s9ZNRnZ3t5iQmVfZCtZw0FQxdbwuVG0jHyd2U2h
Yl7AKgqryXZTJ8FpSvQIZse1SRwFXPDid+lUPc8VrYlKooEOPaCeUqiOywKBgDYK
mNjUtRZkvhqr/XtXLtYl/SZqHZ/G6zgp4G4pCBb8YiVfNw6WCOCX7IO+5svV5GzL
chsqJ8Aq0mb0FftQ8E9N8hJ8K9Ds8AEbk686/CWYJxonN5Ip4ZRIgyM3gJPZTYiv
OT4Cul6uSQmywPIy2KktSdwFEO1yNmhUltLrHI15AoGBAOOmra5yOXo7Ealy3wrn
ANvaljSp1AeLMbf+xaL7GdqnzShVocRJBOJReC6quA7PqsfDIEhKp/Xu1SwMSYDU
WLiVE6yQ87AE+hZvWm6czMfN4xINPww31sq12i7bvgUl6uj5IzCmIyCqRIsKpg5Z
nCRKKIIPEymzZtXxPY8mF83L
-----END PRIVATE KEY-----`;

const dbFile = path.join(__dirname, 'data.db');
const db = new Database(dbFile);

// --- INITIALISATION DB ---
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
  CREATE TABLE IF NOT EXISTS postes (
    id INTEGER PRIMARY KEY,
    name TEXT,
    cid INTEGER,
    status TEXT DEFAULT 'ready',
    timeLeft INTEGER DEFAULT 0,
    arduinoPin INTEGER
  );
  CREATE TABLE IF NOT EXISTS sales (
    id TEXT PRIMARY KEY,
    pid INTEGER,
    cname TEXT,
    dur INTEGER,
    price INTEGER,
    op TEXT,
    date TEXT
  );
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT
  );
  CREATE TABLE IF NOT EXISTS consoles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT
  );
  CREATE TABLE IF NOT EXISTS tariffs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cid INTEGER,
    dur INTEGER,
    price INTEGER
  );
`);

// --- SEED INITIAL DATA ---
const seedData = () => {
  const userCount = db.prepare("SELECT count(*) as total FROM users").get().total;
  if (userCount === 0) {
    const users = [
      { name: 'DOTCOM ADMIN',   username: 'admin',  password: 'admin123',  role: 'admin' },
      { name: 'Kassim BARBOZA', username: 'gerant', password: 'gerant123', role: 'manager' },
      { name: 'GO DOTCOM',      username: 'user',   password: 'user123',   role: 'manager' },
    ];
    const stmt = db.prepare("INSERT INTO users (name, username, password, role) VALUES (?, ?, ?, ?)");
    users.forEach(u => stmt.run(u.name, u.username, u.password, u.role));
  }

  const consoleCount = db.prepare("SELECT count(*) as total FROM consoles").get().total;
  if (consoleCount === 0) {
    const consoles = ['PS2', 'PS3', 'PS4', 'Xbox 360', 'Wii', 'Switch'];
    const stmt = db.prepare("INSERT INTO consoles (name) VALUES (?)");
    consoles.forEach(c => stmt.run(c));
  }

  const tariffCount = db.prepare("SELECT count(*) as total FROM tariffs").get().total;
  if (tariffCount === 0) {
    const tariffs = [
      { cid: 1, dur: 10, price:  50 }, { cid: 1, dur: 30, price: 100 }, { cid: 1, dur: 45, price: 150 }, { cid: 1, dur: 60, price: 200 },
      { cid: 2, dur: 10, price:  50 }, { cid: 2, dur: 30, price: 100 }, { cid: 2, dur: 60, price: 200 },
      { cid: 3, dur: 15, price: 100 }, { cid: 3, dur: 30, price: 150 }, { cid: 3, dur: 60, price: 250 },
      { cid: 4, dur: 10, price:  50 }, { cid: 4, dur: 30, price: 100 },
      { cid: 5, dur: 30, price:  75 }, { cid: 5, dur: 60, price: 125 },
      { cid: 6, dur: 30, price: 150 }, { cid: 6, dur: 60, price: 250 },
    ];
    const stmt = db.prepare("INSERT INTO tariffs (cid, dur, price) VALUES (?, ?, ?)");
    tariffs.forEach(t => stmt.run(t.cid, t.dur, t.price));
  }

  const posteCount = db.prepare("SELECT count(*) as total FROM postes").get().total;
  if (posteCount === 0) {
    for (let i = 1; i <= 8; i++) {
      db.prepare("INSERT INTO postes (id, name, cid, arduinoPin) VALUES (?, ?, ?, ?)").run(
        i, `POSTE ${i}`, [1, 2, 3, 4, 1, 5, 3, 6][i-1], i + 1
      );
    }
  }
};
seedData();

// --- HARDWARE (ARDUINO MOCK/SERIAL) ---
let serialPort = null;
try {
  const { SerialPort } = require('serialport');
  serialPort = new SerialPort({ path: '/dev/ttyUSB0', baudRate: 9600 }, (err) => {
    if (err) console.log('⚠️ Arduino non détecté sur /dev/ttyUSB0. Mode simulation activé.');
  });
} catch (e) {
  console.log('⚠️ Erreur serialport. Check environnement.');
}

function sendHardwareCmd(pin, state) {
  const cmd = `P${pin}:${state}\n`;
  console.log(`🔌 MATÉRIEL : Pin ${pin} -> ${state ? 'ON' : 'OFF'}`);
  if (serialPort && serialPort.isOpen) {
    serialPort.write(cmd);
  }
}

// --- UTILITAIRES ---
function getMachineId() {
  try {
    if (process.platform === 'linux') return execSync('cat /etc/machine-id').toString().trim();
    if (process.platform === 'win32') {
      const output = execSync('wmic csproduct get uuid').toString();
      return output.split('\n')[1].trim();
    }
    return 'unknown-os';
  } catch (e) {
    return 'error-hwid';
  }
}

function checkLicense() {
  const licenseRow = db.prepare("SELECT value FROM settings WHERE key = 'license'").get();
  if (!licenseRow) return { valid: false, reason: 'NO_LICENSE' };
  try {
    const license = JSON.parse(licenseRow.value);
    const { machineId, expiry, signature } = license;
    const currentMachineId = getMachineId();
    if (machineId !== currentMachineId) return { valid: false, reason: 'WRONG_MACHINE', hwid: currentMachineId };
    const expiryDate = new Date(expiry);
    if (new Date() > expiryDate) return { valid: false, reason: 'EXPIRED', expiry: expiryDate };
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(JSON.stringify({ machineId, expiry }));
    const isValid = verifier.verify(PUBLIC_KEY, signature, 'base64');
    if (!isValid) return { valid: false, reason: 'INVALID_SIGNATURE' };
    return { valid: true, expiry: expiryDate };
  } catch (e) {
    return { valid: false, reason: 'INVALID_FORMAT' };
  }
}

// --- SERVER SETUP ---
const app = express();
app.use(cors());
app.use(express.json());

// --- BACKGROUND TIMER ---
setInterval(() => {
  try {
    const activePostes = db.prepare("SELECT * FROM postes WHERE status = 'active'").all();
    for (const p of activePostes) {
      const newTime = p.timeLeft - 1;
      if (newTime <= 0) {
        db.prepare("UPDATE postes SET status = 'ready', timeLeft = 0 WHERE id = ?").run(p.id);
        if (p.arduinoPin) sendHardwareCmd(p.arduinoPin, false);
      } else {
        db.prepare("UPDATE postes SET timeLeft = ? WHERE id = ?").run(newTime, p.id);
      }
    }
  } catch (e) {}
}, 1000);

const licenseGuard = (req, res, next) => {
  const status = checkLicense();
  if (!status.valid && !['/api/license/activate', '/api/license/status'].includes(req.path)) {
    return res.status(403).json({ error: 'License Expired or Invalid', ...status });
  }
  next();
};
app.use(licenseGuard);

// --- ROUTES ---

// License
app.get('/api/license/status', (req, res) => res.json(checkLicense()));
app.post('/api/license/activate', (req, res) => {
  const { code } = req.body;
  const currentMachineId = getMachineId();
  if (!code || isNaN(code)) return res.status(400).json({ error: 'Code invalide' });
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + parseInt(code));
  const expiryStr = expiry.toISOString();
  const payload = JSON.stringify({ machineId: currentMachineId, expiry: expiryStr });
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(payload);
  const signature = signer.sign(MOCK_PRIVATE_KEY, 'base64');
  const licenseToken = JSON.stringify({ machineId: currentMachineId, expiry: expiryStr, signature });
  db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('license', ?)").run(licenseToken);
  res.json({ success: true, expiry: expiryStr, machineId: currentMachineId });
});

// Postes
app.get('/api/postes', (req, res) => res.json(db.prepare("SELECT * FROM postes").all()));
app.post('/api/postes', (req, res) => {
  const { name, cid, arduinoPin } = req.body;
  const info = db.prepare("INSERT INTO postes (name, cid, arduinoPin) VALUES (?, ?, ?)").run(name, cid, arduinoPin || null);
  res.json({ id: info.lastInsertRowid, name, cid, status: 'ready', timeLeft: 0 });
});
app.delete('/api/postes/:id', (req, res) => {
  db.prepare("DELETE FROM postes WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});
app.post('/api/postes/:id/start', (req, res) => {
  const { id } = req.params;
  const { duration, cid } = req.body; 
  db.prepare("UPDATE postes SET status = 'active', timeLeft = ?, cid = ? WHERE id = ?").run(duration * 60, cid, id);
  const poste = db.prepare("SELECT * FROM postes WHERE id = ?").get(id);
  if (poste.arduinoPin) sendHardwareCmd(poste.arduinoPin, true);
  res.json({ success: true });
});
app.post('/api/postes/:id/stop', (req, res) => {
  const { id } = req.params;
  const poste = db.prepare("SELECT * FROM postes WHERE id = ?").get(id);
  db.prepare("UPDATE postes SET status = 'ready', timeLeft = 0 WHERE id = ?").run(id);
  if (poste.arduinoPin) sendHardwareCmd(poste.arduinoPin, false);
  res.json({ success: true });
});

// Sales
app.get('/api/sales', (req, res) => res.json(db.prepare("SELECT * FROM sales").all()));
app.post('/api/sales', (req, res) => {
  const { pid, cname, dur, price, op } = req.body;
  const id = crypto.randomUUID();
  const date = new Date().toISOString();
  db.prepare("INSERT INTO sales (id, pid, cname, dur, price, op, date) VALUES (?, ?, ?, ?, ?, ?, ?)").run(id, pid, cname, dur, price, op, date);
  res.json({ id, pid, cname, dur, price, op, date });
});

// Users
app.get('/api/users', (req, res) => res.json(db.prepare("SELECT * FROM users").all()));
app.post('/api/users', (req, res) => {
  const { name, username, password, role } = req.body;
  const info = db.prepare("INSERT INTO users (name, username, password, role) VALUES (?, ?, ?, ?)").run(name, username, password, role);
  res.json({ id: info.lastInsertRowid, name, username, role });
});
app.delete('/api/users/:id', (req, res) => {
  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Consoles
app.get('/api/consoles', (req, res) => res.json(db.prepare("SELECT * FROM consoles").all()));
app.post('/api/consoles', (req, res) => {
  const { name } = req.body;
  const info = db.prepare("INSERT INTO consoles (name) VALUES (?)").run(name);
  res.json({ id: info.lastInsertRowid, name });
});
app.delete('/api/consoles/:id', (req, res) => {
  db.prepare("DELETE FROM consoles WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Tariffs
app.get('/api/tariffs', (req, res) => res.json(db.prepare("SELECT * FROM tariffs").all()));
app.post('/api/tariffs', (req, res) => {
  const { cid, dur, price } = req.body;
  const info = db.prepare("INSERT INTO tariffs (cid, dur, price) VALUES (?, ?, ?)").run(cid, dur, price);
  res.json({ id: info.lastInsertRowid, cid, dur, price });
});
app.delete('/api/tariffs/:id', (req, res) => {
  db.prepare("DELETE FROM tariffs WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.listen(PORT, () => console.log(`🚀 Serveur GCM démarré sur http://localhost:${PORT}`));
