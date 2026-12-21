import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, "data.json");
const SITE_DIR = path.join(__dirname, "../site");
const SECRET = process.env.JWT_SECRET || "orel-dev-secret-change-me";
const PORT = process.env.PORT || 4000;

const PRODUCTS = [
  { id: 1, name: "Bois Impérial", notes: "Woody extrait · Sandalwood, smoke", size: "100 ml", price: 185 },
  { id: 2, name: "Ambre Nuit", notes: "Amber & vanilla · Benzoin, tonka", size: "100 ml", price: 165 },
  { id: 3, name: "Cuir Doré", notes: "Leather & oud · Saffron, labdanum", size: "50 ml", price: 120 },
  { id: 4, name: "Oud Royal", notes: "Oud & rose · Damascena, incense", size: "100 ml", price: 210 },
  { id: 5, name: "Vetiver Rosé", notes: "Vetiver & pink pepper · Grapefruit, cedar", size: "75 ml", price: 150 },
  { id: 6, name: "Musc Violette", notes: "Violet & musk · Iris, amber dust", size: "50 ml", price: 135 },
];

const loadDb = () =>
  fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, "utf8")) : { users: [], carts: {}, nextId: 1 };
const saveDb = (db) => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));

const app = express();
app.use(cors());
app.use(express.json());

const wrap = (fn) => (req, res) =>
  Promise.resolve(fn(req, res)).catch((e) => res.status(500).json({ error: e.message || "Server error" }));

const auth = (req, res, next) => {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Please sign in first" });
  }
};

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });
const signToken = (u) => jwt.sign({ id: u.id, name: u.name, email: u.email }, SECRET, { expiresIn: "7d" });

app.post("/api/auth/register", wrap(async (req, res) => {
  const { name = "", email = "", password = "" } = req.body;
  if (!name.trim() || !email.includes("@") || password.length < 6)
    return res.status(400).json({ error: "Name, valid email and a password of 6+ characters are required" });
  const db = loadDb();
  const mail = email.trim().toLowerCase();
  if (db.users.some((u) => u.email === mail))
    return res.status(409).json({ error: "This email is already registered" });
  const user = {
    id: db.nextId++,
    name: name.trim(),
    email: mail,
    passwordHash: await bcrypt.hash(password, 10),
  };
  db.users.push(user);
  saveDb(db);
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}));

app.post("/api/auth/login", wrap(async (req, res) => {
  const { email = "", password = "" } = req.body;
  const db = loadDb();
  const user = db.users.find((u) => u.email === email.trim().toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    return res.status(401).json({ error: "Wrong email or password" });
  res.json({ token: signToken(user), user: publicUser(user) });
}));

app.get("/api/auth/me", auth, wrap(async (req, res) => {
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ user: publicUser(user) });
}));

app.get("/api/products", (_req, res) => res.json({ products: PRODUCTS }));

app.get("/api/cart", auth, wrap(async (req, res) => {
  const db = loadDb();
  const cart = db.carts[req.user.id] || {};
  const items = Object.entries(cart).map(([pid, qty]) => {
    const product = PRODUCTS.find((p) => p.id === Number(pid));
    return { ...product, qty };
  });
  res.json({ items });
}));

app.post("/api/cart", auth, wrap(async (req, res) => {
  const productId = Number(req.body.productId);
  if (!PRODUCTS.some((p) => p.id === productId)) return res.status(400).json({ error: "Unknown product" });
  const db = loadDb();
  const cart = (db.carts[req.user.id] ||= {});
  cart[productId] = (cart[productId] || 0) + 1;
  saveDb(db);
  res.json({ ok: true });
}));

app.delete("/api/cart/:productId", auth, wrap(async (req, res) => {
  const db = loadDb();
  if (db.carts[req.user.id]) delete db.carts[req.user.id][req.params.productId];
  saveDb(db);
  res.json({ ok: true });
}));

app.use(express.static(SITE_DIR));

app.listen(PORT, () => console.log(`Orél server running on http://localhost:${PORT}`));
