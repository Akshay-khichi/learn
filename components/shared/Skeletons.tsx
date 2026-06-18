'use client';

function Shimmer({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`rounded-lg shimmer ${className ?? ''}`}
      style={{
        background:
          'linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 100%)',
        backgroundSize: '200% 100%',
        ...style,
      }}
    />
  );
}

export function DocumentCardSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-5 border border-white/5 space-y-4">
      <div className="flex items-start gap-3">
        <Shimmer className="w-9 h-9 rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Shimmer className="h-4 w-3/4" />
          <Shimmer className="h-3 w-1/2" />
        </div>
      </div>
      <Shimmer className="h-2 w-full rounded-full" />
      <div className="grid grid-cols-4 gap-1">
        {[1,2,3,4].map(i => <Shimmer key={i} className="h-10 rounded-xl" />)}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Shimmer className="h-9 rounded-xl" />
        <Shimmer className="h-9 rounded-xl" />
      </div>
    </div>
  );
}

export function DocumentGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => <DocumentCardSkeleton key={i} />)}
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => (
          <div key={i} className="rounded-2xl p-5 border border-white/5 space-y-3">
            <Shimmer className="w-9 h-9 rounded-xl" />
            <Shimmer className="h-8 w-16" />
            <Shimmer className="h-3 w-20" />
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Shimmer className="h-24 rounded-2xl" />
        <Shimmer className="h-24 rounded-2xl" />
      </div>
    </div>
  );
}

export function NotesSkeleton() {
  return (
    <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#0d0d18' }}>
      <div className="px-6 py-4 border-b border-white/6 flex gap-3">
        <Shimmer className="w-8 h-8 rounded-lg" />
        <div className="space-y-1.5 flex-1">
          <Shimmer className="h-4 w-1/3" />
          <Shimmer className="h-3 w-1/4" />
        </div>
      </div>
      <div className="flex gap-1 px-4 pt-3 border-b border-white/5">
        {[1,2,3,4,5].map(i => <Shimmer key={i} className="h-8 w-24 rounded-lg" />)}
      </div>
      <div className="p-6 space-y-4">
        <Shimmer className="h-28 rounded-xl" />
        {[1,2,3,4,5,6].map(i => <Shimmer key={i} className={`h-4 w-${i % 2 === 0 ? 'full' : '5/6'}`} />)}
      </div>
    </div>
  );
}

export function FlashcardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Shimmer className="h-2 w-full rounded-full" />
        <div className="grid grid-cols-4 gap-2">
          {[1,2,3,4].map(i => <Shimmer key={i} className="h-10 rounded-xl" />)}
        </div>
      </div>
      <Shimmer className="w-full rounded-3xl" style={{ height: '320px' } as React.CSSProperties} />
      <div className="flex justify-between">
        <Shimmer className="h-9 w-24 rounded-xl" />
        <Shimmer className="h-9 w-32 rounded-xl" />
        <Shimmer className="h-9 w-24 rounded-xl" />
      </div>
    </div>
  );
}

export function ChatSkeleton() {
  return (
    <div className="flex flex-col h-[600px] rounded-2xl border border-white/7 overflow-hidden" style={{ background: '#0d0d18' }}>
      <div className="px-5 py-3.5 border-b border-white/6 flex gap-3">
        <Shimmer className="w-7 h-7 rounded-xl" />
        <div className="space-y-1.5 flex-1">
          <Shimmer className="h-3.5 w-28" />
          <Shimmer className="h-3 w-40" />
        </div>
      </div>
      <div className="flex-1 p-4 space-y-4">
        <div className="flex justify-start"><Shimmer className="h-16 w-2/3 rounded-2xl rounded-tl-sm" /></div>
        <div className="flex justify-end"><Shimmer className="h-10 w-1/2 rounded-2xl rounded-tr-sm" /></div>
        <div className="flex justify-start"><Shimmer className="h-24 w-3/4 rounded-2xl rounded-tl-sm" /></div>
      </div>
      <div className="px-4 pb-4">
        <Shimmer className="h-12 rounded-2xl" />
      </div>
    </div>
  );
}

export function ProgressPageSkeleton() {
  return (
    <div className="space-y-6">
      <Shimmer className="h-8 w-40" />
      <div className="grid md:grid-cols-3 gap-4">
        {[1,2,3].map(i => <Shimmer key={i} className="h-28 rounded-2xl" />)}
      </div>
      <Shimmer className="h-64 rounded-2xl" />
    </div>
  );
}
