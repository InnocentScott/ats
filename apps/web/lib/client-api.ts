"use client";

// Browser-side fetch helper. Calls go to Next route handlers under /api/proxy,
// which inject the bearer token from the httpOnly cookie. The backend base URL
// and token are NEVER present in the client bundle.

export class ProxyError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ProxyError";
    this.status = status;
  }
}

async function parse<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }
  if (!res.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? String((data as { error: unknown }).error)
        : `Request failed (${res.status})`;
    throw new ProxyError(message, res.status);
  }
  return data as T;
}

export function proxyGet<T>(path: string): Promise<T> {
  return fetch(`/api/proxy${path}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  }).then((r) => parse<T>(r));
}

export function proxyMutate<T>(
  method: "POST" | "PATCH" | "DELETE" | "PUT",
  path: string,
  body?: unknown,
): Promise<T> {
  return fetch(`/api/proxy${path}`, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }).then((r) => parse<T>(r));
}
