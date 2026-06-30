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
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { createJobSchema, type CreateJobInput } from "@/lib/schemas";
import { useCreateJob } from "@/lib/hooks/use-jobs";
import { ProxyError } from "@/lib/client-api";

export function CreateJobDialog() {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const createJob = useCreateJob();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateJobInput>({
    resolver: zodResolver(createJobSchema),
    defaultValues: {
      title: "",
      description: "",
      location: "",
      employmentType: "FULL_TIME",
      department: "",
      status: "OPEN",
    },
  });

  function close() {
    setOpen(false);
    setServerError(null);
    reset();
  }

  async function onSubmit(values: CreateJobInput) {
    setServerError(null);
    try {
      await createJob.mutateAsync(values);
      close();
    } catch (err) {
      setServerError(
        err instanceof ProxyError ? err.message : "Could not create the job",
      );
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        New job
      </Button>

      <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : close())}>
        <DialogHeader
          title="Create a job"
          description="Post a new role and start collecting applicants."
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

            <Field>
              <FieldLabel htmlFor="title" required>
                Job title
              </FieldLabel>
              <Input
                id="title"
                placeholder="Senior Backend Engineer"
                {...register("title")}
              />
              <FieldError message={errors.title?.message} />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="department" required>
                  Department
                </FieldLabel>
                <Input
                  id="department"
                  placeholder="Engineering"
                  {...register("department")}
                />
                <FieldError message={errors.department?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="location" required>
                  Location
                </FieldLabel>
                <Input
                  id="location"
                  placeholder="Remote · EU"
                  {...register("location")}
                />
                <FieldError message={errors.location?.message} />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="employmentType" required>
                  Employment type
                </FieldLabel>
                <Select id="employmentType" {...register("employmentType")}>
                  <option value="FULL_TIME">Full-time</option>
                  <option value="PART_TIME">Part-time</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="INTERNSHIP">Internship</option>
                  <option value="TEMPORARY">Temporary</option>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="status" required>
                  Status
                </FieldLabel>
                <Select id="status" {...register("status")}>
                  <option value="OPEN">Open</option>
                  <option value="DRAFT">Draft</option>
                  <option value="CLOSED">Closed</option>
                </Select>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="description" required>
                Description
              </FieldLabel>
              <Textarea
                id="description"
                rows={5}
                placeholder="What the role involves, who you are looking for, and what makes it compelling."
                {...register("description")}
              />
              <FieldError message={errors.description?.message} />
            </Field>
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" loading={createJob.isPending}>
              Create job
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </>
  );
}
