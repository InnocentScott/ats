"use client";

import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
} from "@hello-pangea/dnd";
import Link from "next/link";
import { Users } from "lucide-react";
import { useJobPipeline } from "@/lib/hooks/use-jobs";
import { useMoveApplicationStage } from "@/lib/hooks/use-applications";
import { cn, initials } from "@/lib/utils";
import type { Application, JobPipeline } from "@/lib/types";

function FitScore({ score }: { score: number | null }) {
  if (score === null || score === undefined) return null;
  const pct = Math.round(score * (score <= 1 ? 100 : 1));
  const tone =
    pct >= 75
      ? "bg-brand-100 text-brand-700"
      : pct >= 50
        ? "bg-amber-100 text-amber-700"
        : "bg-ink-100 text-ink-600";
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums",
        tone,
      )}
    >
      {pct}%
    </span>
  );
}

function ApplicationCard({
  app,
  index,
}: {
  app: Application;
  index: number;
}) {
  const c = app.candidate;
  return (
    <Draggable draggableId={app.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={cn(
            "group rounded-lg border border-ink-200 bg-white p-3 shadow-card transition-shadow",
            snapshot.isDragging && "shadow-pop ring-2 ring-brand-400",
          )}
        >
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-100 text-xs font-semibold text-ink-600">
              {initials(c.firstName, c.lastName)}
            </span>
            <div className="min-w-0 flex-1">
              <Link
                href={`/dashboard/candidates/${c.id}`}
                onClick={(e) => e.stopPropagation()}
                className="block truncate text-sm font-medium text-ink-900 hover:text-brand-700"
              >
                {c.firstName} {c.lastName}
              </Link>
              {c.headline && (
                <p className="truncate text-xs text-ink-500">{c.headline}</p>
              )}
            </div>
            <FitScore score={app.fitScore} />
          </div>
          {c.skills.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {c.skills.slice(0, 3).map((skill) => (
                <span
                  key={skill}
                  className="rounded bg-ink-50 px-1.5 py-0.5 text-[11px] text-ink-600"
                >
                  {skill}
                </span>
              ))}
              {c.skills.length > 3 && (
                <span className="px-1 py-0.5 text-[11px] text-ink-400">
                  +{c.skills.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}

export function PipelineBoard({
  jobId,
  initial,
}: {
  jobId: string;
  initial: JobPipeline;
}) {
  const { data } = useJobPipeline(jobId, initial);
  const move = useMoveApplicationStage(jobId);
  const pipeline = data ?? initial;

  function onDragEnd(result: DropResult) {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }
    if (destination.droppableId === source.droppableId) return;
    move.mutate({ applicationId: draggableId, stageId: destination.droppableId });
  }

  const stages = [...pipeline.stages].sort((a, b) => a.order - b.order);

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="scrollbar-thin flex gap-4 overflow-x-auto pb-3">
        {stages.map((stage) => (
          <Droppable droppableId={stage.id} key={stage.id}>
            {(provided, snapshot) => (
              <div
                className={cn(
                  "flex w-72 shrink-0 flex-col rounded-xl border border-ink-200 bg-ink-50/60 transition-colors",
                  snapshot.isDraggingOver && "border-brand-300 bg-brand-50/50",
                )}
              >
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-sm font-semibold text-ink-800">
                    {stage.name}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-ink-500">
                    {stage.applications.length}
                  </span>
                </div>
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="flex min-h-[120px] flex-1 flex-col gap-2 px-2 pb-2"
                >
                  {stage.applications.length === 0 &&
                    !snapshot.isDraggingOver && (
                      <div className="flex flex-1 flex-col items-center justify-center gap-1.5 py-8 text-center text-ink-400">
                        <Users className="h-5 w-5" />
                        <span className="text-xs">No candidates</span>
                      </div>
                    )}
                  {stage.applications.map((app, index) => (
                    <ApplicationCard key={app.id} app={app} index={index} />
                  ))}
                  {provided.placeholder}
                </div>
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}
