import { cookies } from "next/headers";
import { getUserBySessionToken } from "./service";
import type { PublicAuthUser } from "./types";

export const AUTH_COOKIE_NAME = "nb_session";

export async function getCurrentUser(): Promise<PublicAuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value ?? "";
  if (!token) {
    return null;
  }
  return getUserBySessionToken(token);
}
