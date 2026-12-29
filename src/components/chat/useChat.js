import { useCallback, useRef, useState } from "react";

const API_URL = import.meta.env.VITE_CHAT_API_URL;

const fetchAnswer = async (message, history) => {
  if (!API_URL) throw new Error("The assistant is unavailable right now.");
  let response;
  try {
    response = await fetch(`${API_URL.replace(/\/$/, "")}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
    });
  } catch {
    throw new Error("I couldn’t reach the assistant. Please check your connection and try again.");
  }
  const data = await response.json().catch(() => ({}));
  if (response.ok) return data;
  if (response.status === 429 && data.resetAt) {
    const time = new Date(data.resetAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    throw Object.assign(new Error(`You’ve reached today’s chat limit. It resets at ${time}, your local time.`), { limit: true });
  }
  throw new Error(data.error || "The assistant could not answer just now.");
};

/** The conversation: { role: "user" | "assistant", text } or { role: "error", text, question, limit }. */
export function useChat() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [left, setLeft] = useState(null);
  const current = useRef({ messages: [], busy: false, session: 0 });

  const update = (next) => {
    current.current.messages = next;
    setMessages(next);
  };

  const send = useCallback(async (text) => {
    const question = text.trim();
    const state = current.current;
    if (!question || state.busy) return;
    const { session } = state;
    const before = state.messages.filter(({ role }, index, all) => role !== "error" && all[index + 1]?.role !== "error");
    const history = before.map(({ role, text: content }) => ({ role, content }));
    const shown = [...before, { role: "user", text: question }];
    state.busy = true;
    update(shown);
    setLoading(true);

    let answer;
    try {
      const { reply, remaining } = await fetchAnswer(question, history);
      if (Number.isInteger(remaining)) setLeft(remaining);
      answer = { role: "assistant", text: reply };
    } catch (error) {
      if (error.limit) setLeft(0);
      answer = { role: "error", text: error.message, question, limit: error.limit };
    }
    if (session !== state.session) return; // a new chat was started meanwhile
    state.busy = false;
    setLoading(false);
    update([...shown, answer]);
  }, []);

  const reset = useCallback(() => {
    current.current.session += 1;
    current.current.busy = false;
    setLoading(false);
    update([]);
  }, []);

  return { messages, loading, left, send, reset };
}
