import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/src/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
    
  // Protect admin API routes
  if (pathname.startsWith("/api/admin/")) {
    try {
      const session = await auth.api.getSession({
        headers: request.headers,
      });

      if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      // Check if user has admin permissions
      const { error, success } = await auth.api.userHasPermission({
        body: {
          userId: session.user.id,
          permissions: {
            user: ["create"],
          },
        },
        headers: request.headers,
      });

      if (error || !success) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } catch (err) {
      console.error("Middleware error:", err);
      return NextResponse.json(
        { error: "Internal Server Error" },
        { status: 500 }
      );
    }
  }

  // Protect teams API routes (require authentication)
  if (pathname.startsWith("/api/teams/")) {
    try {
      const session = await auth.api.getSession({
        headers: request.headers,
      });

      if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    } catch (err) {
      console.error("Middleware error:", err);
      return NextResponse.json(
        { error: "Internal Server Error" },
        { status: 500 }
      );
    }
  }

  // Continue to the next middleware or route
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/admin/:path*", "/api/teams/:path*"],
};
