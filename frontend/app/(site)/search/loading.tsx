import { CardGridSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="shell pt-6" role="status" aria-label="Loading">
      <div className="skeleton mb-10 h-9 w-72" />
      <CardGridSkeleton />
    </div>
  );
}
