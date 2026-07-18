import { Skeleton } from "@/components/ui/skeleton";
import { PostCardSkeleton } from "@/features/blog/components/post-card-skeleton";

export default function BlogLoading() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-2xl space-y-4 text-center">
        <Skeleton className="mx-auto h-4 w-32" />
        <Skeleton className="mx-auto h-10 w-3/4" />
        <Skeleton className="mx-auto h-4 w-2/3" />
      </div>
      <div className="mx-auto mt-10 max-w-2xl">
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
      <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
