import { NextRequest, NextResponse } from "next/server";
import { apiFetch, ApiClientError } from "@/lib/api";
import { applySchema } from "@/lib/schemas";

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string; jobId: string } },
) {
  const parsed = applySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please complete all required fields" },
      { status: 400 },
    );
  }

  try {
    const result = await apiFetch<{ ok: true }>(
      `/careers/${encodeURIComponent(params.slug)}/jobs/${encodeURIComponent(
        params.jobId,
      )}/apply`,
      { method: "POST", body: parsed.data },
    );
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof ApiClientError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Unable to submit your application right now" },
      { status: 502 },
    );
  }
}
