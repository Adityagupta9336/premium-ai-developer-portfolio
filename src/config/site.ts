const env = import.meta.env;

const githubUser: string = env.VITE_GITHUB_USER || "Adityagupta9336";

/** Central, env-aware site configuration. Empty strings mean "not provided yet" — the UI never invents values. */
export const site = {
  name: "Aditya Gupta",
  roles: ["AI/ML Developer", "Software Engineer", "Creative Technologist"],
  headline: "Building Intelligent Digital Experiences.",
  intro:
    "I explore the intersection of artificial intelligence, software engineering and creative technology.",
  githubUser,
  githubUrl: `https://github.com/${githubUser}`,
  githubToken: (env.VITE_GITHUB_TOKEN as string) || "",
  avatar: `https://github.com/${githubUser}.png?size=900`,
  linkedin: (env.VITE_LINKEDIN_URL as string) || "https://www.linkedin.com/in/aditya-gupta-42a761369/",
  instagram: (env.VITE_INSTAGRAM_URL as string) || "https://www.instagram.com/_adiigupta07/",
  email: (env.VITE_CONTACT_EMAIL as string) || "",
  /** When set, the resume is assumed to be available. Otherwise /resume.pdf is probed at runtime. */
  resumeUrl: (env.VITE_RESUME_URL as string) || "",
  defaultResumePath: "/resume.pdf",
  interests: [
    "Artificial Intelligence",
    "Machine Learning",
    "Computer Vision",
    "Python & OpenCV",
    "C++ & DSA",
    "Full Stack Development",
    "Open Source Development",
  ],
  nav: [
    { id: "about", label: "About", jp: "私について" },
    { id: "work", label: "Work", jp: "作品" },
    { id: "film", label: "Film", jp: "映像" },
    { id: "stack", label: "Stack", jp: "技術" },
    { id: "journey", label: "Journey", jp: "軌跡" },
    { id: "contact", label: "Contact", jp: "連絡" },
  ],
} as const;
