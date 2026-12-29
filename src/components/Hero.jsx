import { useRef } from "react";
import portraitAvif from "../assets/portrait.avif";
import portrait from "../assets/portrait.webp";
import { profile } from "../content/profile";
import { resumeUrl } from "../lib/content";
import { useScrollVariable } from "../lib/motion";
import { goTo } from "../lib/scroll";
import Field from "./visuals/Field";

const leaving = (rect) => -rect.top / rect.height;

export default function Hero() {
  const section = useRef(null);
  useScrollVariable(section, "--leave", leaving, 0);

  return (
    <section ref={section} id="hero" className="relative flex min-h-[100svh] flex-col overflow-clip bg-page">
      <Field className="hero-field" />

      <div className="hero-portrait absolute">
        <picture>
          <source srcSet={portraitAvif} type="image/avif" />
          <img src={portrait} alt={profile.name} width="502" height="1058" fetchPriority="high" className="hero-lift h-full w-full object-cover" />
        </picture>
      </div>
      <div className="hero-shade absolute inset-0" />

      <div className="hero-text wrap relative flex flex-1 flex-col justify-end pb-8 pt-[88px] md:justify-center md:pb-4">
        <h1 className="hero-name">
          {profile.name.split(" ").map((word, index) => (
            <span key={word} className="-mt-[.16em] block overflow-hidden pb-[.12em] pr-[.1em] pt-[.16em]">
              <span className="hero-word block" style={{ "--delay": `${index * 0.09}s` }}>
                {index > 0 && " "}
                {word}
              </span>
            </span>
          ))}
        </h1>
        <p className="hero-rise mt-3 hero-line text-xl leading-snug md:text-2xl" style={{ "--delay": ".15s" }}>
          {profile.headline}
        </p>
        <div className="hero-rise mt-8 flex flex-wrap items-center gap-3" style={{ "--delay": ".25s" }}>
          <a href="#projects" onClick={goTo("projects")} className="btn btn-solid">
            View work
          </a>
          <a href={resumeUrl} target="_blank" rel="noreferrer" className="btn btn-line">
            Résumé
          </a>
        </div>
      </div>

      <dl className="hero-facts hero-rise wrap relative hidden shrink-0 grid-cols-[repeat(3,auto)] justify-start gap-x-8 pb-9 md:grid lg:gap-x-14" style={{ "--delay": ".35s" }}>
        {profile.facts.map(([label, value]) => (
          <div key={label} className="border-t border-line pt-4">
            <dt className="text-[15px] text-muted">{label}</dt>
            <dd className="mt-1 text-base">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
