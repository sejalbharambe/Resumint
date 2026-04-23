"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/common/FormControls";
import { reorderArray } from "@/lib/resume/helpers";

interface BulletTreeEditorProps {
  label: string;
  rootTitle: string;
  rootSubtitle?: string;
  bullets: string[];
  onChange: (nextBullets: string[]) => void;
  addLabel?: string;
  emptyMessage?: string;
}

function sanitizeBullets(items: string[]): string[] {
  return items
    .map((item) => item.trim())
    .filter(Boolean);
}

export function BulletTreeEditor({
  label,
  rootTitle,
  rootSubtitle,
  bullets,
  onChange,
  addLabel = "Add Point",
  emptyMessage = "No points added yet. Start with one branch and build from there."
}: BulletTreeEditorProps) {
  const [draftBullets, setDraftBullets] = useState<string[]>(bullets);

  useEffect(() => {
    setDraftBullets(bullets);
  }, [bullets.join("\n")]);

  const commit = (nextBullets: string[]) => {
    setDraftBullets(nextBullets);
    onChange(sanitizeBullets(nextBullets));
  };

  const title = rootTitle.trim() || "Untitled Node";

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</span>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-cyan-50/50">
        <div className="grid gap-4 p-4 lg:grid-cols-[220px_minmax(0,1fr)]">
          <div className="flex items-center">
            <div className="w-full rounded-2xl border border-slate-900 bg-slate-900 p-4 text-white shadow-sm">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-teal-200">
                Parent
              </span>
              <p className="mt-2 text-base font-semibold leading-tight">{title}</p>
              {rootSubtitle ? (
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{rootSubtitle}</p>
              ) : null}
            </div>
          </div>

          <div className="relative">
            <div className="absolute left-3 top-0 hidden h-full w-px bg-slate-200 lg:block" />

            {draftBullets.length > 0 ? (
              <div className="space-y-3">
                {draftBullets.map((bullet, index) => (
                  <div key={index} className="relative lg:pl-10">
                    <div className="absolute left-3 top-1/2 hidden h-px w-7 -translate-y-1/2 bg-slate-300 lg:block" />

                    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                          Point {index + 1}
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            className="px-2 py-1 text-xs"
                            disabled={index === 0}
                            onClick={() => commit(reorderArray(draftBullets, index, index - 1))}
                          >
                            Up
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            className="px-2 py-1 text-xs"
                            disabled={index === draftBullets.length - 1}
                            onClick={() => commit(reorderArray(draftBullets, index, index + 1))}
                          >
                            Down
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            className="px-2 py-1 text-xs"
                            onClick={() => commit(draftBullets.filter((_, itemIndex) => itemIndex !== index))}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>

                      <textarea
                        value={bullet}
                        onChange={(event) =>
                          commit(
                            draftBullets.map((item, itemIndex) =>
                              itemIndex === index ? event.target.value : item
                            )
                          )
                        }
                        rows={3}
                        placeholder="Describe the impact, outcome, or responsibility for this point."
                        className="min-h-[84px] w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-4 text-sm text-slate-600">
                {emptyMessage}
              </div>
            )}

            <div className="mt-3 lg:pl-10">
              <Button type="button" variant="primary" onClick={() => commit([...draftBullets, ""])}>
                {addLabel}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
