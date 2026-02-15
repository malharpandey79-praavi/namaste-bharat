import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/backend/http";
import { registerUser } from "@/lib/auth/service";
import { AUTH_COOKIE_NAME } from "@/lib/auth/session";

export const runtime = "nodejs";

type RegisterPayload = {
  fullName?: string;
  phone?: string;
  email?: string | null;
  password?: string;
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RegisterPayload;
    const fullName = (body.fullName ?? "").trim();
    const phone = (body.phone ?? "").trim();
    const email = body.email ?? null;
    const password = body.password ?? "";

    if (!fullName || !phone || !password) {
      return jsonError(400, "fullName, phone and password are required.");
    }

    const result = await registerUser({
      fullName,
      phone,
      email,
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
      error instanceof Error ? error.message : "Could not register user."
    );
  }
}
