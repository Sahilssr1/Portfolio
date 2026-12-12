import { moreProjects, projects, type MoreProject, type Project } from "@/data/content";
import { ART_FOR } from "@/lib/art";

/** One entry of the work index: a featured case study or a smaller public project. */
export interface WorkItem {
  id: string;
  name: string;
  short: string;
  tagline: string;
  year: string;
  art: number;
  project?: Project;
  more?: MoreProject;
}

export const workItems: WorkItem[] = [
  ...projects.map((p) => ({ id: p.id, name: p.name, short: p.short, tagline: p.tagline, year: p.year, art: ART_FOR[p.id] ?? 0, project: p })),
  ...moreProjects.map((m) => ({
    id: m.id,
    name: m.name,
    short: m.short,
    tagline: m.label ? `${m.label} · ${m.stack.join(" · ")}` : m.stack.join(" · "),
    year: m.year,
    art: ART_FOR[m.id] ?? 0,
    more: m,
  })),
];

/** The four featured projects hang in the gallery room. */
export const featuredItems = workItems.filter((w) => w.project);
