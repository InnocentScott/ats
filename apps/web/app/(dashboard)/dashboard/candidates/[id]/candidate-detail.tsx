"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, FileText, Sparkles } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field";
import { EmptyState } from "@/components/empty-state";
import { resumeSchema, type ResumeInput } from "@/lib/schemas";
import {
  candidateKeys,
  useSubmitResume,
} from "@/lib/hooks/use-candidates";
import { proxyGet } from "@/lib/client-api";
import { ProxyError } from "@/lib/client-api";
import { formatDate } from "@/lib/utils";
import type { Candidate } from "@/lib/types";

export function CandidateDetail({ initial }: { initial: Candidate }) {
  // Keep the candidate live so resume parsing results show after mutation.
  const { data } = useQuery({
    queryKey: candidateKeys.detail(initial.id),
    queryFn: () => proxyGet<Candidate>(`/candidates/${initial.id}`),
    initialData: initial,
  });
  const candidate = data ?? initial;

  const [serverError, setServerError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const submitResume = useSubmitResume(candidate.id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ResumeInput>({
    resolver: zodResolver(resumeSchema),
    defaultValues: { resumeText: candidate.resumeText ?? "" },
  });

  async function onSubmit(values: ResumeInput) {
    setServerError(null);
    setJustSaved(false);
    try {
      await submitResume.mutateAsync(values.resumeText);
      setJustSaved(true);
      reset({ resumeText: values.resumeText });
    } catch (err) {
      setServerError(
        err instanceof ProxyError ? err.message : "Could not save the resume",
      );
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
      {/* Profile column */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Skills</CardTitle>
          </CardHeader>
          <CardContent>
            {candidate.skills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {candidate.skills.map((skill) => (
                  <Badge key={skill} variant="brand">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-400">
                No skills yet. They are extracted automatically when a resume is
                parsed.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-ink-500">Added</span>
              <span className="font-medium text-ink-800">
                {formatDate(candidate.createdAt)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-500">Resume parsed</span>
              {candidate.parsedAt ? (
                <span className="inline-flex items-center gap-1 font-medium text-brand-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  {formatDate(candidate.parsedAt)}
                </span>
              ) : (
                <span className="font-medium text-ink-400">Pending</span>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Resume column */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Resume</CardTitle>
            <CardDescription>
              {candidate.parsedAt
                ? "On file and parsed for semantic matching."
                : "Stored text used for parsing and matching."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {candidate.resumeText ? (
              <div className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg border border-ink-100 bg-ink-50/50 p-4 text-sm leading-relaxed text-ink-700 scrollbar-thin">
                {candidate.resumeText}
              </div>
            ) : (
              <EmptyState
                icon={FileText}
                title="No resume on file"
                description="Paste resume text below to enable parsing and matching."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {candidate.resumeText ? "Update resume" : "Add a resume"}
            </CardTitle>
            <CardDescription>
              Paste the candidate&apos;s resume text. We parse and embed it in
              the background for semantic search.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
              {serverError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}
              {justSaved && (
                <div className="flex items-start gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2.5 text-sm text-brand-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Resume saved. Parsing and embedding run in the background.
                  </span>
                </div>
              )}
              <Textarea
                rows={8}
                placeholder="Paste the full resume text here..."
                {...register("resumeText")}
              />
              <FieldError message={errors.resumeText?.message} />
              <div className="flex justify-end">
                <Button type="submit" loading={submitResume.isPending}>
                  Save resume
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
