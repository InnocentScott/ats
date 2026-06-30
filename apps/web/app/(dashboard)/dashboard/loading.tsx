import { StatGridSkeleton, Shimmer } from "@/components/dashboard/skeletons";

export default function Loading() {
  return (
    <div>
      <Shimmer className="h-8 w-40" />
      <Shimmer className="mt-2 h-4 w-64" />
      <div className="mt-6">
        <StatGridSkeleton />
      </div>
      <Shimmer className="mt-8 h-5 w-32" />
      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <Shimmer key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
