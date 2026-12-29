import { useRef } from "react";
import { useReveal } from "../lib/motion";

/** Content that settles into place the first time it is seen. */
export default function Reveal({ as: Tag = "div", delay = 0, children, ...rest }) {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <Tag ref={ref} style={delay ? { "--delay": `${delay}s` } : undefined} {...rest}>
      {children}
    </Tag>
  );
}
