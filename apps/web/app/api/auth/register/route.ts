import { NextRequest, NextResponse } from "next/server";
import { apiFetch, ApiClientError } from "@/lib/api";
import { ACCESS_COOKIE, REFRESH_COOKIE, COOKIE_OPTIONS } from "@/lib/env";
import { registerSchema } from "@/lib/schemas";
import type { AuthResult } from "@/lib/types";

export async function POST(req: NextRequest) {
  const parsed = registerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid registration payload" }, { status: 400 });
  }

  try {
    const result = await apiFetch<AuthResult>("/auth/register", {
      method: "POST",
      body: parsed.data,
    });

    const res = NextResponse.json({ user: result.user, tenant: result.tenant });
    res.cookies.set(ACCESS_COOKIE, result.accessToken, COOKIE_OPTIONS);
    res.cookies.set(REFRESH_COOKIE, result.refreshToken, COOKIE_OPTIONS);
    return res;
  } catch (err) {
    if (err instanceof ApiClientError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Unable to reach the authentication service" },
      { status: 502 },
    );
  }
}
