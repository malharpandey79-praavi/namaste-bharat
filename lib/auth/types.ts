export type AuthUser = {
  id: string;
  fullName: string;
  email: string | null;
  phone: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
};

export type AuthSession = {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
};

export type AuthDatabase = {
  users: AuthUser[];
  sessions: AuthSession[];
};

export type PublicAuthUser = Omit<AuthUser, "passwordHash">;

export type RegisterInput = {
  fullName: string;
  phone: string;
  password: string;
  email?: string | null;
};

export type LoginInput = {
  identifier: string;
  password: string;
};
