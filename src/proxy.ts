import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth-paths";

// Sends signed-out visitors to the sign-in page and remembers where they were going.
// This only looks for the cookie. The pages check that it is valid with requireUser.
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  const url = request.nextUrl.clone();
  const next = url.pathname + url.search;
  url.pathname = "/sign-in";
  url.search = next === "/dashboard" ? "" : `?${new URLSearchParams({ next })}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: "/dashboard/:path*" };
