import React from "react";

export function LegalDocumentView({
  eyebrow,
  title,
  content,
}: {
  eyebrow: string;
  title: string;
  content: string;
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3] mb-2">
          {eyebrow}
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#24212B]">
          {title}
        </h1>
      </div>
      <div className="rounded-3xl bg-[#FAF9FD] border border-[#A77CC3]/18 p-6 sm:p-10 text-sm sm:text-base text-[#5F596E] leading-relaxed whitespace-pre-line">
        {content}
      </div>
    </div>
  );
}
