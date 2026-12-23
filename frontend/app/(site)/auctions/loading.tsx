export default function Loading() {
  return (
    <div className="shell pt-6" role="status" aria-label="Loading">
      <div className="skeleton h-9 w-40" />
      <div className="skeleton mt-3 h-5 w-full max-w-xl" />
      <div className="mt-10 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n}>
            <div className="skeleton aspect-[4/3] !rounded-photo" />
            <div className="skeleton mt-3 h-5 w-3/5" />
            <div className="skeleton mt-2 h-4 w-2/5" />
          </div>
        ))}
      </div>
    </div>
  );
}
