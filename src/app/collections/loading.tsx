export default function CollectionsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-pulse">
      <div className="h-12 w-72 rounded-2xl bg-[#EFE8F9]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-80 rounded-[30px] bg-white border border-[#A77CC3]/14"
          />
        ))}
      </div>
    </div>
  );
}
