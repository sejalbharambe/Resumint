function cleanLines(notes: string): string[] {
  return notes
    .split("\n")
    .map((n) => n.trim())
    .filter(Boolean);
}

export function mockSummary(name: string, role: string, highlights: string): string {
  const tone = highlights ? ` Known for ${highlights.trim()}.` : "";
  return `${name || "Candidate"} is a ${role || "results-driven professional"} with a strong track record of delivering measurable outcomes, collaborating across teams, and building reliable solutions.${tone}`;
}

export function mockExperienceBullets(role: string, notes: string): string[] {
  const lines = cleanLines(notes);
  if (lines.length === 0) {
    return [
      `Led ${role || "key initiatives"} with a focus on execution quality and measurable business impact.`,
      "Improved delivery efficiency through process refinement and better cross-functional alignment.",
      "Documented repeatable workflows that reduced onboarding time and improved team velocity."
    ];
  }

  return lines.slice(0, 4).map((line) => {
    return `Delivered ${line.charAt(0).toLowerCase() + line.slice(1)} while maintaining quality, timeline, and stakeholder alignment.`;
  });
}

export function mockProjectDescription(projectName: string, rawNotes: string): string {
  const lines = cleanLines(rawNotes);
  const detail = lines.slice(0, 2).join(" ");
  return `Built ${projectName || "a product project"} to solve practical user and business needs using an iterative, data-informed delivery approach.${detail ? ` ${detail}` : ""}`;
}
