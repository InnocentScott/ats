"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { applySchema, type ApplyInput } from "@/lib/schemas";

export function ApplyForm({
  slug,
  jobId,
  jobTitle,
}: {
  slug: string;
  jobId: string;
  jobTitle: string;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ApplyInput>({
    resolver: zodResolver(applySchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      resumeText: "",
    },
  });

  async function onSubmit(values: ApplyInput) {
    setServerError(null);
    const res = await fetch(
      `/api/careers/${encodeURIComponent(slug)}/jobs/${encodeURIComponent(
        jobId,
      )}/apply`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      },
    );
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setServerError(data?.error ?? "We could not submit your application.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-brand-200 bg-brand-50/60 px-6 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-600 shadow-card">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <div className="space-y-1">
          <p className="text-lg font-semibold text-ink-900">
            Application received
          </p>
          <p className="mx-auto max-w-sm text-sm text-ink-600">
            Thanks for applying to {jobTitle}. The hiring team will review your
            application and reach out if there is a fit.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-2xl border border-ink-200 bg-white p-6 shadow-card"
      noValidate
    >
      {serverError && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="firstName" required>
            First name
          </FieldLabel>
          <Input id="firstName" autoComplete="given-name" {...register("firstName")} />
          <FieldError message={errors.firstName?.message} />
        </Field>
        <Field>
          <FieldLabel htmlFor="lastName" required>
            Last name
          </FieldLabel>
          <Input id="lastName" autoComplete="family-name" {...register("lastName")} />
          <FieldError message={errors.lastName?.message} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="email" required>
            Email
          </FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            {...register("email")}
          />
          <FieldError message={errors.email?.message} />
        </Field>
        <Field>
          <FieldLabel htmlFor="phone">Phone</FieldLabel>
          <Input id="phone" type="tel" autoComplete="tel" {...register("phone")} />
          <FieldError message={errors.phone?.message} />
        </Field>
      </div>

      <Field>
        <FieldLabel htmlFor="resumeText" required>
          Resume / experience
        </FieldLabel>
        <Textarea
          id="resumeText"
          rows={8}
          placeholder="Paste your resume or summarize your experience, key skills, and why this role interests you."
          {...register("resumeText")}
        />
        <FieldError message={errors.resumeText?.message} />
      </Field>

      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        Submit application
      </Button>
    </form>
  );
}
