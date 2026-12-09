//Not: Bu middleware yalnızca sayfa erişimini kolaylaştıran ek bir kontroldür. API route'larımızdaki session ve userId kontrolleri aynen kalacak.

import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function middleware(request: NextRequest) {
    //Better Auth'un cookie yardımcı fonksiyonu, istekte session cookie'si olup olmadığını kontrol eder.
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    return NextResponse.redirect(
      new URL("/login", request.url)
    );
  }

  return NextResponse.next();
}
//Middleware yalnızca /dashboard ve altındaki adreslerde çalışır.
export const config = {
  matcher: ["/dashboard/:path*"],
};