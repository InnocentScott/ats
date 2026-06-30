import { Shimmer } from "@/components/dashboard/skeletons";

export default function Loading() {
  return (
    <div>
      <Shimmer className="h-4 w-36" />
      <div className="mt-4 flex items-center gap-4">
        <Shimmer className="h-14 w-14 rounded-full" />
        <div className="space-y-2">
          <Shimmer className="h-7 w-48" />
          <Shimmer className="h-4 w-64" />
        </div>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
        <Shimmer className="h-48 rounded-xl" />
        <Shimmer className="h-80 rounded-xl" />
      </div>
    </div>
  );
}
