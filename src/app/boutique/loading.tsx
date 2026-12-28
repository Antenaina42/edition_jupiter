export default function BoutiqueLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-pulse">
      <div className="h-10 w-72 rounded-2xl bg-[#EFE8F9]" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-24 rounded-3xl bg-white border border-[#A77CC3]/15" />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-96 rounded-[26px] bg-white border border-[#A77CC3]/14"
          />
        ))}
      </div>
    </div>
  );
}
