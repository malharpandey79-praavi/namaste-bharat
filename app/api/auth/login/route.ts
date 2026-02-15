import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/backend/http";
import { loginUser } from "@/lib/auth/service";
import { AUTH_COOKIE_NAME } from "@/lib/auth/session";

export const runtime = "nodejs";

type LoginPayload = {
  identifier?: string;
  password?: string;
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as LoginPayload;
    const identifier = (body.identifier ?? "").trim();
    const password = body.password ?? "";

    if (!identifier || !password) {
      return jsonError(400, "identifier and password are required.");
    }

    const result = await loginUser({
      identifier,
      password,
    });

    const response = NextResponse.json({
      ok: true,
      user: result.user,
    });

    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: result.sessionToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (error) {
    return jsonError(
      400,
      error instanceof Error ? error.message : "Could not login."
    );
  }
}
