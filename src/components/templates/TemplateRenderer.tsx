import type { ResumeData } from "@/types/resume";
import { ATSClassicTemplate } from "@/components/templates/templates/ATSClassicTemplate";
import { MinimalCleanTemplate } from "@/components/templates/templates/MinimalCleanTemplate";
import { ModernProfessionalTemplate } from "@/components/templates/templates/ModernProfessionalTemplate";

interface TemplateRendererProps {
  resume: ResumeData;
}

export function TemplateRenderer({ resume }: TemplateRendererProps) {
  if (resume.meta.template === "modern-professional") {
    return <ModernProfessionalTemplate resume={resume} />;
  }

  if (resume.meta.template === "minimal-clean") {
    return <MinimalCleanTemplate resume={resume} />;
  }

  return <ATSClassicTemplate resume={resume} />;
}
