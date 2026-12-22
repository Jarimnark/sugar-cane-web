import { GameCardSkeletons, Skeleton } from "@/components/ui/states";

// Per route, not on (site): a loading boundary above /games/[slug] or /u/[id] would stream a 200
// before notFound() runs, so missing pages would not return a real 404.
export default function Loading() {
  return (
    <div className="grid gap-6">
      <Skeleton className="h-9 w-48" />
      <GameCardSkeletons count={10} />
    </div>
  );
}
