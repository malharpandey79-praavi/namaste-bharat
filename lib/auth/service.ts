import { randomUUID } from "node:crypto";
import { generateSessionToken, hashPassword, verifyPassword } from "./security";
import { mutateAuthDatabase, readAuthDatabase } from "./store";
import type {
  AuthSession,
  AuthUser,
  LoginInput,
  PublicAuthUser,
  RegisterInput,
} from "./types";

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30;

function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  const sliced = digits.length > 10 ? digits.slice(-10) : digits;
  return `+91${sliced}`;
}

function normalizeEmail(input: string | null | undefined): string | null {
  if (!input) {
    return null;
  }
  const trimmed = input.trim().toLowerCase();
  return trimmed.length > 0 ? trimmed : null;
}

function sanitizePublicUser(user: AuthUser): PublicAuthUser {
  const { passwordHash: _ignored, ...publicUser } = user;
  return publicUser;
}

function removeExpiredSessions(sessions: AuthSession[]): AuthSession[] {
  const now = Date.now();
  return sessions.filter((session) => new Date(session.expiresAt).getTime() > now);
}

export async function registerUser(
  input: RegisterInput
): Promise<{ user: PublicAuthUser; sessionToken: string }> {
  const fullName = input.fullName.trim();
  const phone = normalizePhone(input.phone);
  const email = normalizeEmail(input.email);
  const password = input.password;

  if (fullName.length < 2) {
    throw new Error("Full name must be at least 2 characters.");
  }
  if (phone.replace(/\D/g, "").length !== 12) {
    throw new Error("Please enter a valid mobile number.");
  }
  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please enter a valid email address.");
  }

  const now = new Date().toISOString();
  const token = generateSessionToken();
  const userId = randomUUID();
  const passwordHash = hashPassword(password);

  let createdUser: AuthUser | null = null;

  await mutateAuthDatabase((draft) => {
    draft.sessions = removeExpiredSessions(draft.sessions);

    const existingByPhone = draft.users.find((entry) => entry.phone === phone);
    if (existingByPhone) {
      throw new Error("An account with this phone already exists.");
    }

    if (email) {
      const existingByEmail = draft.users.find((entry) => entry.email === email);
      if (existingByEmail) {
        throw new Error("An account with this email already exists.");
      }
    }

    const nextUser: AuthUser = {
      id: userId,
      fullName,
      phone,
      email,
      passwordHash,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };

    const nextSession: AuthSession = {
      token,
      userId,
      createdAt: now,
      expiresAt: new Date(Date.now() + SESSION_DURATION_MS).toISOString(),
    };

    draft.users.push(nextUser);
    draft.sessions.push(nextSession);
    createdUser = nextUser;
  });

  if (!createdUser) {
    throw new Error("Failed to create account.");
  }

  return {
    user: sanitizePublicUser(createdUser),
    sessionToken: token,
  };
}

export async function loginUser(
  input: LoginInput
): Promise<{ user: PublicAuthUser; sessionToken: string }> {
  const identifier = input.identifier.trim().toLowerCase();
  const password = input.password;

  if (identifier.length < 3 || password.length < 6) {
    throw new Error("Invalid login credentials.");
  }

  const token = generateSessionToken();
  const now = new Date().toISOString();

  let foundUser: AuthUser | null = null;

  await mutateAuthDatabase((draft) => {
    draft.sessions = removeExpiredSessions(draft.sessions);

    const normalizedPhone = normalizePhone(identifier);
    const byEmail = draft.users.find(
      (entry) => entry.email?.toLowerCase() === identifier
    );
    const byPhone = draft.users.find((entry) => entry.phone === normalizedPhone);
    const user = byEmail ?? byPhone ?? null;

    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new Error("Invalid login credentials.");
    }

    user.lastLoginAt = now;
    user.updatedAt = now;

    const nextSession: AuthSession = {
      token,
      userId: user.id,
      createdAt: now,
      expiresAt: new Date(Date.now() + SESSION_DURATION_MS).toISOString(),
    };

    draft.sessions.push(nextSession);
    foundUser = user;
  });

  if (!foundUser) {
    throw new Error("Invalid login credentials.");
  }

  return {
    user: sanitizePublicUser(foundUser),
    sessionToken: token,
  };
}

export async function getUserBySessionToken(
  token: string
): Promise<PublicAuthUser | null> {
  if (!token) {
    return null;
  }

  const db = await readAuthDatabase();
  const sessions = removeExpiredSessions(db.sessions);
  const session = sessions.find((entry) => entry.token === token);
  if (!session) {
    return null;
  }

  const user = db.users.find((entry) => entry.id === session.userId);
  if (!user) {
    return null;
  }

  return sanitizePublicUser(user);
}

export async function logoutSession(token: string): Promise<void> {
  if (!token) {
    return;
  }

  await mutateAuthDatabase((draft) => {
    draft.sessions = draft.sessions.filter((entry) => entry.token !== token);
  });
}

export async function getAuthStats() {
  const db = await readAuthDatabase();
  return {
    users: db.users.length,
    activeSessions: removeExpiredSessions(db.sessions).length,
  };
}
