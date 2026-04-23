import clsx from "clsx";
import { TemplateRenderer } from "@/components/templates/TemplateRenderer";
import type { ResumeData } from "@/types/resume";

interface ResumePreviewCanvasProps {
  resume: ResumeData;
  scale?: number;
  frameClassName?: string;
  paperClassName?: string;
}

export function ResumePreviewCanvas({
  resume,
  scale = 1,
  frameClassName,
  paperClassName
}: ResumePreviewCanvasProps) {
  return (
    <div className={clsx("overflow-hidden rounded-[28px] border border-slate-200 bg-slate-100", frameClassName)}>
      <div
        className="origin-top-left"
        style={{
          transform: `scale(${scale})`,
          width: "820px"
        }}
      >
        <div className={clsx("min-h-[1160px] bg-white", paperClassName)}>
          <TemplateRenderer resume={resume} />
        </div>
      </div>
    </div>
  );
}
