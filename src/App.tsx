import { useEffect } from "react";
import { GithubProvider } from "@/hooks/useGithub";
import { initLenis } from "@/lib/lenis";
import { ScrollTrigger } from "@/lib/gsap";
import { Loader } from "@/components/layout/Loader";
import { Cursor } from "@/components/layout/Cursor";
import { Nav } from "@/components/layout/Nav";
import { Hero } from "@/sections/Hero";
import { About } from "@/sections/About";
import { Projects } from "@/sections/Projects";
import { VideoShowcase } from "@/sections/VideoShowcase";
import { AnimationShowcase } from "@/sections/AnimationShowcase";
import { TechStack } from "@/sections/TechStack";
import { Journey } from "@/sections/Journey";
import { Contact } from "@/sections/Contact";

export default function App() {
  useEffect(() => {
    const destroy = initLenis();
    // Re-measure once fonts and images have settled
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    return () => {
      window.removeEventListener("load", onLoad);
      destroy();
    };
  }, []);

  return (
    <GithubProvider>
      <div className="grain">
        <a
          href="#about"
          className="fixed left-4 top-4 z-[400] -translate-y-24 bg-ink px-4 py-2 font-mono text-xs uppercase tracking-widest text-paper focus:translate-y-0"
        >
          Skip to content
        </a>
        <Loader />
        <Cursor />
        <Nav />
        <main>
          <Hero />
          <About />
          <Projects />
          <VideoShowcase />
          <AnimationShowcase />
          <TechStack />
          <Journey />
          <Contact />
        </main>
      </div>
    </GithubProvider>
  );
}
