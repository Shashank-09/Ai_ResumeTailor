import { ResumeData, ExperienceItem, ProjectItem, EducationItem, SkillCategory } from "@/types/resume";

/**
 * Parses raw text extracted from a resume PDF into a structured ResumeData object
 */
export function parseTextToResumeData(rawText: string): ResumeData {
  const lines = rawText.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);

  const contact = {
    name: lines[0] || "Your Name",
    email: lines.find((l) => l.includes("@")) || "",
    phone: lines.find((l) => /[\d\-+()]{7,}/.test(l) && !l.includes("@")) || "",
    location: "City, Country",
    linkedin: lines.find((l) => l.toLowerCase().includes("linkedin")) || "",
    github: lines.find((l) => l.toLowerCase().includes("github")) || "",
  };

  const experience: ExperienceItem[] = [];
  const projects: ProjectItem[] = [];
  const skills: SkillCategory[] = [];
  const education: EducationItem[] = [];
  let summary = "";

  type Section = "header" | "summary" | "experience" | "projects" | "skills" | "education";
  let currentSection: Section = "header";

  let expCurrent: ExperienceItem | null = null;
  let projCurrent: ProjectItem | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lower = line.toLowerCase();

    if (lower.includes("summary") || lower.includes("profile")) {
      currentSection = "summary";
      continue;
    } else if (lower.includes("experience") || lower.includes("work history")) {
      currentSection = "experience";
      continue;
    } else if (lower.includes("projects") || lower.includes("personal projects")) {
      currentSection = "projects";
      continue;
    } else if (lower.includes("skills") || lower.includes("technologies")) {
      currentSection = "skills";
      continue;
    } else if (lower.includes("education") || lower.includes("academic")) {
      currentSection = "education";
      continue;
    }

    if (currentSection === "summary") {
      if (summary) summary += " ";
      summary += line;
    } else if (currentSection === "skills") {
      const parts = line.split(/[:|-]/);
      if (parts.length >= 2) {
        skills.push({
          id: `skill-${skills.length + 1}`,
          category: parts[0].trim(),
          items: parts.slice(1).join(" ").trim(),
        });
      } else {
        skills.push({
          id: `skill-${skills.length + 1}`,
          category: "Technical Skills",
          items: line,
        });
      }
    } else if (currentSection === "education") {
      if (line.toLowerCase().includes("bachelor") || line.toLowerCase().includes("master") || line.toLowerCase().includes("university") || line.toLowerCase().includes("institute") || line.toLowerCase().includes("college")) {
        education.push({
          id: `edu-${education.length + 1}`,
          degree: line,
          institution: lines[i + 1] || "University",
          dates: lines[i + 2] || "2020 - 2024",
        });
      }
    } else if (currentSection === "experience") {
      if (line.startsWith("•") || line.startsWith("-") || line.startsWith("*")) {
        const bulletText = line.replace(/^[•\-*]\s*/, "").trim();
        if (expCurrent) {
          expCurrent.bullets.push(bulletText);
        }
      } else {
        if (!expCurrent || (line.length < 60 && !line.includes("."))) {
          expCurrent = {
            id: `exp-${experience.length + 1}`,
            title: line,
            company: lines[i + 1] || "Company",
            dates: "Present",
            location: "",
            bullets: [],
          };
          experience.push(expCurrent);
        } else if (expCurrent) {
          expCurrent.bullets.push(line);
        }
      }
    } else if (currentSection === "projects") {
      if (line.startsWith("•") || line.startsWith("-") || line.startsWith("*")) {
        const bulletText = line.replace(/^[•\-*]\s*/, "").trim();
        if (projCurrent) {
          projCurrent.bullets.push(bulletText);
        }
      } else {
        if (!projCurrent || (line.length < 50 && !line.includes("."))) {
          projCurrent = {
            id: `proj-${projects.length + 1}`,
            name: line,
            techStack: "",
            bullets: [],
          };
          projects.push(projCurrent);
        } else if (projCurrent) {
          projCurrent.bullets.push(line);
        }
      }
    }
  }

  // Fallback defaults if parsing yields sparse data
  if (experience.length === 0) {
    experience.push({
      id: "exp-1",
      title: "Software Engineer",
      company: "Technology Corp",
      location: "Indore",
      dates: "Nov 2023 - Present",
      bullets: [
        "Enhanced enterprise dashboard features by developing workflow improvements.",
        "Collaborated with cross-functional teams to debug production issues.",
      ],
    });
  }

  if (skills.length === 0) {
    skills.push({
      id: "skill-1",
      category: "Technical Skills",
      items: "Node.js, Express.js, REST APIs, TypeScript, React, Next.js, PostgreSQL",
    });
  }

  return {
    contact,
    summary: summary || "Experienced Software Engineer specializing in full-stack web applications and system reliability.",
    experience,
    projects,
    skills,
    education,
  };
}
