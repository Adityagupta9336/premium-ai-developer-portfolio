import { useEffect, useState, type ReactNode } from "react";
import { site } from "@/config/site";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { FadeUp } from "@/components/ui/FadeUp";
import { Magnetic } from "@/components/ui/Magnetic";
import { InstagramIcon, LinkedInIcon } from "@/components/ui/SocialLink";
import { scrollToTarget } from "@/lib/lenis";

function Row({ label, value, href, download, note, icon }: { label: string; value: ReactNode; href?: string; download?: boolean; note?: string; icon?: ReactNode }) {
  const inner = (
    <>
      <span className="col-start-1 row-start-1 inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] md:col-span-3">
        {icon && <span className="transition-transform duration-300 group-hover:scale-110 group-hover:text-vermilion">{icon}</span>}
        {label}
      </span>
      <span className="col-span-2 font-display text-[clamp(1.3rem,2.8vw,2.6rem)] font-medium leading-tight tracking-[-0.03em] break-words md:col-span-8 md:col-start-4 md:row-start-1">
        {value}
        {note && <span className="ml-3 align-middle font-mono text-[10px] uppercase tracking-widest opacity-60">{note}</span>}
      </span>
      <span className="col-start-2 row-start-1 justify-self-end font-mono text-2xl transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 md:col-span-1 md:col-start-12">{href ? "↗" : "—"}</span>
    </>
  );
  const base = "group grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-2 border-b border-ink/20 px-2 py-6 md:grid-cols-12 md:px-4 md:py-8";
  return (
    <li>
      {href ? (
        <a
          href={href}
          {...(download ? { download: true } : href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
          className={`${base} transition-colors duration-500 hover:bg-ink hover:text-paper`}
        >
          {inner}
        </a>
      ) : (
        <div className={`${base} text-mute`}>{inner}</div>
      )}
    </li>
  );
}

export function Contact() {
  const [resume, setResume] = useState<boolean>(Boolean(site.resumeUrl));

  useEffect(() => {
    if (site.resumeUrl) return;
    const ctrl = new AbortController();
    fetch(site.defaultResumePath, { method: "HEAD", signal: ctrl.signal })
      .then((r) => setResume(r.ok && !(r.headers.get("content-type") ?? "").includes("text/html")))
      .catch(() => setResume(false));
    return () => ctrl.abort();
  }, []);

  const primary = site.email ? `mailto:${site.email}` : site.githubUrl;

  return (
    <section id="contact" className="relative overflow-hidden px-5 pb-10 pt-32 md:px-10 md:pt-52">
      <div className="mb-6 flex items-baseline justify-between border-t border-ink/80 pt-4 font-mono text-[11px] uppercase tracking-[0.16em]">
        <span>(06) &nbsp; Contact</span>
        <span className="font-jp tracking-[0.3em] normal-case">連絡</span>
      </div>

      <div className="relative">
        <SplitHeading as="h2" className="max-w-[14ch] font-display text-[clamp(3rem,10.5vw,12rem)] font-bold leading-[1] tracking-[-0.06em]">
          Have an interesting idea? <em className="font-serif font-normal italic text-vermilion">Let's build it.</em>
        </SplitHeading>

        <div className="mt-12 md:absolute md:bottom-4 md:right-0 md:mt-0">
          <Magnetic strength={0.35}>
            <a
              href={primary}
              {...(site.email ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              data-cursor="Hello"
              className="grid h-36 w-36 place-items-center rounded-full bg-vermilion text-center font-mono text-[11px] uppercase tracking-[0.16em] text-paper transition-transform duration-500 hover:scale-105 md:h-48 md:w-48"
            >
              Say hello
              <br />→
            </a>
          </Magnetic>
        </div>
      </div>

      <FadeUp as="ul" className="mt-24 border-t border-ink/80 md:mt-36" stagger={0.08}>
        <Row
          label="Email"
          value={site.email || "Reach me via GitHub"}
          href={site.email ? `mailto:${site.email}` : site.githubUrl}
          note={site.email ? undefined : "email on request"}
        />
        <Row label="GitHub" value={`@${site.githubUser}`} href={site.githubUrl} />
        <Row
          label="LinkedIn"
          value={site.linkedin ? "Connect on LinkedIn" : "Profile link coming soon"}
          href={site.linkedin || undefined}
          icon={<LinkedInIcon className="h-4 w-4" />}
        />
        <Row
          label="Instagram"
          value="@_adiigupta07"
          href={site.instagram || undefined}
          icon={<InstagramIcon className="h-4 w-4" />}
        />
        <Row
          label="Resume"
          value={resume ? "Download résumé (PDF)" : "Résumé coming soon"}
          href={resume ? site.resumeUrl || site.defaultResumePath : undefined}
          download={resume && !site.resumeUrl}
        />
      </FadeUp>

      <footer className="relative mt-28 md:mt-40">
        <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.16em]">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <div className="flex items-center gap-4">
            <a
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Aditya Gupta on LinkedIn (opens in a new tab)"
              className="group inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/25 transition-all duration-300 hover:-translate-y-0.5 hover:border-vermilion hover:bg-vermilion hover:text-paper"
            >
              <LinkedInIcon className="h-4 w-4 transition-transform duration-300 group-hover:scale-105" />
            </a>
            <a
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Aditya Gupta on Instagram (opens in a new tab)"
              className="group inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/25 transition-all duration-300 hover:-translate-y-0.5 hover:border-vermilion hover:bg-vermilion hover:text-paper"
            >
              <InstagramIcon className="h-4 w-4 transition-transform duration-300 group-hover:scale-105" />
            </a>
          </div>
          <span className="text-mute">Designed &amp; built with React · GSAP · Three.js · Lenis</span>
          <button onClick={() => scrollToTarget(0)} className="border-b border-ink pb-0.5 transition-colors hover:border-vermilion hover:text-vermilion">
            Back to top ↑
          </button>
        </div>
        <p className="pointer-events-none -mb-[2.2vw] mt-10 select-none whitespace-nowrap text-center font-display text-[17.5vw] font-bold uppercase leading-[0.8] tracking-[-0.07em] text-ink/[0.06]" aria-hidden>
          Aditya Gupta
        </p>
      </footer>
    </section>
  );
}
