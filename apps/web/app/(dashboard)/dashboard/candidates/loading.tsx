import { TableSkeleton, Shimmer } from "@/components/dashboard/skeletons";

export default function Loading() {
  return (
    <div>
      <Shimmer className="h-8 w-40" />
      <Shimmer className="mt-2 h-4 w-64" />
      <Shimmer className="mb-4 mt-6 h-10 w-80" />
      <TableSkeleton />
    </div>
  );
}
