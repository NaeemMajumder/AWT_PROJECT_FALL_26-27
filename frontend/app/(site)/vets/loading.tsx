export default function Loading() {
  return (
    <div className="shell pt-6" role="status" aria-label="Loading">
      <div className="skeleton h-9 w-40" />
      <div className="skeleton mt-3 h-5 w-full max-w-xl" />
      <div className="mt-10 grid gap-10 lg:grid-cols-[250px_1fr]">
        <div className="skeleton h-80 max-lg:hidden" />
        <div className="space-y-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="flex gap-4">
              <div className="skeleton size-14 !rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-5 w-2/5" />
                <div className="skeleton h-4 w-3/5" />
                <div className="skeleton h-4 w-4/5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
