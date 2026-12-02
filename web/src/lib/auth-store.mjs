import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { careerOpsRoot } from "@/lib/career-ops";

const FILE = ".devzard/auth.json";

function filePath() { return path.join(careerOpsRoot(), FILE); }

function load() {
  try { return JSON.parse(fs.readFileSync(filePath(), "utf8")); } catch { return { users: [] }; }
}
function save(d) {
  const p = filePath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(d, null, 2) + "\n", "utf8");
}

function hash(pw) { return crypto.createHash("sha256").update(pw).digest("hex"); }

// ensure admin exists
export function ensureAdmin() {
  const db = load();
  let admin = db.users.find(u => u.email.toLowerCase() === "evilcurious6@gmail.com");
  if (!admin) {
    admin = {
      id: "admin-1",
      email: "evilcurious6@gmail.com",
      passwordHash: hash("admin123"),
      role: "admin",
      createdAt: new Date().toISOString(),
      lastIp: null,
      provider: "local",
    };
    db.users.push(admin);
    save(db);
  } else if (admin.passwordHash !== hash("admin123")) {
    admin.passwordHash = hash("admin123");
    admin.role = "admin";
    save(db);
  }
  return admin;
}

export function getUserByEmail(email) {
  ensureAdmin();
  const db = load();
  return db.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}
export function getUserById(id) {
  ensureAdmin();
  const db = load();
  return db.users.find(u => u.id === id) || null;
}
export function listUsers() {
  ensureAdmin();
  const db = load();
  return db.users;
}
export function createUser({ email, password, ip, provider = "local" }) {
  ensureAdmin();
  const db = load();
  if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) return { ok: false, error: "Email already registered" };
  if (!email || !password) return { ok: false, error: "Email and password required" };
  const user = {
    id: crypto.randomUUID(),
    email: email.toLowerCase(),
    passwordHash: hash(password),
    role: "user",
    createdAt: new Date().toISOString(),
    lastIp: ip || null,
    provider,
    apiKeys: {}, // per-user ai provider keys
  };
  db.users.push(user);
  save(db);
  return { ok: true, user };
}
export function verifyUser(email, password) {
  ensureAdmin();
  const u = getUserByEmail(email);
  if (!u) return null;
  if (u.passwordHash !== hash(password)) return null;
  return u;
}
export function updateUser(id, patch, ip) {
  const db = load();
  const u = db.users.find(x => x.id === id);
  if (!u) return null;
  if (patch.email) u.email = patch.email.toLowerCase();
  if (patch.password) u.passwordHash = hash(patch.password);
  if (patch.apiKeys) u.apiKeys = patch.apiKeys;
  if (ip) u.lastIp = ip;
  u.updatedAt = new Date().toISOString();
  save(db);
  return u;
}
export function setUserApiKey(userId, provider, key) {
  const db = load();
  const u = db.users.find(x => x.id === userId);
  if (!u) return null;
  u.apiKeys = u.apiKeys || {};
  if (!key) delete u.apiKeys[provider]; else u.apiKeys[provider] = key;
  save(db);
  return u;
}

// session token (simple JWT-like, HMAC)
const SECRET = process.env.AUTH_SECRET || "devzard-local-secret-v1";
export function signToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(`${header}.${body}`).digest("base64url");
  return `${header}.${body}.${sig}`;
}
export function verifyToken(token) {
  try {
    const [h, b, s] = token.split(".");
    const expSig = crypto.createHmac("sha256", SECRET).update(`${h}.${b}`).digest("base64url");
    if (s !== expSig) return null;
    const payload = JSON.parse(Buffer.from(b, "base64url").toString("utf8"));
    // no expiry for demo, but could add
    return payload;
  } catch { return null; }
}
export function hashPassword(pw) { return hash(pw); }
