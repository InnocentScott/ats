"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { proxyMutate } from "@/lib/client-api";
import type { Application, JobPipeline } from "@/lib/types";
import { jobKeys } from "./use-jobs";

/**
 * Move an application to a new pipeline stage. Optimistically updates the
 * cached pipeline so the Kanban card moves instantly, then reconciles with the
 * server and rolls back on error.
 */
export function useMoveApplicationStage(jobId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ applicationId, stageId }: { applicationId: string; stageId: string }) =>
      proxyMutate<Application>("PATCH", `/applications/${applicationId}/stage`, {
        stageId,
      }),
    onMutate: async ({ applicationId, stageId }) => {
      await qc.cancelQueries({ queryKey: jobKeys.pipeline(jobId) });
      const previous = qc.getQueryData<JobPipeline>(jobKeys.pipeline(jobId));
      if (previous) {
        qc.setQueryData<JobPipeline>(jobKeys.pipeline(jobId), moveCard(previous, applicationId, stageId));
      }
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        qc.setQueryData(jobKeys.pipeline(jobId), ctx.previous);
      }
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: jobKeys.pipeline(jobId) });
    },
  });
}

function moveCard(
  pipeline: JobPipeline,
  applicationId: string,
  targetStageId: string,
): JobPipeline {
  let moving: Application | undefined;
  const stripped = pipeline.stages.map((stage) => {
    const remaining: Application[] = [];
    for (const app of stage.applications) {
      if (app.id === applicationId) moving = { ...app, stageId: targetStageId };
      else remaining.push(app);
    }
    return { ...stage, applications: remaining };
  });
  if (!moving) return pipeline;
  const stages = stripped.map((stage) =>
    stage.id === targetStageId
      ? { ...stage, applications: [moving as Application, ...stage.applications] }
      : stage,
  );
  return { ...pipeline, stages };
}
