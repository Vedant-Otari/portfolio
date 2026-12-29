export const ASK_EVENT = "portfolio:ask";

/** Opens the chat from anywhere on the page and sends the question. */
export const askAssistant = (question) => window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: question }));
