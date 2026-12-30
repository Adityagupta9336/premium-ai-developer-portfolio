import { site } from "@/config/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { RevealImage } from "@/components/ui/RevealImage";
import { FadeUp } from "@/components/ui/FadeUp";
import { Marquee } from "@/components/ui/Marquee";

export function About() {
  return (
    <>
      <section id="about" className="relative overflow-hidden px-5 pb-32 pt-32 md:px-10 md:pb-48 md:pt-48">
        <span className="outline-text pointer-events-none absolute -right-4 top-24 hidden select-none font-jp text-[16vw] font-bold leading-none opacity-[0.07] md:block" aria-hidden>
          自己紹介
        </span>

        <SectionHeader index="01" label="About" jp="私について">
          An aspiring <em className="font-serif font-normal italic tracking-[-0.02em]">AI/ML</em> developer.
        </SectionHeader>

        <div className="grid grid-cols-12 gap-y-20 md:gap-x-6">
          {/* image composition */}
          <div className="relative col-span-10 md:col-span-5">
            <RevealImage
              src={site.avatar}
              alt="Illustrated portrait of Aditya Gupta — a developer with headphones and a green jacket"
              className="aspect-[4/5] w-full bg-paper-2"
              parallax
            />
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">Fig. 01 — Aditya Gupta · avatar from GitHub</p>

            <FadeUp
              delay={0.2}
              className="absolute -bottom-14 -right-6 hidden aspect-square w-[44%] flex-col justify-between bg-ink p-5 text-paper md:flex"
            >
              <span className="font-jp text-xs tracking-[0.4em] text-vermilion">知能</span>
              <span className="font-serif text-4xl italic leading-none">Intelligence, by design.</span>
            </FadeUp>
          </div>

          {/* text */}
          <div className="col-span-12 md:col-span-5 md:col-start-8 md:pt-44">
            <FadeUp as="p" className="font-serif text-[clamp(1.7rem,2.9vw,2.9rem)] leading-[1.12] tracking-[-0.015em]">
              I'm an aspiring AI/ML developer passionate about building <em>intelligent applications</em> and solving real-world problems through technology.
            </FadeUp>
            <FadeUp as="p" delay={0.1} className="mt-8 max-w-[46ch] text-[15px] leading-[1.75] text-ink/75 md:text-base">
              My work lives where machine learning meets software craft — computer vision with Python and OpenCV, problem solving in C++ and data structures, and full-stack interfaces that put models into people's hands. I build in the open and learn by shipping.
            </FadeUp>

            <FadeUp as="ul" stagger={0.06} className="mt-14 border-t border-ink/80" start="top 85%">
              {site.interests.map((it, i) => (
                <li key={it} className="group flex items-baseline justify-between border-b border-ink/15 py-3.5 transition-[padding] duration-500 hover:pl-3">
                  <span className="font-display text-lg font-medium tracking-tight md:text-xl">{it}</span>
                  <span className="font-mono text-[11px] text-mute transition-colors group-hover:text-vermilion">0{i + 1}</span>
                </li>
              ))}
            </FadeUp>
          </div>
        </div>
      </section>

      <div className="border-y border-ink bg-paper py-5 font-display text-[clamp(1.6rem,3.4vw,3.2rem)] font-semibold uppercase tracking-[-0.03em]" aria-hidden>
        <Marquee items={["Artificial Intelligence", "Machine Learning", "Computer Vision", "Python + OpenCV", "C++ + DSA", "Full Stack", "Open Source"]} speed={55} />
      </div>
    </>
  );
}
