import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    service: "namastebharat-api",
    version: "1.0.0",
    endpoints: {
      health: "/api/health",
      home: "/api/home",
      businesses: "/api/businesses",
      businessById: "/api/businesses/:id",
      reels: "/api/reels",
      offers: "/api/offers",
      categories: "/api/categories",
      leads: "/api/leads",
      authRegister: "/api/auth/register",
      authLogin: "/api/auth/login",
      authLogout: "/api/auth/logout",
      authSession: "/api/auth/session",
      authGoogle: "/api/auth/google",
    },
    note: "Use BACKEND.md for request/response details.",
  });
}
