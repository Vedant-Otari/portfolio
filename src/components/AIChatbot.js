import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BsRobot } from "react-icons/bs";
import { IoIosClose, IoIosSend } from "react-icons/io";

const CHAT_API_URL =
  process.env.REACT_APP_CHAT_API_URL;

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
            initial={{
              opacity: 0,
              y: 28,
              scale: 0.78,
              rotate: 2,
              filter: "blur(10px)",
              clipPath: "circle(0% at 95% 95%)",
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              rotate: 0,
              filter: "blur(0px)",
              clipPath: "circle(150% at 95% 95%)",
            }}
            exit={{
              opacity: 0,
              y: 20,
              scale: 0.82,
              rotate: -2,
              filter: "blur(8px)",
              clipPath: "circle(0% at 95% 95%)",
            }}
            transition={{ type: "spring", stiffness: 240, damping: 24, mass: 0.8 }}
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
                  <p
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-5 ${
                      message.role === "user"
                        ? "rounded-br-md bg-tertiary text-white"
                        : "rounded-bl-md bg-white text-secondary shadow-sm"
                    }`}
                  >
                    {message.text}
                  </p>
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
                    aria-label="AI is typing"
                    className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm"
                  >
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        animate={{ opacity: [0.35, 1, 0.35] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: dot * 0.15 }}
                        className="h-1.5 w-1.5 rounded-full bg-tertiary"
                      />
                    ))}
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
