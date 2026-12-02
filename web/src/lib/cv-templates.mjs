// Local CV templates — no AI needed. Used by the CV Maker.
export const CV_TEMPLATES = [
  {
    id: "devzard-clean",
    name: "Devzard Clean",
    description: "Sharp navy header, cyan rule, ATS-friendly. Best for tech.",
    accent: "#00C7E8",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Ultra-minimal, single column. Maximum ATS compatibility.",
    accent: "#0F172A",
  },
  {
    id: "executive",
    name: "Executive",
    description: "Centered name, generous whitespace. For senior roles.",
    accent: "#1E3A5F",
  },
];

export function buildCvMarkdown(data) {
  const {
    fullName = "Your Name",
    title = "",
    email = "",
    phone = "",
    location = "",
    linkedin = "",
    website = "",
    github = "",
    summary = "",
    experiences = [],
    education = [],
    skills = [],
    projects = [],
    templateId = "devzard-clean",
  } = data;

  const contact = [email, phone, location].filter(Boolean).join(" · ");
  const links = [linkedin, website, github].filter(Boolean).join(" · ");

  let md = "";
  md += `# ${fullName}\n`;
  if (title) md += `**${title}**\n`;
  if (contact) md += `${contact}\n`;
  if (links) md += `${links}\n`;
  md += `\n---\n\n`;

  if (summary) {
    md += `## Summary\n\n${summary}\n\n`;
  }

  if (experiences.length) {
    md += `## Experience\n\n`;
    for (const exp of experiences) {
      const dates = [exp.start, exp.end].filter(Boolean).join(" — ");
      md += `### ${exp.role || "Role"} — ${exp.company || "Company"}\n`;
      if (dates || exp.location) md += `*${[dates, exp.location].filter(Boolean).join(" · ")}*\n`;
      if (exp.bullets?.length) {
        for (const b of exp.bullets) if (b.trim()) md += `- ${b.trim()}\n`;
      } else if (exp.description) {
        md += `${exp.description}\n`;
      }
      md += `\n`;
    }
  }

  if (education.length) {
    md += `## Education\n\n`;
    for (const ed of education) {
      const dates = [ed.start, ed.end].filter(Boolean).join(" — ");
      md += `### ${ed.degree || "Degree"} — ${ed.school || "School"}\n`;
      if (dates || ed.location) md += `*${[dates, ed.location].filter(Boolean).join(" · ")}*\n`;
      if (ed.details) md += `${ed.details}\n`;
      md += `\n`;
    }
  }

  if (skills.length) {
    md += `## Skills\n\n`;
    // skills can be strings or { category, items }
    for (const s of skills) {
      if (typeof s === "string") md += `- ${s}\n`;
      else if (s.category) md += `- **${s.category}:** ${(s.items || []).join(", ")}\n`;
    }
    md += `\n`;
  }

  if (projects.length) {
    md += `## Projects\n\n`;
    for (const p of projects) {
      md += `### ${p.name || "Project"}\n`;
      if (p.link) md += `${p.link}\n`;
      if (p.description) md += `${p.description}\n`;
      if (p.bullets?.length) for (const b of p.bullets) if (b.trim()) md += `- ${b.trim()}\n`;
      md += `\n`;
    }
  }

  // template hint as HTML comment for PDF renderer
  md += `<!-- template: ${templateId} -->\n`;
  return md.trim() + "\n";
}
