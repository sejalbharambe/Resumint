"use client";

import clsx from "clsx";
import { ReactNode } from "react";

interface SectionPanelProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
  rightSlot?: ReactNode;
}

export function SectionPanel({
  title,
  isOpen,
  onToggle,
  children,
  rightSlot
}: SectionPanelProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
        >
          <span className="font-semibold text-slate-900">{title}</span>
          <span
            className={clsx(
              "text-sm text-slate-500 transition-transform",
              isOpen ? "rotate-180" : "rotate-0"
            )}
          >
            v
          </span>
        </button>

        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>

      {isOpen ? <div className="space-y-4 border-t border-slate-100 p-4">{children}</div> : null}
    </section>
  );
}
