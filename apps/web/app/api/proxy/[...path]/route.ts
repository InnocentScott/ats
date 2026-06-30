import { NextRequest, NextResponse } from "next/server";
import { API_BASE_URL, ACCESS_COOKIE, REFRESH_COOKIE, COOKIE_OPTIONS } from "@/lib/env";

// Allow-list of backend path prefixes the browser may proxy to. Prevents the
// proxy from being used to reach arbitrary backend routes (e.g. /auth/*).
const ALLOWED = [
  /^jobs(\/|\?|$)/,
  /^candidates(\/|\?|$)/,
  /^applications(\/|\?|$)/,
];

function isAllowed(path: string): boolean {
  return ALLOWED.some((re) => re.test(path));
}

async function refreshAccessToken(
  refreshToken: string,
): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { accessToken?: string };
    return data.accessToken ?? null;
  } catch {
    return null;
  }
}

async function handle(req: NextRequest, params: { path: string[] }) {
  const subPath = params.path.join("/");
  const search = req.nextUrl.search;
  const targetPath = `${subPath}${search}`;

  if (!isAllowed(targetPath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let accessToken = req.cookies.get(ACCESS_COOKIE)?.value ?? null;
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value ?? null;
  if (!accessToken) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const bodyText =
    req.method === "GET" || req.method === "HEAD" ? undefined : await req.text();

  const doFetch = (token: string) =>
    fetch(`${API_BASE_URL}/${targetPath}`, {
      method: req.method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(bodyText ? { "Content-Type": "application/json" } : {}),
      },
      body: bodyText || undefined,
      cache: "no-store",
    });

  let upstream = await doFetch(accessToken);

  // Transparent refresh on expiry.
  let refreshedToken: string | null = null;
  if (upstream.status === 401 && refreshToken) {
    refreshedToken = await refreshAccessToken(refreshToken);
    if (refreshedToken) {
      accessToken = refreshedToken;
      upstream = await doFetch(refreshedToken);
    }
  }

  const text = await upstream.text();
  const res = new NextResponse(text || null, {
    status: upstream.status,
    headers: {
      "Content-Type":
        upstream.headers.get("Content-Type") ?? "application/json",
    },
  });

  if (refreshedToken) {
    res.cookies.set(ACCESS_COOKIE, refreshedToken, COOKIE_OPTIONS);
  }
  return res;
}

type Ctx = { params: { path: string[] } };

export function GET(req: NextRequest, { params }: Ctx) {
  return handle(req, params);
}
export function POST(req: NextRequest, { params }: Ctx) {
  return handle(req, params);
}
export function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(req, params);
}
export function PUT(req: NextRequest, { params }: Ctx) {
  return handle(req, params);
}
export function DELETE(req: NextRequest, { params }: Ctx) {
  return handle(req, params);
}
