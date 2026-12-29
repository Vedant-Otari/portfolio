import { experience } from "../content/experience";
import { profile } from "../content/profile";
import { askAssistant } from "./chat/ask";
import Reveal from "./Reveal";

export default function Experience() {
  return (
    <section id="experience" className="bg-tint">
      <div className="wrap py-24 md:py-36">
        <Reveal as="h2" className="title">Experience and education</Reveal>
        <ol className="mt-12 border-b border-line md:mt-16">
          {experience.map(({ when, what, where, href, note }, index) => (
            <Reveal
              as="li"
              key={what}
              delay={index * 0.08}
              className="grid gap-x-16 gap-y-2 border-t border-line py-8 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] md:py-10"
            >
              <p className="text-lg text-muted md:pt-1.5">{when}</p>
              <div>
                <h3 className="text-[1.75rem] leading-tight md:text-4xl">{what}</h3>
                <p className="mt-2 text-lg">
                  {href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="link inline-block">{where}</a>
                  ) : (
                    where
                  )}
                </p>
                {note && <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-muted">{note}</p>}
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal className="mt-20 grid gap-x-16 gap-y-7 md:mt-28 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
          <h3 className="text-3xl leading-tight">Ask the AI assistant</h3>
          <div className="flex flex-wrap gap-3">
            {profile.questions.map((question) => (
              <button key={question} type="button" onClick={() => askAssistant(question)} className="btn btn-line">
                {question}
              </button>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
