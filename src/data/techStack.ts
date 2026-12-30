export interface TechGroup {
  id: string;
  label: string;
  jp: string;
  items: string[];
}

export const techStack: TechGroup[] = [
  { id: "programming", label: "Programming", jp: "言語", items: ["Python", "C++", "JavaScript", "TypeScript"] },
  { id: "ai", label: "AI / ML", jp: "人工知能", items: ["TensorFlow", "OpenCV", "Machine Learning"] },
  {
    id: "frontend",
    label: "Frontend",
    jp: "表現",
    items: ["HTML", "CSS", "React", "Next.js", "Tailwind CSS"],
  },
  { id: "tools", label: "Tools", jp: "道具", items: ["Git", "GitHub", "Docker", "Kubernetes", "VS Code"] },
];
