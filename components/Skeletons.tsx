export function TableSkeleton() {
    return (
        <div className="border rounded-2xl overflow-hidden">
            <div className="animate-pulse grid" style={{ gridTemplateColumns: '16rem repeat(6, minmax(8rem, 1fr))' }}>
                {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="contents">
                        {Array.from({ length: 7 }).map((_, j) => (
                            <div key={j} className="h-10 border-b border-r bg-gray-100" />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    )   
}