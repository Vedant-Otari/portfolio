import { useRef, useState } from "react";
import { projects } from "../content/projects";
import { countWord, imageUrl } from "../lib/content";
import { useScrollVariable } from "../lib/motion";
import ProjectDetail from "./ProjectDetail.jsx";
import Reveal from "./Reveal";
import Stack from "./visuals/Stack";

const work = projects.filter((project) => project.layers);
const earlier = projects.filter((project) => !project.layers);

export default function Projects() {
  const [selected, setSelected] = useState(null);

  return (
    <section id="projects">
      {work.length > 0 && (
        <div className="bg-tint pt-24 md:pt-36">
          <div className="wrap">
            <Reveal className="grid gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
              <h2 className="title">Selected work</h2>
              <p className="max-w-[44ch] text-lg leading-relaxed text-muted">
                {countWord(work.length)} {work.length === 1 ? "product" : "products"} I’ve worked on at Mobifilia, each shown as the layers it is built from.
              </p>
            </Reveal>
            <div className="mt-14 md:mt-20">
              {work.map((project, index) => (
                <Product key={project.name} project={project} index={index} onOpen={() => setSelected(project)} />
              ))}
            </div>
          </div>
        </div>
      )}

      {earlier.length > 0 && (
        <div className="bg-panel py-24 md:py-36">
          <div className="wrap">
            <Reveal as="h2" className="title">Earlier projects</Reveal>
            <div className="mt-12 grid gap-x-12 gap-y-16 md:mt-16 md:grid-cols-2">
              {earlier.map((project, index) => (
                <Earlier key={project.name} project={project} delay={(index % 2) * 0.1} onOpen={() => setSelected(project)} />
              ))}
            </div>
          </div>
        </div>
      )}

      <ProjectDetail project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

const approaching = (rect, height) => (height * 0.72 - rect.top) / (height * 0.17 + rect.height * 0.5);

/** One product. Its layers come apart as it reaches the middle of the screen. */
function Product({ project, index, onOpen }) {
  const article = useRef(null);
  useScrollVariable(article, "--open", approaching);

  return (
    <article
      ref={article}
      className="grid items-center gap-x-16 gap-y-12 border-t border-line py-16 md:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <Reveal>
        <h3 className="text-[clamp(2.1rem,3.5vw,3.25rem)] leading-[1.08]">{project.name}</h3>
        <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-muted">{project.summary}</p>
        <button type="button" onClick={onOpen} className="btn btn-line mt-9">
          View details
          <span className="sr-only"> of {project.name}</span>
        </button>
      </Reveal>
      <div className="mx-auto w-full max-w-[min(41rem,max(100svh,27rem))] lg:mr-0">
        <Stack id={`stack-${index}`} layers={project.layers} />
      </div>
    </article>
  );
}

/** One screenshot. Without an image, a plain tile stands in for it. */
function Earlier({ project, delay, onOpen }) {
  return (
    <Reveal as="article" delay={delay}>
      <button type="button" onClick={onOpen} className="group block w-full text-left">
        <span className="block aspect-video overflow-hidden rounded-[3px] border border-line bg-tint">
          {project.image && (
            <img
              src={imageUrl(project.image)}
              alt=""
              loading="lazy"
              decoding="async"
              width="1280"
              height="720"
              className="h-full w-full object-cover transition-transform duration-[1.4s] ease-silk group-hover:scale-[1.035]"
            />
          )}
        </span>
        <span className="mt-6 flex items-baseline justify-between gap-6">
          <span role="heading" aria-level="3" className="display text-3xl md:text-4xl">{project.name}</span>
          <span className="shrink-0 text-base text-muted">{project.purpose}</span>
        </span>
        <span className="mt-2 block text-lg leading-relaxed text-muted">{project.summary}</span>
        <span className="mt-3 block text-base">{project.tech.join(", ")}</span>
      </button>
    </Reveal>
  );
}
