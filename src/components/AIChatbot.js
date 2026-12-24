import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BsRobot } from "react-icons/bs";
import { IoIosClose, IoIosSend } from "react-icons/io";

const CHAT_API_URL =
  process.env.REACT_APP_CHAT_API_URL;


const renderInlineMarkdown = (text) => {
  const tokenPattern = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|\x60[^\x60]+\x60|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  return text.split(tokenPattern).filter(Boolean).map((token, index) => {
    if ((token.startsWith("**") && token.endsWith("**")) || (token.startsWith("__") && token.endsWith("__"))) {
      return <strong key={index} className="font-semibold">{token.slice(2, -2)}</strong>;
    }
    if ((token.startsWith("*") && token.endsWith("*")) || (token.startsWith("_") && token.endsWith("_"))) {
      return <em key={index}>{token.slice(1, -1)}</em>;
    }
    if (token.startsWith("`") && token.endsWith("`")) {
      return <code key={index} className="rounded bg-gray-100 px-1 py-0.5 font-mono text-[0.9em]">{token.slice(1, -1)}</code>;
    }
    const link = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) {
      return <a key={index} href={link[2]} target="_blank" rel="noopener noreferrer" className="text-tertiary underline underline-offset-2 break-all">{link[1]}</a>;
    }
    return token;
  });
};

function FormattedMessage({ text }) {
  const lines = String(text || "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let paragraph = [];
  let listItems = [];
  let listType = null;
  let codeLines = [];
  let inCode = false;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push(<p key={blocks.length} className="mb-2 last:mb-0">{renderInlineMarkdown(paragraph.join(" ").trim())}</p>);
    paragraph = [];
  };
  const flushList = () => {
    if (!listItems.length) return;
    const Tag = listType === "ol" ? "ol" : "ul";
    blocks.push(
      <Tag key={blocks.length} className={`my-2 space-y-1 pl-5 ${listType === "ol" ? "list-decimal" : "list-disc"}`}>
        {listItems.map((item, index) => <li key={index} className="pl-0.5">{renderInlineMarkdown(item)}</li>)}
      </Tag>
    );
    listItems = [];
    listType = null;
  };

  lines.forEach((line) => {
    if (line.trim().startsWith("```")) {
      flushParagraph();
      flushList();
      if (inCode) {
        blocks.push(<pre key={blocks.length} className="my-2 overflow-x-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100"><code>{codeLines.join("\n")}</code></pre>);
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }
      return;
    }
    if (inCode) {
      codeLines.push(line);
      return;
    }
    const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (unordered || ordered) {
      flushParagraph();
      const nextType = ordered ? "ol" : "ul";
      if (listType && listType !== nextType) flushList();
      listType = nextType;
      listItems.push((unordered || ordered)[1]);
      return;
    }
    flushList();
    if (!line.trim()) {
      flushParagraph();
      return;
    }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      const level = heading[1].length;
      const Tag = level === 1 ? "h3" : level === 2 ? "h4" : "h5";
      blocks.push(<Tag key={blocks.length} className="mb-1 mt-2 font-semibold leading-snug">{renderInlineMarkdown(heading[2])}</Tag>);
      return;
    }
    if (line.startsWith("> ")) {
      flushParagraph();
      blocks.push(<blockquote key={blocks.length} className="my-2 border-l-2 border-tertiary/50 pl-3 italic text-gray-600">{renderInlineMarkdown(line.slice(2))}</blockquote>);
      return;
    }
    paragraph.push(line.trim());
  });

  if (inCode) {
    blocks.push(<pre key={blocks.length} className="my-2 overflow-x-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100"><code>{codeLines.join("\n")}</code></pre>);
  }
  flushList();
  flushParagraph();
  return <div className="break-words leading-relaxed [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{blocks}</div>;
}

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! Ask me about my experience, skills, or projects.",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [messagesLeft, setMessagesLeft] = useState(null);
  const chatbotRef = useRef(null);
  const inputRef = useRef(null);
  const messagesRef = useRef(null);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsidePointer = (event) => {
      if (!chatbotRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
    };
  }, [isOpen]);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = async (event, suggestedQuestion) => {
    event?.preventDefault();
    const trimmedQuestion = (suggestedQuestion || question).trim();
    if (!trimmedQuestion || isLoading) return;

    const history = messages
      .slice(1)
      .map(({ role, text }) => ({ role, content: text }));

    setMessages((current) => [
      ...current,
      { role: "user", text: trimmedQuestion },
    ]);
    setQuestion("");
    setIsLoading(true);

    try {
      if (!CHAT_API_URL) {
        throw new Error("The chat assistant is unavailable right now. Please try again later.");
      }

      const response = await fetch(`${CHAT_API_URL.replace(/\/$/, "")}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmedQuestion, history }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 429 && data.resetAt) {
          const resetTime = new Date(data.resetAt).toLocaleTimeString([], {
            hour: "numeric", minute: "2-digit",
          });
          setMessagesLeft(0);
          throw new Error(`You've reached today's chat limit. It resets at ${resetTime} your local time.`);
        }
        throw new Error(data.error || "The assistant could not answer just now.");
      }

      if (Number.isInteger(data.remaining)) setMessagesLeft(data.remaining);
      setMessages((current) => [
        ...current,
        { role: "assistant", text: data.reply },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: error.message || "I couldn't reach the assistant. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div ref={chatbotRef} className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 30, mass: 0.7 }}
            style={{ transformOrigin: "bottom right" }}
            aria-label="AI chatbot"
            className="flex h-[min(70vh,32rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between bg-secondary px-4 py-3 text-white">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-tertiary">
                  <BsRobot aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-semibold leading-tight">AI Assistant</h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
                className="rounded-full p-2 text-xl transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white"
              >
                <IoIosClose aria-hidden="true" />
              </button>
            </header>

            <div
              ref={messagesRef}
              aria-live="polite"
              className="flex-1 space-y-3 overflow-y-auto bg-gray-50 p-4"
            >
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                      message.role === "user"
                        ? "whitespace-pre-wrap rounded-br-md bg-tertiary text-white"
                        : "rounded-bl-md bg-white text-secondary shadow-sm"
                    }`}
                  >
                    {message.role === "assistant" ? (
                      <FormattedMessage text={message.text} />
                    ) : (
                      message.text
                    )}
                  </div>
                </div>
              ))}

              {messages.length === 1 && !isLoading && (
                <div className="flex flex-wrap gap-2" aria-label="Suggested questions">
                  {["What are your skills?", "Tell me about your projects", "What is your experience?"]
                    .map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => handleSubmit(null, suggestion)}
                        className="rounded-full border border-tertiary/30 bg-white px-3 py-1.5 text-left text-xs text-secondary transition hover:border-tertiary hover:bg-tertiary/5 focus:outline-none focus:ring-2 focus:ring-tertiary/30"
                      >
                        {suggestion}
                      </button>
                    ))}
                </div>
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div
                    role="status"
                    aria-label="AI is thinking"
                    className="flex items-center gap-2 rounded-2xl rounded-bl-md bg-white px-4 py-3 text-sm text-gray-500 shadow-sm"
                  >
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        animate={{ opacity: [0.35, 1, 0.35] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: dot * 0.15 }}
                        className="h-1.5 w-1.5 rounded-full bg-tertiary"
                      />
                    ))}
                    <span>Thinking…</span>
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-gray-200 bg-white p-3"
            >
              {messagesLeft !== null && (
                <span className="sr-only" aria-live="polite">
                  {messagesLeft} messages left today
                </span>
              )}
              <label htmlFor="chatbot-question" className="sr-only">
                Ask the AI assistant
              </label>
              <input
                ref={inputRef}
                id="chatbot-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                maxLength={1000}
                placeholder="Ask a question..."
                disabled={isLoading}
                className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-2.5 text-sm text-secondary outline-none transition placeholder:text-gray-400 focus:border-tertiary focus:ring-2 focus:ring-tertiary/20 disabled:bg-gray-100"
              />
              <button
                type="submit"
                disabled={!question.trim() || isLoading}
                aria-label="Send question"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tertiary text-lg text-white transition hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-tertiary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <IoIosSend aria-hidden="true" />
              </button>
            </form>
            {messagesLeft !== null && (
              <p className="border-t border-gray-100 bg-white px-4 pb-2 text-right text-xs text-gray-500" aria-hidden="true">
                {messagesLeft} {messagesLeft === 1 ? "message" : "messages"} left today
              </p>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label={isOpen ? "Close chatbot" : "Open chatbot"}
        aria-expanded={isOpen}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-tertiary text-2xl text-white shadow-xl transition hover:bg-secondary focus:outline-none focus:ring-4 focus:ring-tertiary/30"
      >
        {isOpen ? <IoIosClose aria-hidden="true" /> : <BsRobot aria-hidden="true" />}
      </motion.button>
    </div>
  );
}
