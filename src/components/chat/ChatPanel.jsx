import { useEffect, useRef, useState } from "react";
import { IoArrowForward, IoArrowUp, IoClose, IoRefresh } from "react-icons/io5";
import { profile } from "../../content/profile";
import Mark from "./Mark";
import Markdown from "./Markdown";
import { useChat } from "./useChat";

const firstName = profile.name.split(" ")[0];

export default function ChatPanel({ open, onClose, asked }) {
  const { messages, loading, left, send, reset } = useChat();
  const [draft, setDraft] = useState("");
  const panel = useRef(null);
  const input = useRef(null);
  const thread = useRef(null);

  useEffect(() => {
    if (asked) send(asked.question);
  }, [asked, send]);

  // Not on touch screens: the keyboard would cover the suggestions.
  useEffect(() => {
    if (!open) return;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    (touch ? panel : input).current.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const outside = (event) => !panel.current.contains(event.target) && onClose(false);
    const escape = (event) => event.key === "Escape" && onClose(true);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, onClose]);

  // A new question scrolls to the end. A new answer scrolls to its first line.
  useEffect(() => {
    const box = thread.current;
    const last = box.querySelector("[data-last]");
    if (!last) return;
    const answer = messages.at(-1)?.role === "assistant" && !loading;
    box.scrollTo({ top: answer ? last.offsetTop - 72 : box.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  // The box grows with the text, up to its max-height.
  useEffect(() => {
    const box = input.current;
    box.style.height = "auto";
    box.style.height = `${box.scrollHeight + 2}px`;
  }, [draft]);

  const submit = (event) => {
    event?.preventDefault();
    if (!draft.trim() || loading) return;
    send(draft);
    setDraft("");
  };
  const onKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
  };

  return (
    <section ref={panel} role="dialog" aria-label="AI assistant" tabIndex={-1} inert={!open} className={`chat-panel ${open ? "is-open" : ""}`}>
      <div className="flex items-center gap-3 border-b border-line py-3 pl-5 pr-3">
        <Mark thinking={loading} className="h-9 w-9" />
        <div className="min-w-0 flex-1">
          <h2 className="font-sans text-base font-semibold leading-tight tracking-normal">Ask about {firstName}</h2>
          <p className="text-sm leading-tight text-muted">AI assistant</p>
        </div>
        {messages.length > 0 && (
          <button type="button" onClick={reset} aria-label="Start a new chat" title="New chat" className="chat-icon">
            <IoRefresh aria-hidden="true" />
          </button>
        )}
        <button type="button" onClick={() => onClose(true)} aria-label="Close the assistant" className="chat-icon text-2xl">
          <IoClose aria-hidden="true" />
        </button>
      </div>

      <div ref={thread} data-lenis-prevent className="relative flex-1 overflow-y-auto overscroll-contain px-5 py-6" tabIndex={0} role="log" aria-label="Conversation">
        {messages.length === 0 && (
          <div className="flex min-h-full flex-col justify-end">
            <p className="display text-[2rem] leading-[1.1]">What would you like to know?</p>
            <p className="mt-3 text-base leading-relaxed text-muted">I can answer questions about {firstName}’s experience, skills and projects.</p>
            <ul className="mt-6 border-t border-line">
              {profile.questions.map((question) => (
                <li key={question}>
                  <button type="button" onClick={() => send(question)} className="group flex min-h-[52px] w-full items-center justify-between gap-4 border-b border-line text-left text-base">
                    {question}
                    <IoArrowForward aria-hidden="true" className="shrink-0 text-lg text-muted transition-transform duration-500 ease-silk group-hover:translate-x-1 group-hover:text-accent" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ol className="space-y-6">
          {messages.map(({ role, text, question, limit }, index) => (
            <li key={index} data-last={index === messages.length - 1 && !loading ? "" : undefined} className={`chat-message ${role === "user" ? "flex justify-end" : "flex items-start gap-3"}`}>
              {role === "user" ? (
                <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-[14px] rounded-br-[3px] bg-ink px-4 py-2.5 text-base leading-snug text-page">{text}</p>
              ) : (
                <>
                  <Mark className="mt-0.5 h-6 w-6" />
                  <div className="min-w-0 flex-1 text-base">
                    <span className="sr-only">Assistant: </span>
                    {role === "assistant" ? <Markdown text={text} /> : <Problem text={text} onRetry={limit ? null : () => send(question)} />}
                  </div>
                </>
              )}
            </li>
          ))}
          {loading && (
            <li data-last="" role="status" className="chat-message flex items-center gap-3 text-base text-muted">
              <Mark thinking className="h-6 w-6" />
              Thinking
            </li>
          )}
        </ol>
      </div>

      <form onSubmit={submit} className="border-t border-line p-3">
        <div className="chat-field">
          <label htmlFor="chat-question" className="sr-only">Your question</label>
          <textarea
            ref={input}
            id="chat-question"
            rows={1}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onKeyDown}
            maxLength={1000}
            placeholder="Ask a question"
          />
          <button type="submit" disabled={!draft.trim() || loading} aria-label="Send" className="chat-send">
            <IoArrowUp aria-hidden="true" />
          </button>
        </div>
        <p className="px-1 pt-2 text-[13px] text-muted" aria-live="polite">
          {left === null ? "AI answers can contain mistakes." : `${left} ${left === 1 ? "question" : "questions"} left today`}
        </p>
      </form>
    </section>
  );
}

function Problem({ text, onRetry }) {
  return (
    <>
      <p className="leading-relaxed">{text}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {onRetry && <button type="button" onClick={onRetry} className="chat-chip">Try again</button>}
        <a href={`mailto:${profile.email}`} className="chat-chip">Email {firstName}</a>
      </div>
    </>
  );
}
