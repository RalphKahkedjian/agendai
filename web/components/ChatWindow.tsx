"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ApiError, errorMessage, sendChatMessage } from "@/lib/api";
import {
  chatIdKey,
  chatMessagesKey,
  readStored,
  useStored,
  writeStored,
} from "@/lib/storage";
import { useOnHide } from "@/lib/useOnHide";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import { ChatBubble, TypingBubble, type ChatRole } from "./ChatBubble";
import { EmptyState, ErrorMessage, Loading } from "./Feedback";
import { Input } from "./Field";
import { Icon } from "./Icon";

type Message = { role: ChatRole; text: string };

export const WELCOME =
  "Hi! I can help you book an appointment. What would you like?";

const SUGGESTIONS = [
  "What services do you offer?",
  "I'd like to book an appointment",
  "I need to cancel a booking",
];

function parseMessages(raw: string | null | undefined): Message[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function clearChat(slug: string) {
  writeStored(chatIdKey(slug), null);
  writeStored(chatMessagesKey(slug), null);
}

/**
 * A conversation with a business's assistant. Fills its parent, so the parent
 * must set a height.
 */
export function ChatWindow({ slug, name }: { slug: string; name: string }) {
  // The API has no endpoint to read a conversation back, so the transcript is
  // kept next to the chat_id: a reload then shows what the assistant remembers.
  const stored = useStored(chatMessagesKey(slug));
  const messages = useMemo(() => parseMessages(stored), [stored]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Goes up with every new chat, to drop replies meant for the previous one.
  const conversationRef = useRef(0);
  useOnHide(() => setConfirmingReset(false));

  const ready = stored !== undefined;
  const lastMessage = messages.at(-1);
  const unanswered = !sending && lastMessage?.role === "customer";

  // Moves only this list: scrollIntoView would also scroll the dashboard page.
  useEffect(() => {
    const list = scrollRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, sending, error]);

  function addMessage(message: Message) {
    const current = parseMessages(readStored(chatMessagesKey(slug)));
    writeStored(chatMessagesKey(slug), JSON.stringify([...current, message]));
  }

  async function deliver(text: string) {
    const conversation = conversationRef.current;
    const isCurrent = () => conversation === conversationRef.current;
    setSending(true);
    setError(null);
    try {
      const response = await sendChatMessage(slug, {
        chat_id: readStored(chatIdKey(slug)) ?? undefined,
        message: text,
      });
      if (!isCurrent()) return;
      writeStored(chatIdKey(slug), response.chat_id);
      if (response.reply) {
        addMessage({ role: "assistant", text: response.reply });
      } else {
        setError("The assistant did not send an answer. Please try again.");
      }
    } catch (failure) {
      if (!isCurrent()) return;
      if (failure instanceof ApiError && failure.status === 404) {
        clearChat(slug);
        setNotFound(true);
      } else {
        setError(errorMessage(failure));
      }
    } finally {
      if (isCurrent()) setSending(false);
    }
  }

  function send(text: string) {
    addMessage({ role: "customer", text });
    void deliver(text);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending || !ready) return;
    setDraft("");
    send(text);
  }

  function startNewChat() {
    conversationRef.current += 1;
    clearChat(slug);
    setSending(false);
    setError(null);
    setConfirmingReset(false);
    inputRef.current?.focus();
  }

  if (notFound) {
    return (
      <div
        role="alert"
        className="flex h-full items-center justify-center bg-page font-chat"
      >
        <EmptyState icon="link" title="This business was not found">
          Check the link, or ask the business for a new one.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-page font-chat">
      <header className="shrink-0 bg-heading pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
          <Avatar name={name} />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-semibold text-soft">{name}</h2>
            <p className="text-xs text-nav">Booking assistant</p>
          </div>
          <button
            type="button"
            disabled={messages.length === 0}
            onClick={() => setConfirmingReset(true)}
            className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-control px-3 text-sm font-medium text-soft transition-colors hover:bg-body focus-visible:outline-soft disabled:cursor-default disabled:text-nav disabled:hover:bg-transparent"
          >
            <Icon name="plus" className="size-4.5" />
            New chat
          </button>
        </div>
      </header>

      {confirmingReset && (
        <div
          role="alertdialog"
          aria-label="Start a new chat?"
          className="shrink-0 border-b border-line bg-white"
        >
          <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <p className="flex-1 basis-52 text-sm text-heading">
              Start a new chat? This clears the conversation. Your bookings are
              kept.
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                autoFocus
                onClick={() => setConfirmingReset(false)}
              >
                Keep chatting
              </Button>
              <Button onClick={startNewChat}>Start new</Button>
            </div>
          </div>
        </div>
      )}

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <div
          role="log"
          aria-label="Conversation"
          className="mx-auto flex min-h-full max-w-2xl flex-col justify-end gap-3 px-4 py-6"
        >
          {ready ? (
            <>
              <ChatBubble role="assistant" text={WELCOME} />
              {messages.map((message, index) => (
                <ChatBubble key={index} {...message} />
              ))}
              {messages.length === 0 && (
                <div className="mt-1 flex flex-wrap gap-2">
                  {SUGGESTIONS.map((text) => (
                    <button
                      key={text}
                      type="button"
                      onClick={() => send(text)}
                      className="min-h-11 cursor-pointer rounded-card border border-line bg-soft px-4 text-left text-sm font-medium text-body transition-colors hover:border-primary"
                    >
                      {text}
                    </button>
                  ))}
                </div>
              )}
              {sending && <TypingBubble />}
              {unanswered && (
                <ErrorMessage
                  message={error ?? "This message did not get an answer."}
                  retryLabel="Retry"
                  onRetry={() => void deliver(lastMessage.text)}
                />
              )}
            </>
          ) : (
            <Loading label="Loading conversation…" />
          )}
        </div>
      </div>

      <footer className="shrink-0 border-t border-line pb-[env(safe-area-inset-bottom)]">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex max-w-2xl gap-2 px-4 py-3"
        >
          <Input
            ref={inputRef}
            dir="auto"
            aria-label="Message"
            placeholder="Type a message"
            autoComplete="off"
            enterKeyHint="send"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button
            type="submit"
            icon="send"
            disabled={sending || !ready || !draft.trim()}
          >
            Send
          </Button>
        </form>
      </footer>
    </div>
  );
}
