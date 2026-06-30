"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { registerSchema, type RegisterInput } from "@/lib/schemas";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      tenantName: "",
      tenantSlug: "",
      name: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: RegisterInput) {
    setServerError(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setServerError(data?.error ?? "Unable to create your workspace.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <Field>
        <FieldLabel htmlFor="tenantName" required>
          Company name
        </FieldLabel>
        <Input
          id="tenantName"
          placeholder="Northwind Robotics"
          aria-invalid={!!errors.tenantName}
          {...register("tenantName", {
            onChange: (e) => setValue("tenantSlug", slugify(e.target.value)),
          })}
        />
        <FieldError message={errors.tenantName?.message} />
      </Field>

      <Field>
        <FieldLabel htmlFor="tenantSlug" required>
          Workspace URL
        </FieldLabel>
        <div className="flex items-center rounded-lg border border-ink-200 bg-white shadow-sm focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-brand-500">
          <span className="select-none pl-3 text-sm text-ink-400">
            hirelot.com/careers/
          </span>
          <input
            id="tenantSlug"
            className="h-10 w-full rounded-r-lg bg-transparent pr-3 text-sm text-ink-900 outline-none placeholder:text-ink-400"
            placeholder="northwind"
            aria-invalid={!!errors.tenantSlug}
            {...register("tenantSlug")}
          />
        </div>
        <FieldError message={errors.tenantSlug?.message} />
      </Field>

      <Field>
        <FieldLabel htmlFor="name" required>
          Your name
        </FieldLabel>
        <Input
          id="name"
          autoComplete="name"
          placeholder="Priya Anand"
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        <FieldError message={errors.name?.message} />
      </Field>

      <Field>
        <FieldLabel htmlFor="email" required>
          Work email
        </FieldLabel>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        <FieldError message={errors.email?.message} />
      </Field>

      <Field>
        <FieldLabel htmlFor="password" required>
          Password
        </FieldLabel>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          aria-invalid={!!errors.password}
          {...register("password")}
        />
        <FieldError message={errors.password?.message} />
      </Field>

      <Button type="submit" className="w-full" loading={isSubmitting}>
        Create workspace
      </Button>
    </form>
  );
}
