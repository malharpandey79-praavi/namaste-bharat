import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const SCRYPT_COST = 64;
const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, KEY_LENGTH, {
    N: 2 ** 14,
    r: 8,
    p: 1,
    maxmem: 32 * 1024 * 1024,
  }).toString("hex");

  return `scrypt$${SCRYPT_COST}$${salt}$${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [algorithm, , salt, digest] = storedHash.split("$");
  if (algorithm !== "scrypt" || !salt || !digest) {
    return false;
  }

  const expected = Buffer.from(digest, "hex");
  const candidate = scryptSync(password, salt, expected.length, {
    N: 2 ** 14,
    r: 8,
    p: 1,
    maxmem: 32 * 1024 * 1024,
  });

  return timingSafeEqual(expected, candidate);
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}
