import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "~/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  const { supabase, supabaseResponse } = createClient(request);

  // Refresh session if expired
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Define protected routes
  const isProtectedRoute =
    request.nextUrl.pathname.startsWith("/dashboard") ||
    request.nextUrl.pathname.startsWith("/profile") ||
    request.nextUrl.pathname.startsWith("/settings");

  // Define auth routes (sign in, sign up, etc.)
  const isAuthRoute = request.nextUrl.pathname.startsWith("/auth");

  // If accessing protected route without auth, redirect to sign in
  if (isProtectedRoute && !user) {
    const redirectUrl = new URL("/auth/signin", request.url);
    redirectUrl.searchParams.set(
      "redirect",
      request.nextUrl.pathname + request.nextUrl.search
    );
    return NextResponse.redirect(redirectUrl);
  }

  // If accessing auth routes while authenticated, redirect to home
  if (isAuthRoute && user && !request.nextUrl.pathname.includes("/callback")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Return response with updated cookies
  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
