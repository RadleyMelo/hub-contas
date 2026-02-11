export default function ExtratoSkeleton() {
  return (
    <>
      <div className="skeleton-tabs">
        <div className="skeleton-tab" />
        <div className="skeleton-tab" />
      </div>

      <div className="skeleton-list">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton-item">
            <div className="skeleton-avatar" />
            <div className="skeleton-text">
              <div className="skeleton-line-lg" />
              <div className="skeleton-line-sm" />
            </div>
            <div className="skeleton-value" />
          </div>
        ))}
      </div>
    </>
  );
}
