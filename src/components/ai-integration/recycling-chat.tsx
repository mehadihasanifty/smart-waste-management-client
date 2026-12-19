"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, Leaf, LoaderCircle, MessageCircle, RotateCcw, Send, UserRound } from "lucide-react";
import { apiOrigin } from "@/lib/api-url";
import styles from "./recycling-chat.module.css";

type Message = {
  role: "user" | "assistant";
  text: string;
};

const suggestions = [
  "Which category should my plastic bottles go in?",
  "How does a waste pickup work?",
  "How can I reduce food waste?",
];

export function RecyclingChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const controller = useRef<AbortController | null>(null);
  const messageList = useRef<HTMLDivElement>(null);

  useEffect(() => () => controller.current?.abort(), []);

  useEffect(() => {
    const list = messageList.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, loading, error]);

  async function requestReply(history: Message[]) {
    setLoading(true);
    setError("");
    const abort = new AbortController();
    controller.current = abort;
    try {
      // Keep complete turns, beginning and ending with a user message.
      const context = history.slice(-15).map((message) => ({
        ...message,
        text: message.text.slice(0, 2000),
      }));
      const response = await fetch(`${apiOrigin}/api/ai/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: context }),
        signal: abort.signal,
      });
      const data: { reply?: string; message?: string } = await response.json();
      if (!response.ok || !data.reply?.trim()) {
        throw new Error(data.message || "The assistant could not respond. Please try again.");
      }
      setMessages([...history, { role: "assistant", text: data.reply }]);
    } catch (cause) {
      if (abort.signal.aborted) return;
      setError(cause instanceof Error && cause.message !== "Failed to fetch"
        ? cause.message
        : "Could not connect to the assistant. Please try again.");
    } finally {
      if (!abort.signal.aborted) setLoading(false);
      if (controller.current === abort) controller.current = null;
    }
  }

  function send(text: string) {
    const clean = text.trim();
    if (!clean || loading || error) return;
    const history: Message[] = [...messages, { role: "user", text: clean }];
    setMessages(history);
    setDraft("");
    void requestReply(history);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(draft);
  }

  function reset() {
    if (loading) return;
    setMessages([]);
    setDraft("");
    setError("");
  }

  function discardFailedMessage() {
    const last = messages[messages.length - 1];
    if (last?.role === "user") {
      setDraft(last.text);
      setMessages(messages.slice(0, -1));
    }
    setError("");
  }

  return (
    <main className={styles.page}>
      <div className={styles.intro}>
        <span className={styles.kicker}><Leaf size={17} aria-hidden="true" /> RECYCLING GUIDE</span>
        <h1>Wastoria Assistant</h1>
        <p>Ask about sorting, accepted materials and arranging a waste pickup.</p>
      </div>
      <section className={styles.panel} aria-label="Recycling assistant chat">
        <header className={styles.header}>
          <span className={styles.botIcon}><Bot size={24} aria-hidden="true" /></span>
          <div><h2>Recycling assistant</h2><p>Practical guidance for everyday waste</p></div>
          {messages.length > 0 && (
            <button type="button" className={styles.reset} onClick={reset} disabled={loading}>
              <RotateCcw size={16} aria-hidden="true" /> New chat
            </button>
          )}
        </header>
        <div className={styles.messages} ref={messageList} role="log" aria-live="polite" aria-relevant="additions">
          {messages.length === 0 && (
            <div className={styles.welcome}>
              <MessageCircle size={28} aria-hidden="true" />
              <h3>How can I help you recycle?</h3>
              <p>Ask a question or start with one of these topics.</p>
              <div className={styles.suggestions}>
                {suggestions.map((suggestion) => (
                  <button type="button" key={suggestion} onClick={() => send(suggestion)}>{suggestion}</button>
                ))}
              </div>
            </div>
          )}
          {messages.map((message, index) => (
            <div key={index} className={`${styles.message} ${message.role === "user" ? styles.user : ""}`}>
              <span className={styles.avatar} aria-hidden="true">
                {message.role === "user" ? <UserRound size={17} /> : <Bot size={17} />}
              </span>
              <div className={styles.bubble}>
                <strong>{message.role === "user" ? "You" : "Wastoria Assistant"}</strong>
                <p>{message.text}</p>
              </div>
            </div>
          ))}
          {loading && <div className={styles.loading} role="status"><LoaderCircle size={18} className={styles.spinner} /> Preparing a response…</div>}
          {error && (
            <div className={styles.error} role="alert">
              <p>{error}</p>
              <button type="button" onClick={() => void requestReply(messages)}>Try again</button>
              <button type="button" onClick={discardFailedMessage}>Edit message</button>
            </div>
          )}
        </div>
        <form className={styles.composer} onSubmit={submit}>
          <label htmlFor="recycling-question">Your question</label>
          <div className={styles.inputRow}>
            <textarea id="recycling-question" value={draft} onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about waste or recycling…" maxLength={2000} rows={2} disabled={loading || !!error} />
            <button type="submit" disabled={loading || !!error || !draft.trim()} aria-label="Send message">
              <Send size={19} aria-hidden="true" /> Send
            </button>
          </div>
          <p className={styles.note}>For your own request or payment details, visit your dashboard.</p>
        </form>
      </section>
    </main>
  );
}
