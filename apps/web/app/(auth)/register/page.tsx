import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Create your workspace" };

export default function RegisterPage() {
  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-semibold tracking-tight text-ink-900">
          Create your workspace
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          Set up your company and start hiring in minutes.
        </p>
      </div>
      <RegisterForm />
      <p className="mt-6 text-sm text-ink-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-brand-700 hover:text-brand-800"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
