import { Shimmer } from "@/components/dashboard/skeletons";

export default function Loading() {
  return (
    <div>
      <Shimmer className="h-4 w-28" />
      <Shimmer className="mt-4 h-8 w-72" />
      <Shimmer className="mt-3 h-4 w-96" />
      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]">
        <div className="flex gap-4 overflow-hidden">
          {[0, 1, 2, 3].map((i) => (
            <Shimmer key={i} className="h-80 w-72 shrink-0 rounded-xl" />
          ))}
        </div>
        <Shimmer className="h-80 rounded-xl" />
      </div>
    </div>
  );
}
