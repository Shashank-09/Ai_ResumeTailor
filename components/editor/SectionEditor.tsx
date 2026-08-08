"use client";

import React, { useState } from "react";
import { ResumeData, ExperienceItem, ProjectItem, SkillCategory, EducationItem } from "@/types/resume";
import {
  User,
  FileText,
  Briefcase,
  FolderGit2,
  Wrench,
  GraduationCap,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface SectionEditorProps {
  resumeData: ResumeData;
  onChange: (updated: ResumeData) => void;
}

export const SectionEditor: React.FC<SectionEditorProps> = ({
  resumeData,
  onChange,
}) => {
  const [openSection, setOpenSection] = useState<string>("experience");

  const toggleSection = (sec: string) => {
    setOpenSection((prev) => (prev === sec ? "" : sec));
  };

  // Contact Info Handlers
  const handleContactChange = (field: keyof typeof resumeData.contact, val: string) => {
    onChange({
      ...resumeData,
      contact: { ...resumeData.contact, [field]: val },
    });
  };

  // Summary Handler
  const handleSummaryChange = (val: string) => {
    onChange({ ...resumeData, summary: val });
  };

  // Experience Handlers
  const handleExpChange = (idx: number, field: keyof ExperienceItem, val: any) => {
    const updated = [...resumeData.experience];
    updated[idx] = { ...updated[idx], [field]: val };
    onChange({ ...resumeData, experience: updated });
  };

  const handleAddExpBullet = (expIdx: number) => {
    const updated = [...resumeData.experience];
    updated[expIdx].bullets.push("New responsibility or achievement...");
    onChange({ ...resumeData, experience: updated });
  };

  const handleUpdateExpBullet = (expIdx: number, bulletIdx: number, val: string) => {
    const updated = [...resumeData.experience];
    updated[expIdx].bullets[bulletIdx] = val;
    onChange({ ...resumeData, experience: updated });
  };

  const handleRemoveExpBullet = (expIdx: number, bulletIdx: number) => {
    const updated = [...resumeData.experience];
    updated[expIdx].bullets.splice(bulletIdx, 1);
    onChange({ ...resumeData, experience: updated });
  };

  const handleAddExp = () => {
    const newExp: ExperienceItem = {
      id: `exp-${Date.now()}`,
      title: "Senior Engineer",
      company: "Company Name",
      location: "City, Country",
      dates: "2024 - Present",
      bullets: ["Led engineering initiatives and optimized software performance."],
    };
    onChange({ ...resumeData, experience: [...resumeData.experience, newExp] });
  };

  const handleRemoveExp = (idx: number) => {
    const updated = [...resumeData.experience];
    updated.splice(idx, 1);
    onChange({ ...resumeData, experience: updated });
  };

  // Skills Handlers
  const handleSkillChange = (idx: number, field: keyof SkillCategory, val: string) => {
    const updated = [...resumeData.skills];
    updated[idx] = { ...updated[idx], [field]: val };
    onChange({ ...resumeData, skills: updated });
  };

  const handleAddSkill = () => {
    const newSkill: SkillCategory = {
      id: `skill-${Date.now()}`,
      category: "Technical Category",
      items: "Skill 1, Skill 2, Skill 3",
    };
    onChange({ ...resumeData, skills: [...resumeData.skills, newSkill] });
  };

  const handleRemoveSkill = (idx: number) => {
    const updated = [...resumeData.skills];
    updated.splice(idx, 1);
    onChange({ ...resumeData, skills: updated });
  };

  // Projects Handlers
  const handleProjChange = (idx: number, field: keyof ProjectItem, val: any) => {
    const updated = [...resumeData.projects];
    updated[idx] = { ...updated[idx], [field]: val };
    onChange({ ...resumeData, projects: updated });
  };

  const handleUpdateProjBullet = (projIdx: number, bulletIdx: number, val: string) => {
    const updated = [...resumeData.projects];
    updated[projIdx].bullets[bulletIdx] = val;
    onChange({ ...resumeData, projects: updated });
  };

  const handleAddProjBullet = (projIdx: number) => {
    const updated = [...resumeData.projects];
    updated[projIdx].bullets.push("Key project feature or impact...");
    onChange({ ...resumeData, projects: updated });
  };

  const handleRemoveProjBullet = (projIdx: number, bulletIdx: number) => {
    const updated = [...resumeData.projects];
    updated[projIdx].bullets.splice(bulletIdx, 1);
    onChange({ ...resumeData, projects: updated });
  };

  const handleAddProj = () => {
    const newProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      name: "New Project",
      techStack: "React, Node.js",
      bullets: ["Developed core features and integrated APIs."],
    };
    onChange({ ...resumeData, projects: [...resumeData.projects, newProj] });
  };

  const handleRemoveProj = (idx: number) => {
    const updated = [...resumeData.projects];
    updated.splice(idx, 1);
    onChange({ ...resumeData, projects: updated });
  };

  return (
    <div className="space-y-4 text-xs font-sans">
      {/* 1. Header & Contact Information */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <button
          onClick={() => toggleSection("contact")}
          className="w-full flex items-center justify-between p-4 bg-slate-900 hover:bg-slate-850 text-slate-200 transition-colors"
        >
          <div className="flex items-center gap-2.5 font-bold text-sm">
            <User className="w-4 h-4 text-indigo-400" />
            Contact & Header Details
          </div>
          {openSection === "contact" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {openSection === "contact" && (
          <div className="p-4 pt-2 border-t border-slate-800 space-y-3 bg-slate-950/50">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  value={resumeData.contact.name}
                  onChange={(e) => handleContactChange("name", e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">Email</label>
                <input
                  type="text"
                  value={resumeData.contact.email}
                  onChange={(e) => handleContactChange("email", e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">Phone</label>
                <input
                  type="text"
                  value={resumeData.contact.phone}
                  onChange={(e) => handleContactChange("phone", e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">Location</label>
                <input
                  type="text"
                  value={resumeData.contact.location}
                  onChange={(e) => handleContactChange("location", e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Professional Summary */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <button
          onClick={() => toggleSection("summary")}
          className="w-full flex items-center justify-between p-4 bg-slate-900 hover:bg-slate-850 text-slate-200 transition-colors"
        >
          <div className="flex items-center gap-2.5 font-bold text-sm">
            <FileText className="w-4 h-4 text-indigo-400" />
            Professional Summary
          </div>
          {openSection === "summary" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {openSection === "summary" && (
          <div className="p-4 pt-2 border-t border-slate-800 bg-slate-950/50">
            <textarea
              rows={4}
              value={resumeData.summary}
              onChange={(e) => handleSummaryChange(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 custom-scrollbar"
            />
          </div>
        )}
      </div>

      {/* 3. Technical Skills */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <button
          onClick={() => toggleSection("skills")}
          className="w-full flex items-center justify-between p-4 bg-slate-900 hover:bg-slate-850 text-slate-200 transition-colors"
        >
          <div className="flex items-center gap-2.5 font-bold text-sm">
            <Wrench className="w-4 h-4 text-indigo-400" />
            Technical Skills ({resumeData.skills.length})
          </div>
          {openSection === "skills" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {openSection === "skills" && (
          <div className="p-4 pt-2 border-t border-slate-800 bg-slate-950/50 space-y-3">
            {resumeData.skills.map((skill, sIdx) => (
              <div key={skill.id} className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2 relative">
                <button
                  onClick={() => handleRemoveSkill(sIdx)}
                  className="absolute top-2.5 right-2.5 text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Category Title</label>
                  <input
                    type="text"
                    value={skill.category}
                    onChange={(e) => handleSkillChange(sIdx, "category", e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Skills List (comma-separated)</label>
                  <textarea
                    rows={2}
                    value={skill.items}
                    onChange={(e) => handleSkillChange(sIdx, "items", e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>
            ))}

            <button
              onClick={handleAddSkill}
              className="flex items-center gap-1 px-3 py-1.5 text-xs text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg border border-indigo-500/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Skill Category
            </button>
          </div>
        )}
      </div>

      {/* 4. Professional Experience */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <button
          onClick={() => toggleSection("experience")}
          className="w-full flex items-center justify-between p-4 bg-slate-900 hover:bg-slate-850 text-slate-200 transition-colors"
        >
          <div className="flex items-center gap-2.5 font-bold text-sm">
            <Briefcase className="w-4 h-4 text-indigo-400" />
            Professional Experience ({resumeData.experience.length})
          </div>
          {openSection === "experience" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {openSection === "experience" && (
          <div className="p-4 pt-2 border-t border-slate-800 bg-slate-950/50 space-y-4">
            {resumeData.experience.map((exp, eIdx) => (
              <div key={exp.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 relative">
                <button
                  onClick={() => handleRemoveExp(eIdx)}
                  className="absolute top-3.5 right-3.5 text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-2 gap-3 pr-6">
                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Job Title</label>
                    <input
                      type="text"
                      value={exp.title}
                      onChange={(e) => handleExpChange(eIdx, "title", e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Company</label>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => handleExpChange(eIdx, "company", e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Dates</label>
                    <input
                      type="text"
                      value={exp.dates}
                      onChange={(e) => handleExpChange(eIdx, "dates", e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Location</label>
                    <input
                      type="text"
                      value={exp.location}
                      onChange={(e) => handleExpChange(eIdx, "location", e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Bullets */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <label className="block text-[10px] uppercase font-semibold text-slate-400">Bullet Points</label>
                  {exp.bullets.map((b, bIdx) => (
                    <div key={bIdx} className="flex items-start gap-2">
                      <span className="text-slate-500 mt-2">•</span>
                      <textarea
                        rows={2}
                        value={b}
                        onChange={(e) => handleUpdateExpBullet(eIdx, bIdx, e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-indigo-500 custom-scrollbar"
                      />
                      <button
                        onClick={() => handleRemoveExpBullet(eIdx, bIdx)}
                        className="mt-2 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  <button
                    onClick={() => handleAddExpBullet(eIdx)}
                    className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 pt-1"
                  >
                    <Plus className="w-3 h-3" /> Add Bullet Point
                  </button>
                </div>
              </div>
            ))}

            <button
              onClick={handleAddExp}
              className="flex items-center gap-1 px-3 py-2 text-xs text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg border border-indigo-500/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Experience Entry
            </button>
          </div>
        )}
      </div>

      {/* 5. Projects */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <button
          onClick={() => toggleSection("projects")}
          className="w-full flex items-center justify-between p-4 bg-slate-900 hover:bg-slate-850 text-slate-200 transition-colors"
        >
          <div className="flex items-center gap-2.5 font-bold text-sm">
            <FolderGit2 className="w-4 h-4 text-indigo-400" />
            Projects ({resumeData.projects.length})
          </div>
          {openSection === "projects" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {openSection === "projects" && (
          <div className="p-4 pt-2 border-t border-slate-800 bg-slate-950/50 space-y-4">
            {resumeData.projects.map((proj, pIdx) => (
              <div key={proj.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 relative">
                <button
                  onClick={() => handleRemoveProj(pIdx)}
                  className="absolute top-3.5 right-3.5 text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-2 gap-3 pr-6">
                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Project Name</label>
                    <input
                      type="text"
                      value={proj.name}
                      onChange={(e) => handleProjChange(pIdx, "name", e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Tech Stack</label>
                    <input
                      type="text"
                      value={proj.techStack}
                      onChange={(e) => handleProjChange(pIdx, "techStack", e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <label className="block text-[10px] uppercase font-semibold text-slate-400">Project Bullets</label>
                  {proj.bullets.map((b, bIdx) => (
                    <div key={bIdx} className="flex items-start gap-2">
                      <span className="text-slate-500 mt-2">•</span>
                      <textarea
                        rows={2}
                        value={b}
                        onChange={(e) => handleUpdateProjBullet(pIdx, bIdx, e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-200 focus:outline-none focus:border-indigo-500 custom-scrollbar"
                      />
                      <button
                        onClick={() => handleRemoveProjBullet(pIdx, bIdx)}
                        className="mt-2 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => handleAddProjBullet(pIdx)}
                    className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 pt-1"
                  >
                    <Plus className="w-3 h-3" /> Add Bullet Point
                  </button>
                </div>
              </div>
            ))}

            <button
              onClick={handleAddProj}
              className="flex items-center gap-1 px-3 py-2 text-xs text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg border border-indigo-500/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Project Entry
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
