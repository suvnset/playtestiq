"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";

export function CodeTabs({ snippets }: { snippets: { label: string; code: string }[] }) {
  const [selected, setSelected] = useState(0);

  return (
    <div className="on-dark min-w-0 bg-map text-white">
      <div className="flex items-center justify-between gap-3 border-b border-map-line pr-3">
        <div role="group" aria-label="Language" className="flex overflow-x-auto">
          {snippets.map((snippet, index) => (
            <button
              key={snippet.label}
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              className={`h-12 shrink-0 border-b-4 px-3.5 text-sm font-semibold -outline-offset-2 transition-colors ${
                index === selected ? "border-lime text-white" : "border-transparent text-map-soft hover:text-white"
              }`}
            >
              {snippet.label}
            </button>
          ))}
        </div>
        <CopyButton value={snippets[selected].code} />
      </div>
      <pre tabIndex={0} className="max-h-[430px] overflow-auto p-5 font-mono text-[12.5px] leading-[1.75] text-[#d9e3da]">
        <code>{snippets[selected].code}</code>
      </pre>
    </div>
  );
}
