import { StatsSkeleton, DocumentGridSkeleton } from '@/components/shared/Skeletons';

export default function DashboardLoading() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="h-8 w-32 rounded-lg shimmer" />
        <div className="h-4 w-48 rounded-lg shimmer" />
      </div>
      <StatsSkeleton />
      <div className="space-y-4">
        <div className="flex justify-between">
          <div className="h-5 w-36 rounded-lg shimmer" />
          <div className="h-4 w-16 rounded-lg shimmer" />
        </div>
        <DocumentGridSkeleton count={6} />
      </div>
    </div>
  );
}
