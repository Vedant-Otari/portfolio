import { useEffect, useRef } from "react";
import { IoClose } from "react-icons/io5";
import { lockScroll, unlockScroll } from "../lib/scroll";

/** A side sheet. The native dialog handles focus, Escape and the backdrop. */
export default function ProjectDetail({ project, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!project) return undefined;
    const dialog = ref.current;
    dialog.showModal();
    dialog.scrollTop = 0;
    lockScroll();
    return () => {
      dialog.close();
      unlockScroll();
    };
  }, [project]);

  return (
    <dialog
      ref={ref}
      data-lenis-prevent
      aria-labelledby="project-title"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="sheet"
    >
      {project && (
        <div className="min-h-full px-6 py-8 md:px-12 md:py-12">
          <header className="flex items-start justify-between gap-6">
            <div>
              <p className="text-base text-muted">{project.purpose}</p>
              <h2 id="project-title" className="mt-2 text-4xl leading-[1.08] md:text-5xl">{project.name}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 -mt-2 flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-2xl transition-colors duration-300 hover:bg-ink/10"
            >
              <IoClose aria-hidden="true" />
            </button>
          </header>
          <ul className="mt-10 border-t border-line text-lg leading-relaxed">
            {project.description.map((point) => (
              <li key={point} className="border-b border-line py-4">{point}</li>
            ))}
          </ul>
          <h3 className="mt-10 text-2xl">Technologies</h3>
          <p className="mt-2 text-lg leading-relaxed text-muted">{project.tech.join(", ")}</p>
        </div>
      )}
    </dialog>
  );
}
