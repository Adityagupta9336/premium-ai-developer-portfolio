import { lazy, Suspense, useLayoutEffect, useRef } from "react";
import { site } from "@/config/site";
import { gsap, SplitText, onIntroDone, prefersReducedMotion } from "@/lib/gsap";
import { InstagramIcon, LinkedInIcon, SocialLink } from "@/components/ui/SocialLink";
import { scrollToTarget } from "@/lib/lenis";

const NeuralField = lazy(() => import("@/components/three/NeuralField"));

/** Each letter lives in its own mask so it can rise independently. */
function Word({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className} aria-hidden>
      {text.split("").map((c, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.07em] -mb-[0.07em] align-bottom">
          <span className="h-letter inline-block will-change-transform">{c}</span>
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    let split: SplitText | undefined;
    let off = () => {};
    let play = () => {};
    const ctx = gsap.context(() => {
      gsap.set(".h-letter", { yPercent: 115 });
      gsap.set(".h-sun", { scale: 0 });
      gsap.set(".h-canvas", { opacity: 0 });
      gsap.set(".h-fade", { opacity: 0, y: 18 });
      gsap.set(".h-rule", { scaleX: 0, transformOrigin: "left" });
      split = SplitText.create(".h-headline", { type: "lines", mask: "lines" });
      gsap.set(split.lines, { yPercent: 115 });

      play = () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(".h-sun", { scale: 1, duration: 2, ease: "expo.inOut" }, 0)
          .to(".h-canvas", { opacity: 1, duration: 2 }, 0.4)
          .to(".h-letter", { yPercent: 0, duration: 1.5, stagger: 0.05 }, 0.15)
          .to(".h-rule", { scaleX: 1, duration: 1.8, ease: "expo.inOut" }, 0.5)
          .to(split!.lines, { yPercent: 0, duration: 1.3, stagger: 0.1 }, 0.8)
          .to(".h-fade", { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 1);
      };

      // scroll: name halves drift apart, sun lifts away
      const st = { trigger: el, start: "top top", end: "bottom top", scrub: true };
      gsap.to(".h-line-a", { xPercent: -10, ease: "none", scrollTrigger: st });
      gsap.to(".h-line-b", { xPercent: 10, ease: "none", scrollTrigger: st });
      gsap.to(".h-sun", { yPercent: -30, ease: "none", scrollTrigger: st });
    }, el);
    // Run the choreography inside the hero's own context so selectors stay scoped to it
    off = onIntroDone(() => ctx.add(play));
    return () => {
      off();
      ctx.revert();
      split?.revert();
    };
  }, []);

  return (
    <section id="top" ref={root} className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden px-5 pb-8 pt-24 md:px-10 md:pt-28">
      {/* visual composition */}
      <div className="h-sun pointer-events-none absolute right-[-12vw] top-[14vh] aspect-square w-[68vw] rounded-full bg-vermilion md:right-[6vw] md:top-[10vh] md:w-[31vw]" aria-hidden />
      <div className="h-canvas pointer-events-none absolute right-[-18%] top-[6%] h-[64%] w-[100%] md:right-0 md:top-[2%] md:h-[82%] md:w-[66%]">
        <Suspense fallback={null}>
          <NeuralField className="h-full w-full" />
        </Suspense>
      </div>

      {/* top meta */}
      <div className="relative z-10 flex items-start justify-between">
        <p className="h-fade max-w-[22ch] font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em]">
          {site.roles.join(" / ")}
        </p>
        <p className="h-fade vertical absolute right-0 top-20 hidden font-jp text-sm font-light tracking-[0.5em] md:block" aria-hidden>
          人工知能 · 機械学習 · コンピュータビジョン
        </p>
      </div>

      {/* name */}
      <h1 className="relative z-10 my-8 font-display text-[22vw] md:text-[clamp(4rem,18vw,20rem)] font-bold uppercase leading-[0.82] tracking-[-0.06em]" aria-label={site.name}>
        <span className="h-line-a block">
          <Word text="ADITYA" />
        </span>
        <span className="h-line-b ml-[6vw] block md:ml-[14vw]">
          <Word text="GUPTA" />
          <span className="h-fade ml-[0.12em] inline-block align-top font-serif text-[0.14em] font-normal normal-case italic leading-none tracking-normal" aria-hidden>
            ®&nbsp;AI/ML
          </span>
        </span>
      </h1>

      {/* bottom editorial row */}
      <div className="relative z-10">
        <div className="h-rule mb-6 h-px w-full bg-ink" />
        <div className="grid grid-cols-12 gap-y-8 md:gap-x-6">
          <p className="h-headline col-span-12 font-serif text-[clamp(2rem,3.7vw,3.9rem)] leading-[1.05] tracking-[-0.02em] md:col-span-6">
            Building <em>Intelligent</em> Digital Experiences.
          </p>
          <div className="col-span-9 md:col-span-4 md:col-start-8">
            <p className="h-fade max-w-[38ch] text-[15px] leading-relaxed md:text-base">{site.intro}</p>
            <div className="h-fade mt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5 font-mono text-[11px] uppercase tracking-[0.14em]">
              <SocialLink href={site.githubUrl} label="GitHub" />
              <SocialLink href={site.linkedin} label="LinkedIn" icon={<LinkedInIcon className="h-3.5 w-3.5" />} />
              <SocialLink href={site.instagram} label="Instagram" icon={<InstagramIcon className="h-3.5 w-3.5" />} />
            </div>
          </div>
          <button
            onClick={() => scrollToTarget("#about")}
            className="h-fade col-span-3 flex items-end justify-end gap-3 justify-self-end font-mono text-[10px] uppercase tracking-[0.2em] md:col-span-1"
            aria-label="Scroll to About section"
          >
            <span className="vertical">Scroll</span>
            <span className="relative block h-16 w-px overflow-hidden bg-ink/20">
              <span className="scroll-line absolute inset-0 bg-ink" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
