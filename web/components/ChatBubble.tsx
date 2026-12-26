import type { ReactNode } from "react";

export type ChatRole = "assistant" | "customer";

/**
 * The model sometimes writes Markdown: show **bold** and list markers properly.
 * Everything else stays plain text.
 */
function formatReply(text: string): ReactNode[] {
  return text
    .replace(/^(\s*)[*-] +/gm, "$1• ")
    .split(/\*\*(.+?)\*\*/)
    .map((part, index) =>
      index % 2 === 1 ? <strong key={index}>{part}</strong> : part,
    );
}

export function ChatBubble({ role, text }: { role: ChatRole; text: string }) {
  const isCustomer = role === "customer";
  return (
    <div className={`flex ${isCustomer ? "justify-end" : "justify-start"}`}>
      {/* dir="auto" lays out Arabic messages right to left. */}
      <p
        dir="auto"
        className={`max-w-[85%] rounded-card px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap wrap-anywhere ${
          isCustomer
            ? "rounded-br-sm bg-primary text-soft"
            : "rounded-bl-sm border border-line bg-white text-heading"
        }`}
      >
        <span className="sr-only">{isCustomer ? "You: " : "Assistant: "}</span>
        {isCustomer ? text : formatReply(text)}
      </p>
    </div>
  );
}

export function TypingBubble() {
  return (
    <div
      role="status"
      className="flex w-fit gap-1.5 rounded-card rounded-bl-sm border border-line bg-white px-4 py-4"
    >
      <span className="sr-only">The assistant is typing</span>
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          aria-hidden
          style={{ animationDelay: `${delay}ms` }}
          className="size-2 animate-bounce rounded-full bg-primary motion-reduce:animate-pulse"
        />
      ))}
    </div>
  );
}
