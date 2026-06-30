import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

// Reads search params (?next=) on the client; opt out of static prerender.
export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-semibold tracking-tight text-ink-900">
          Welcome back
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          Sign in to your Hirelot workspace.
        </p>
      </div>
      <Suspense fallback={<div className="h-64" />}>
        <LoginForm />
      </Suspense>
      <p className="mt-6 text-sm text-ink-500">
        New to Hirelot?{" "}
        <Link
          href="/register"
          className="font-medium text-brand-700 hover:text-brand-800"
        >
          Create a workspace
        </Link>
      </p>
    </div>
  );
}
