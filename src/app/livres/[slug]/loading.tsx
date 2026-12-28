export default function BookDetailLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
      <div className="h-7 w-64 rounded-full bg-[#EFE8F9] mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 h-[480px] rounded-[28px] bg-white border border-[#A77CC3]/15" />
        <div className="lg:col-span-7 space-y-4">
          <div className="h-10 w-3/4 rounded-2xl bg-[#EFE8F9]" />
          <div className="h-6 w-1/3 rounded-xl bg-[#F5F0FC]" />
          <div className="h-28 w-full rounded-2xl bg-white border border-[#A77CC3]/14" />
          <div className="h-14 w-64 rounded-full bg-[#EFE8F9]" />
        </div>
      </div>
    </div>
  );
}
