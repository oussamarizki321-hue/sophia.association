import { NextResponse } from "next/server";

export function handleAdminError(error: unknown) {
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }
  }
  console.error("Admin API error:", error);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
