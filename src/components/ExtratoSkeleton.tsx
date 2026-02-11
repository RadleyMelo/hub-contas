export default function ExtratoSkeleton() {
  return (
    <>
      <div className="flex px-4 pb-3 gap-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-20" />
        <div className="h-4 bg-gray-100 rounded w-20" />
      </div>

      <div className="divide-y divide-gray-50">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3 animate-pulse">
            <div className="w-10 h-10 rounded-full bg-gray-200 shrink-0" />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="h-3.5 bg-gray-200 rounded w-3/4" />
              <div className="h-2.5 bg-gray-100 rounded w-1/2" />
            </div>
            <div className="h-3.5 bg-gray-200 rounded w-16" />
          </div>
        ))}
      </div>
    </>
  );
}
