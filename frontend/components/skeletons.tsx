export function CardGridSkeleton({ count = 8, shape = "aspect-[4/5]" }: { count?: number; shape?: string }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-5 xl:grid-cols-4" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <div className={`skeleton !rounded-photo ${shape}`} />
          <div className="skeleton mt-3 h-5 w-2/5" />
          <div className="skeleton mt-2 h-4 w-4/5" />
          <div className="skeleton mt-2 h-4 w-3/5" />
        </div>
      ))}
    </div>
  );
}

export function ListPageSkeleton({ shape }: { shape?: string }) {
  return (
    <div className="shell pt-6" role="status" aria-label="Loading">
      <div className="skeleton h-9 w-56" />
      <div className="skeleton mt-6 h-11 w-full max-w-md" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[250px_1fr]">
        <div className="space-y-5 max-lg:hidden">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="skeleton h-12" />
          ))}
        </div>
        <CardGridSkeleton shape={shape} />
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="shell pt-6" role="status" aria-label="Loading">
      <div className="skeleton h-5 w-64" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div className="skeleton aspect-[4/3] !rounded-panel" />
        <div>
          <div className="skeleton h-9 w-4/5" />
          <div className="skeleton mt-4 h-10 w-40" />
          <div className="mt-8 space-y-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="skeleton h-5" />
            ))}
          </div>
          <div className="skeleton mt-8 h-13 w-full" />
        </div>
      </div>
    </div>
  );
}

export function RowsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading">
      <div className="skeleton h-9 w-48" />
      <div className="mt-6 space-y-4">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="skeleton h-24 !rounded-control" />
        ))}
      </div>
    </div>
  );
}
