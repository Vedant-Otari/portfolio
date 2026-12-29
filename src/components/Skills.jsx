import { createElement, useState } from "react";
import { projects } from "../content/projects";
import { skillGroups } from "../content/skills";
import Reveal from "./Reveal";
import { iconOf } from "./skillIcons";

const NONE = { row: null, column: null };

/** Every skill against every project, so each claim has its evidence beside it. */
export default function Skills() {
  const [focus, setFocus] = useState(NONE);

  return (
    <section id="skills" className="bg-panel">
      <div className="wrap pb-24 md:pb-36">
        <Reveal className="grid gap-x-16 gap-y-5 border-t border-line pt-16 md:pt-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <h2 className="title">Skills, and where I’ve used them</h2>
          <p className="max-w-[44ch] text-lg leading-relaxed text-muted">Each mark is a project from this page that runs on that technology.</p>
        </Reveal>

        {/* With many projects, the table scrolls sideways on small screens. */}
        <Reveal delay={0.1} className="relative mt-12 overflow-x-auto md:mt-16 md:overflow-visible">
          <table
            className="w-full table-fixed border-collapse text-left"
            style={{ minWidth: `${116 + projects.length * 36}px` }}
            onMouseLeave={() => setFocus(NONE)}
          >
            <colgroup>
              <col className="w-[34%] md:w-[28%]" />
              {projects.map((project) => <col key={project.name} />)}
            </colgroup>
            <thead>
              <tr>
                <td />
                {projects.map((project, column) => (
                  <th
                    key={project.name}
                    scope="col"
                    className={`h-[104px] pb-4 align-bottom text-[15px] font-medium transition-colors duration-300 md:h-auto md:text-center md:text-base ${
                      focus.column === null || focus.column === column ? "" : "text-muted"
                    }`}
                  >
                    <span className="mx-auto block rotate-180 [writing-mode:vertical-rl] md:rotate-0 md:[writing-mode:horizontal-tb]">{project.short}</span>
                  </th>
                ))}
              </tr>
            </thead>
            {skillGroups.map(({ group, skills }) => (
              <tbody key={group}>
                <tr>
                  <th scope="rowgroup" colSpan={projects.length + 1} className="display border-b border-ink/50 pb-3 pt-8 text-2xl">
                    {group}
                  </th>
                </tr>
                {skills.map((skill) => (
                  <tr key={skill} className={`border-b border-line transition-colors duration-300 ${focus.row === skill ? "bg-tint" : ""}`}>
                    <th scope="row" className="h-[52px] font-medium" onMouseEnter={() => setFocus({ row: skill, column: null })}>
                      <span className="flex items-center gap-3 text-[15px] leading-tight md:text-lg">
                        {createElement(iconOf(skill), { "aria-hidden": true, className: "hidden shrink-0 text-xl text-muted sm:block" })}
                        {skill}
                      </span>
                    </th>
                    {projects.map((project, column) => {
                      const used = project.skills.includes(skill);
                      const lit = focus.row === skill || focus.column === column;
                      return (
                        <td key={project.name} className="p-0" onMouseEnter={() => setFocus({ row: skill, column })}>
                          <span className="flex h-[52px] items-center justify-center">
                            <span
                              aria-hidden="true"
                              className={`block transition-transform duration-500 ease-silk ${
                                used ? `h-3.5 w-3.5 rounded-[3px] bg-accent ${lit ? "scale-150" : ""}` : "h-1 w-1 rounded-full bg-ink/25"
                              }`}
                            />
                            <span className="sr-only">{used ? "Used" : "Not used"}</span>
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </Reveal>
      </div>
    </section>
  );
}
