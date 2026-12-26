export function CardGridSkeleton({ count = 6, columns = 'sm:grid-cols-2 lg:grid-cols-3' }: { count?: number; columns?: string }) {
    return (
        <div className={`grid grid-cols-1 gap-6 ${columns}`} role="status" aria-label="Loading">
            {Array.from({ length: count }, (_, i) => (
                <div key={i} className="card-flat" aria-hidden>
                    <div className="skeleton h-56 rounded-none" />
                    <div className="space-y-3 p-5">
                        <div className="skeleton h-5 w-3/4" />
                        <div className="skeleton h-3 w-1/2" />
                        <div className="skeleton h-3 w-full" />
                        <div className="skeleton h-9 w-1/3" />
                    </div>
                </div>
            ))}
        </div>
    );
}
