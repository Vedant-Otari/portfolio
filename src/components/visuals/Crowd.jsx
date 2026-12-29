import { useRef } from "react";
import { useScrollVariable } from "../../lib/motion";

const RINGS = 9;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const arriving = (rect, height) => (height - rect.top) / (height * 0.5 + rect.height * 0.5);

/** One dot for every `each` people, placed like the seeds of a sunflower. They open as you scroll. */
export default function Crowd({ count, each, children }) {
  const ref = useRef(null);
  useScrollVariable(ref, "--bloom", arriving);
  const total = Math.round(count / each);
  const rings = Array.from({ length: RINGS }, () => "");
  for (let i = 0; i < total; i += 1) {
    const radius = Math.sqrt(152 ** 2 + ((i + 0.5) / total) * (292 ** 2 - 152 ** 2));
    const angle = i * GOLDEN_ANGLE;
    rings[Math.floor((i / total) * RINGS)] += `M${Math.round(radius * Math.cos(angle))} ${Math.round(radius * Math.sin(angle))}h0`;
  }

  return (
    <div ref={ref} className="crowd">
      <svg viewBox="-310 -310 620 620" className="absolute inset-0 h-full w-full overflow-visible text-accent" aria-hidden="true">
        {rings.map((path, index) => (
          <path key={index} d={path} className="crowd-ring" style={{ "--ring": index }} fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={8 + index * 0.9} />
        ))}
      </svg>
      {children}
    </div>
  );
}
