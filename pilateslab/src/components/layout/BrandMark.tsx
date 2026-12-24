import React from "react";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`inline-flex items-center justify-center rounded-full bg-espresso text-cream shrink-0 ${
          compact ? "h-8 w-8" : "h-9 w-9"
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className={compact ? "h-5 w-5" : "h-5 w-5"}
        >
          <path
            d="M19.5 7.5A9 9 0 1 0 24.5 22.2A7.2 7.2 0 1 1 19.5 7.5Z"
            fill="#F6F1E7"
          />
          <path
            d="M10.5 23.5C10.5 18.8 13.5 15.5 17 15.5C20.5 15.5 23.5 18.8 23.5 23.5"
            stroke="#DFD5C2"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span
        className={`font-serif font-bold tracking-tight text-ink leading-none ${
          compact ? "text-[22px]" : "text-[26px]"
        }`}
      >
        PilatesLab
      </span>
    </span>
  );
}

