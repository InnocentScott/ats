"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Plus } from "lucide-react";
import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  createCandidateSchema,
  type CreateCandidateInput,
} from "@/lib/schemas";
import { useCreateCandidate } from "@/lib/hooks/use-candidates";
import { ProxyError } from "@/lib/client-api";

function parseSkills(input?: string): string[] {
  if (!input) return [];
  return input
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function CreateCandidateDialog() {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const createCandidate = useCreateCandidate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateCandidateInput>({
    resolver: zodResolver(createCandidateSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      headline: "",
      skills: "",
    },
  });

  function close() {
    setOpen(false);
    setServerError(null);
    reset();
  }

  async function onSubmit(values: CreateCandidateInput) {
    setServerError(null);
    try {
      await createCandidate.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: values.phone || undefined,
        headline: values.headline || undefined,
        skills: parseSkills(values.skills),
      });
      close();
    } catch (err) {
      setServerError(
        err instanceof ProxyError ? err.message : "Could not add the candidate",
      );
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        Add candidate
      </Button>

      <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : close())}>
        <DialogHeader
          title="Add a candidate"
          description="Create a candidate profile in your talent pool."
          onClose={close}
        />
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <DialogBody className="space-y-4">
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
                <Input
                  id="firstName"
                  placeholder="Mara"
                  {...register("firstName")}
                />
                <FieldError message={errors.firstName?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="lastName" required>
                  Last name
                </FieldLabel>
                <Input
                  id="lastName"
                  placeholder="Okonkwo"
                  {...register("lastName")}
                />
                <FieldError message={errors.lastName?.message} />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="email" required>
                Email
              </FieldLabel>
              <Input
                id="email"
                type="email"
                placeholder="mara@example.com"
                {...register("email")}
              />
              <FieldError message={errors.email?.message} />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="phone">Phone</FieldLabel>
                <Input
                  id="phone"
                  placeholder="+1 (312) 847-1928"
                  {...register("phone")}
                />
                <FieldError message={errors.phone?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="headline">Headline</FieldLabel>
                <Input
                  id="headline"
                  placeholder="Staff Frontend Engineer"
                  {...register("headline")}
                />
                <FieldError message={errors.headline?.message} />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="skills">Skills</FieldLabel>
              <Input
                id="skills"
                placeholder="React, TypeScript, GraphQL"
                {...register("skills")}
              />
              <p className="text-xs text-ink-400">Separate skills with commas.</p>
              <FieldError message={errors.skills?.message} />
            </Field>
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" loading={createCandidate.isPending}>
              Add candidate
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </>
  );
}
