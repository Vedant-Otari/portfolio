import { profile } from "../content/profile";
import Reveal from "./Reveal";
import Crowd from "./visuals/Crowd";

const { count, caption } = profile.users;
const each = count > 60000 ? 1000 : 100;
const format = (number) => number.toLocaleString("en-US");

export default function About() {
  return (
    <section id="about" className="relative overflow-clip bg-panel">
      <div className="wrap grid items-center gap-x-16 gap-y-20 py-24 md:py-36 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h2 className="sr-only">Profile</h2>
          <Reveal as="p" className="display text-[clamp(2rem,3.7vw,3.4rem)] leading-[1.14]">
            {profile.statement}
          </Reveal>
          <Reveal delay={0.12} className="mt-10 grid gap-x-12 gap-y-5 text-lg leading-relaxed text-muted md:grid-cols-2">
            {profile.bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </Reveal>
        </div>

        <figure>
          <Crowd count={count} each={each}>
            <p className="crowd-text">
              <span className="crowd-count display">{format(count)}+</span>
              <span className="crowd-caption">{caption}</span>
            </p>
          </Crowd>
          <figcaption className="mt-6 text-center text-[15px] text-muted">Each dot stands for {format(each)} users</figcaption>
        </figure>
      </div>
    </section>
  );
}
