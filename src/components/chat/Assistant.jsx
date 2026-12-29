import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ASK_EVENT } from "./ask";
import Mark from "./Mark";

const loadPanel = () => import("./ChatPanel");
const ChatPanel = lazy(loadPanel);

/** The button in the corner. The chat itself loads when it is first needed. */
export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [asked, setAsked] = useState(null);
  const launcher = useRef(null);

  const show = useCallback(() => {
    setLoaded(true);
    setOpen(true);
  }, []);
  const close = useCallback((returnFocus) => {
    setOpen(false);
    if (returnFocus) requestAnimationFrame(() => launcher.current?.focus());
  }, []);

  useEffect(() => {
    const ask = ({ detail }) => {
      show();
      setAsked({ question: detail });
    };
    window.addEventListener(ASK_EVENT, ask);
    return () => window.removeEventListener(ASK_EVENT, ask);
  }, [show]);

  return (
    <>
      <button
        ref={launcher}
        type="button"
        onClick={show}
        onPointerEnter={loadPanel}
        aria-expanded={open}
        inert={open}
        aria-label="Ask AI: open the assistant"
        className={`chat-launcher ${open ? "is-hidden" : ""}`}
      >
        <Mark />
        <span className="hidden lg:inline">Ask AI</span>
      </button>
      {loaded && (
        <Suspense fallback={null}>
          <ChatPanel open={open} onClose={close} asked={asked} />
        </Suspense>
      )}
    </>
  );
}
