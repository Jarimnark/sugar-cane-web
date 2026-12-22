import { GameCardSkeletons, Skeleton } from "@/components/ui/states";

export default function Loading() {
  return (
    <div className="grid gap-6">
      <Skeleton className="h-9 w-48" />
      <GameCardSkeletons count={10} />
    </div>
  );
}
