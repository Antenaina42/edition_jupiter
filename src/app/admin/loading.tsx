export default function AdminLoading() {
  return (
    <div className="space-y-6 w-full animate-pulse">
      <div className="h-9 w-64 rounded-xl bg-[#EFE8F9]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-28 rounded-2xl bg-white border border-[#A77CC3]/15"
          />
        ))}
      </div>
      <div className="h-96 rounded-2xl bg-white border border-[#A77CC3]/15" />
    </div>
  );
}
