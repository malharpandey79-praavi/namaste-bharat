import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const redirect = request.nextUrl.searchParams.get("redirect") ?? "/profile";
  const destination = `https://accounts.google.com/signin/v2/identifier?continue=${encodeURIComponent(
    `https://www.google.com/accounts/ServiceLogin?service=mail&passive=true&redirect=${encodeURIComponent(
      redirect
    )}`
  )}&flowName=GlifWebSignIn&flowEntry=ServiceLogin`;

  return NextResponse.redirect(destination, { status: 302 });
}
