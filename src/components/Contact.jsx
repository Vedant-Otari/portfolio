import { useState } from "react";
import { version } from "../../package.json";
import { profile } from "../content/profile";
import { resumeUrl } from "../lib/content";
import Reveal from "./Reveal";
import Field from "./visuals/Field";

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <footer id="contact" className="relative flex min-h-[100svh] flex-col overflow-clip bg-page">
      <Field className="contact-field" />
      <div className="wrap relative flex flex-1 flex-col justify-center pb-16 pt-32">
        <Reveal>
          <h2 className="title">Contact</h2>
          <p className="mt-5 max-w-[42ch] text-lg leading-relaxed md:text-xl">{profile.contactNote}</p>
        </Reveal>
        <Reveal delay={0.1} className="mt-12 md:mt-16">
          <a href={`mailto:${profile.email}`} className="display link inline-block max-w-full text-[clamp(1.2rem,5.4vw,5rem)] leading-[1.15]">
            {profile.email}
          </a>
          <div className="mt-10">
            <button type="button" onClick={copy} className="btn btn-solid min-w-[160px]">
              <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
            </button>
          </div>
        </Reveal>
      </div>
      <div className="wrap relative pb-24 sm:pb-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4 border-t border-line pt-5">
          <ul className="flex flex-wrap gap-x-9 gap-y-2">
            {[...profile.links, { label: "Résumé", href: resumeUrl }].map(({ label, href }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="inline-block py-2 text-base">
                  <span className="link">{label}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="text-[15px] sm:pr-36">Version {version}</p>
        </div>
      </div>
    </footer>
  );
}
