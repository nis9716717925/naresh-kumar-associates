import { randomBytes, scryptSync, timingSafeEqual, createHmac } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { connection } from "next/server";

const dataDir = path.join(process.cwd(), "data");
const adminPath = path.join(dataDir, "admin.json");
const secretPath = path.join(dataDir, "session-secret");
const lockPath = path.join(dataDir, "lockouts.json");
const cookieName = "nka_session";
const sessionMs = 8 * 60 * 60 * 1000;
const lockMs = 15 * 60 * 1000;
const maxFailures = 5;

export type Role = "principal" | "clerk";

type Account = {
  email: string;
  passwordHash: string;
  role: Role;
  sessionVersion: number;
  disabled?: boolean;
  failedAttempts?: number;
  lockedUntil?: number;
};

type Registry = { users: Account[] };

export type SessionPayload = {
  email: string;
  role: Role;
  sv: number;
  csrf: string;
  exp: number;
};

export type DirectoryEntry = {
  email: string;
  role: Role;
  disabled: boolean;
};

const dummyHash = (() => {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync("not-a-real-password", salt, 64).toString("hex")}`;
})();

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const actual = Buffer.from(hash, "hex");
  const expected = scryptSync(password, salt, 64);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

function same(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length || a.length === 0) return false;
  return timingSafeEqual(a, b);
}

function sign(body: string, secret: string) {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

async function sessionSecret() {
  if (process.env.ADMIN_SESSION_SECRET?.trim()) {
    return process.env.ADMIN_SESSION_SECRET.trim();
  }
  try {
    return (await readFile(secretPath, "utf8")).trim();
  } catch {
    const secret = randomBytes(32).toString("hex");
    await mkdir(dataDir, { recursive: true });
    await writeFile(secretPath, secret, { encoding: "utf8", mode: 0o600 });
    return secret;
  }
}

async function readRegistry(): Promise<Registry> {
  await connection();
  try {
    const parsed = JSON.parse(await readFile(adminPath, "utf8")) as Registry | Account;
    if (parsed && "users" in parsed && Array.isArray(parsed.users)) {
      return {
        users: parsed.users.map((user) => ({
          ...user,
          sessionVersion: user.sessionVersion || 1,
          failedAttempts: user.failedAttempts || 0,
        })),
      };
    }
    if (parsed && "email" in parsed && parsed.passwordHash) {
      return {
        users: [
          {
            email: parsed.email,
            passwordHash: parsed.passwordHash,
            role: "principal",
            sessionVersion: 1,
            failedAttempts: 0,
          },
        ],
      };
    }
  } catch {
    return { users: [] };
  }
  return { users: [] };
}

async function writeRegistry(registry: Registry) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(adminPath, JSON.stringify(registry, null, 2), {
    encoding: "utf8",
    mode: 0o600,
  });
}

export async function ensureAdmin() {
  const registry = await readRegistry();
  if (registry.users.some((user) => user.role === "principal")) return true;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email.includes("@") || password.length < 12) return false;
  registry.users.push({
    email,
    passwordHash: hashPassword(password),
    role: "principal",
    sessionVersion: 1,
    failedAttempts: 0,
  });
  await writeRegistry(registry);
  return true;
}

type LockFile = Record<string, { count: number; reset: number }>;

async function readLocks(): Promise<LockFile> {
  try {
    return JSON.parse(await readFile(lockPath, "utf8")) as LockFile;
  } catch {
    return {};
  }
}

async function writeLocks(locks: LockFile) {
  const entries = Object.entries(locks).slice(-200);
  await mkdir(dataDir, { recursive: true });
  await writeFile(lockPath, JSON.stringify(Object.fromEntries(entries)), {
    encoding: "utf8",
    mode: 0o600,
  });
}

export async function ipBlocked(ip: string) {
  const locks = await readLocks();
  const current = locks[ip];
  return Boolean(current && current.reset > Date.now() && current.count >= 8);
}

async function noteIpFailure(ip: string) {
  const locks = await readLocks();
  const now = Date.now();
  const current = locks[ip];
  if (!current || current.reset < now) {
    locks[ip] = { count: 1, reset: now + lockMs };
  } else {
    current.count += 1;
  }
  await writeLocks(locks);
}

async function clearIp(ip: string) {
  const locks = await readLocks();
  delete locks[ip];
  await writeLocks(locks);
}

export async function authenticate(email: string, password: string, ip: string) {
  if (await ipBlocked(ip)) return { ok: false as const, reason: "rate" as const };
  const registry = await readRegistry();
  const account = registry.users.find((user) => user.email === email);
  const stored = account?.passwordHash ?? dummyHash;
  const passwordMatches = verifyPassword(password, stored);
  const usable = Boolean(account && !account.disabled && passwordMatches);
  if (account?.lockedUntil && account.lockedUntil > Date.now()) {
    return { ok: false as const, reason: "locked" as const };
  }
  if (!usable) {
    await noteIpFailure(ip);
    if (account && !account.disabled) {
      account.failedAttempts = (account.failedAttempts || 0) + 1;
      if (account.failedAttempts >= maxFailures) {
        account.lockedUntil = Date.now() + lockMs;
        account.failedAttempts = 0;
      }
      await writeRegistry(registry);
    }
    return {
      ok: false as const,
      reason: account?.lockedUntil && account.lockedUntil > Date.now() ? ("locked" as const) : ("invalid" as const),
    };
  }
  account!.failedAttempts = 0;
  account!.lockedUntil = 0;
  await writeRegistry(registry);
  await clearIp(ip);
  return { ok: true as const, account: account! };
}

export async function createSession(account: Account) {
  const payload: SessionPayload = {
    email: account.email,
    role: account.role,
    sv: account.sessionVersion,
    csrf: randomBytes(32).toString("base64url"),
    exp: Date.now() + sessionMs,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const token = `${body}.${sign(body, await sessionSecret())}`;
  const jar = await cookies();
  jar.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionMs / 1000,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(cookieName);
}

export async function readSession(): Promise<SessionPayload | null> {
  await connection();
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = sign(body, await sessionSecret());
  if (!same(signature, expected)) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as SessionPayload;
    if ((payload.role !== "principal" && payload.role !== "clerk") || payload.exp < Date.now()) {
      return null;
    }
    if (!payload.csrf || typeof payload.sv !== "number") return null;
    const registry = await readRegistry();
    const account = registry.users.find((user) => user.email === payload.email);
    if (!account || account.disabled || account.role !== payload.role) return null;
    if (account.sessionVersion !== payload.sv) return null;
    return payload;
  } catch {
    return null;
  }
}

export function csrfMatches(form: FormData, session: SessionPayload) {
  const sent = form.get("csrf");
  return typeof sent === "string" && same(sent, session.csrf);
}

export async function listDirectory(): Promise<DirectoryEntry[]> {
  const registry = await readRegistry();
  return registry.users.map((user) => ({
    email: user.email,
    role: user.role,
    disabled: Boolean(user.disabled),
  }));
}

async function findUser(email: string) {
  const registry = await readRegistry();
  const account = registry.users.find((user) => user.email === email);
  return { registry, account };
}

export async function changeOwnPassword(email: string, current: string, next: string) {
  if (next.length < 12 || next.length > 200) return false;
  const { registry, account } = await findUser(email);
  if (!account || !verifyPassword(current, account.passwordHash)) return false;
  account.passwordHash = hashPassword(next);
  account.sessionVersion += 1;
  account.failedAttempts = 0;
  account.lockedUntil = 0;
  await writeRegistry(registry);
  await createSession(account);
  return true;
}

export async function revokeSessions(email: string) {
  const { registry, account } = await findUser(email);
  if (!account) return;
  account.sessionVersion += 1;
  await writeRegistry(registry);
  await clearSession();
}

export async function saveClerk(email: string, password: string, disabled: boolean) {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes("@") || normalized.length > 160) return false;
  const registry = await readRegistry();
  if (registry.users.some((user) => user.role === "principal" && user.email === normalized)) {
    return false;
  }
  const existing = registry.users.find((user) => user.role === "clerk");
  if (existing && existing.email !== normalized && registry.users.some((user) => user.email === normalized)) {
    return false;
  }
  if (existing) {
    if (password && password.length < 12) return false;
    existing.email = normalized;
    existing.disabled = disabled;
    existing.sessionVersion += 1;
    if (password.length >= 12) existing.passwordHash = hashPassword(password);
  } else {
    if (password.length < 12) return false;
    registry.users.push({
      email: normalized,
      passwordHash: hashPassword(password),
      role: "clerk",
      sessionVersion: 1,
      disabled,
      failedAttempts: 0,
    });
  }
  await writeRegistry(registry);
  return true;
}
