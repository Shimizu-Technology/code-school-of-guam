"use client";

import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Send, Bot, User, Loader2, Phone, X, Maximize2, Minimize2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { PHONE, PHONE_HREF } from "@/lib/facts";
import { readReply } from "@/lib/chat-stream";
import { dedupeLinkLabels, isChatLink, restoreChatTags } from "@/lib/chat-links";

const starters = ["Which course is right for me?", "Can my teen join?", "How long does Python take?", "What’s a for loop?"];

type Turn = { question: string; answer: string; error?: string };

export function ChatWindow({ onClose }: { onClose: () => void }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const requestRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Reserve room for the reply, then position it once. Streaming must never
  // take the reader back from an earlier turn, or scroll the underlying page.
  useLayoutEffect(() => {
    const log = logRef.current;
    const answer = answerRef.current;
    if (isLoading && log && answer) {
      log.scrollTop = answer.offsetTop - Math.min(72, log.clientHeight / 3);
    }
  }, [isLoading]);

  useEffect(() => {
    try { sessionStorage.removeItem("csg-chat-messages"); } catch { /* storage disabled */ }
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });
    else dialogRef.current?.focus({ preventScroll: true });

    // Mobile keyboards can pan and shrink only the visual viewport, leaving dvh unchanged.
    const viewport = window.visualViewport;
    const dialog = dialogRef.current;
    const resize = () => {
      if (!viewport || !dialog) return;
      const keyboard = viewport.scale === 1 && window.innerHeight - viewport.height > 80;
      dialog.toggleAttribute("data-keyboard", keyboard);
      dialog.style.setProperty("--chat-top", viewport.offsetTop + "px");
      dialog.style.setProperty("--chat-height", viewport.height + "px");
    };
    resize();
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    dialog.addEventListener("keydown", handleTab);
    return () => dialog.removeEventListener("keydown", handleTab);
  }, []);

  // Escape key to close
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  async function sendMessage(text: string, retry = false) {
    const question = text.trim();
    if (!question || requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    const previous = retry ? turns.slice(0, -1) : turns;
    const history = previous.filter(turn => !turn.error).slice(-5).flatMap(turn => [
      { role: "user", content: turn.question }, { role: "assistant", content: restoreChatTags(turn.answer) },
    ]);
    const show = (answer: string, error?: string) =>
      setTurns([...previous, { question, answer: dedupeLinkLabels(answer), error }]);
    if (!retry) setInput("");
    // A starter or retry disappears on submit. Keep focus inside the dialog.
    if (document.activeElement !== inputRef.current) dialogRef.current?.focus({ preventScroll: true });
    setIsLoading(true);
    show("");
    // Only closing the dialog clears the ref. A timed-out visitor can retry.
    const timeout = window.setTimeout(() => controller.abort(), 40_000);
    let limited = false;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" },
        body: JSON.stringify({ message: question, history }),
        signal: controller.signal,
      });
      limited = response.status === 429;
      await readReply(response, show);
    } catch {
      if (requestRef.current === controller) show("", limited ? "Too many questions at once. Wait a minute and try again." : "I couldn’t finish that reply.");
    } finally {
      window.clearTimeout(timeout);
      if (requestRef.current === controller) {
        requestRef.current = null;
        setIsLoading(false);
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="csg-chat-title"
      className={`csg-chat-window ph-no-capture fixed left-4 right-4 z-50 flex flex-col overflow-hidden rounded-2xl border border-[#d9d0bd] bg-[#fffdf8] text-[#191920] shadow-2xl ${
        isExpanded
          ? "sm:left-auto sm:h-[600px] sm:w-[600px]"
          : "sm:left-auto sm:h-[500px] sm:w-[400px]"
      } sm:max-h-[calc(100dvh-6rem)]`}
    >
      {/* Header */}
      <div className="csg-chat-header flex shrink-0 items-center justify-between bg-ruby-600 py-1.5 pl-4 pr-1.5 text-white">
        <div className="flex items-center gap-2.5">
          <div className="hidden h-8 w-8 items-center justify-center rounded-full bg-white/20 min-[360px]:flex">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 id="csg-chat-title" className="text-sm font-semibold leading-tight">CSG Assistant</h3>
        </div>
        <div className="flex items-center">
          <a href={PHONE_HREF} aria-label={`Call Leon at ${PHONE}`} className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-sm font-semibold hover:bg-ruby-700">
            <Phone className="h-4 w-4" aria-hidden="true" /> Call Leon
          </a>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="csg-press hidden h-11 w-11 items-center justify-center rounded-full hover:bg-ruby-700 active:bg-ruby-800 sm:flex"
            aria-label={isExpanded ? "Shrink chat" : "Expand chat"}
          >
            {isExpanded ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="csg-press flex h-11 w-11 items-center justify-center rounded-full hover:bg-ruby-700 active:bg-ruby-800"
            aria-label="Close chat"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div ref={logRef} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 space-y-4 [overflow-anchor:none]" role="log" aria-live="polite" aria-busy={isLoading}>
        {turns.length === 0 && (
          <div>
            <p className="mb-4 text-base font-semibold">What would you like to know?</p>
            <div className="grid gap-2">
              {starters.map(question => (
                <button type="button" key={question} onClick={() => sendMessage(question)} className="min-h-11 rounded-xl border border-[#d9d0bd] bg-[#f8f4eb] px-3 py-2 text-left text-sm font-medium hover:border-ruby-600 hover:text-ruby-700">
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}
        {turns.map((turn, index) => (
          <div key={index} className="space-y-3 text-sm leading-relaxed [overflow-wrap:anywhere] last:min-h-full">
            <div className="flex flex-row-reverse gap-2">
              <User className="mt-2 h-5 w-5 shrink-0" role="img" aria-label="You" />
              <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-md bg-[#0a1020] px-3.5 py-2.5 text-white">{turn.question}</p>
            </div>
            <div ref={index === turns.length - 1 ? answerRef : null} className="flex items-start gap-2">
              <Bot className="mt-2 h-5 w-5 shrink-0 text-ruby-600" role="img" aria-label="Assistant" />
              <div className="min-w-0 [overflow-wrap:anywhere] rounded-2xl rounded-tl-md border border-[#e6dfcf] bg-[#f8f4eb] px-3.5 py-2.5">
                {turn.error ? (
                  <div role="alert">
                    <p>{turn.error}</p>
                    <div className="flex flex-wrap gap-x-3 font-semibold text-ruby-700">
                      {index === turns.length - 1 && <button type="button" onClick={() => sendMessage(turn.question, true)} className="min-h-11 underline">Try again</button>}
                      <a href={PHONE_HREF} className="flex min-h-11 items-center underline">Call Leon</a>
                    </div>
                  </div>
                ) : !turn.answer ? (
                  <span className="flex items-center gap-2"><Loader2 aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />Thinking…</span>
                ) : (
                  <div className="chat-markdown text-sm leading-relaxed">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      disallowedElements={["img"]}
                      urlTransform={(url, _key, { position }) => {
                        if (!position) return "";
                        const source = turn.answer.slice(position.start.offset, position.end.offset);
                        return isChatLink(url, source) ? url : "";
                      }}
                      components={{
                        a: ({ href, children }) => !href ? children : (
                          <a
                            href={href}
                            {...(href.startsWith("tel:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                            className="text-ruby-600 underline underline-offset-2 hover:text-ruby-700 break-words"
                          >
                            {children}
                          </a>
                        ),
                        p: ({ children }) => (
                          <p className="mb-2 last:mb-0">{children}</p>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-semibold text-[#191920]">{children}</strong>
                        ),
                        ul: ({ children }) => (
                          <ul className="mb-2 ml-4 list-disc space-y-0.5 last:mb-0">
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="mb-2 ml-4 list-decimal space-y-0.5 last:mb-0">
                            {children}
                          </ol>
                        ),
                        li: ({ children }) => (
                          <li className="leading-relaxed">{children}</li>
                        ),
                        code: ({ children }) => (
                          <code className="rounded bg-[#e9e2d2] px-1 py-0.5 text-xs font-mono">
                            {children}
                          </code>
                        ),
                        pre: ({ children }) => (
                          <pre className="my-2 max-w-full overflow-x-auto rounded-lg bg-[#0a1020] p-3 text-xs leading-relaxed text-[#eff2f8] [overflow-wrap:normal] [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit">
                            {children}
                          </pre>
                        ),
                        table: ({ children }) => (
                          <div className="my-2 max-w-full overflow-x-auto rounded-lg border border-[#e6dfcf] bg-[#fffdf8]">
                            <table className="w-full border-collapse text-left text-xs [overflow-wrap:normal]">
                              {children}
                            </table>
                          </div>
                        ),
                        th: ({ children }) => (
                          <th className="border-b border-[#e6dfcf] bg-[#f1ebdd] px-2.5 py-1.5 font-semibold text-[#191920]">
                            {children}
                          </th>
                        ),
                        td: ({ children }) => (
                          <td className="border-t border-[#e6dfcf] px-2.5 py-1.5 align-top">
                            {children}
                          </td>
                        ),
                      }}
                    >
                      {turn.answer}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="csg-chat-input shrink-0 border-t border-[#e6dfcf] bg-[#f8f4eb] p-3">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            aria-label="Message the Code School assistant"
            maxLength={2000}
            autoComplete="off"
            className="min-w-0 flex-1 rounded-xl border border-[#8c8570] bg-[#fffdf8] px-3.5 py-2 text-base placeholder:text-[#6b675d] focus:border-ruby-500 focus:outline-none focus:ring-1 focus:ring-ruby-500"
          />
          <button
            type="button"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            className="csg-press flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ruby-600 text-white hover:bg-ruby-700 active:bg-ruby-800 disabled:bg-[#b9b4a4] disabled:cursor-not-allowed"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <p className="csg-chat-notice mt-2 text-center text-xs text-[#55534d]">
          AI can make mistakes. <a href="/privacy#assistant" target="_blank" rel="noopener noreferrer" className="underline">Chat privacy</a>
        </p>
      </div>
    </div>
  );
}
