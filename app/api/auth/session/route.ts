import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth/session";
import { getUserBySessionToken } from "@/lib/auth/service";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value ?? "";
  if (!token) {
    return NextResponse.json({ user: null });
  }

  const user = await getUserBySessionToken(token);
  return NextResponse.json({ user });
}
