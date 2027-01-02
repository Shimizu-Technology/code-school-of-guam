"use client";

import { useState, useLayoutEffect, useRef, useCallback } from "react";
import { MessageCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { CHAT_CLOSE_EVENT } from "@/components/chat-state";

const ChatWindow = dynamic(() => import("./chat-window").then((module) => module.ChatWindow), { ssr: false });

export function ChatButton() {
  const [isOpen, setIsOpen] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const path = usePathname();
  const closeChat = useCallback(() => setIsOpen(false), []);

  useLayoutEffect(() => {
    if (isOpen) {
      window.addEventListener(CHAT_CLOSE_EVENT, closeChat);
      return () => window.removeEventListener(CHAT_CLOSE_EVENT, closeChat);
    }

    const button = launcher.current!;
    const dock = button.parentElement!;
    const run = document.querySelector(".d-lesson .d-run");
    const viewport = window.visualViewport;
    const place = () => {
      const menuOpen = document.querySelector(".top-menu[open]");
      if (menuOpen) restoreFocus.current = false;
      const typing = document.activeElement?.matches('input, textarea, select, [contenteditable="true"]');
      const keyboard = viewport && viewport.scale === 1 && window.innerHeight - viewport.height > 80;
      if (menuOpen || typing || keyboard) {
        button.removeAttribute("data-visible");
        return;
      }

      const compact = window.scrollY > 0;
      button.toggleAttribute("data-compact", compact);
      const anchor = dock.getBoundingClientRect();
      // On the phone hero the Run button is on the right. Leave its
      // tap target clear on arrival, then stay at the dock while scrolling.
      const lesson = !compact && run && window.innerWidth < 640;
      button.toggleAttribute("data-lesson", !!lesson);
      const lift = lesson ? Math.min(168, Math.max(0, anchor.top - run.getBoundingClientRect().top + 8)) : 0;
      button.style.transform = `translateY(${-lift}px)`;

      // The form includes consent and labels. Ordinary page links and
      // disclosure rows scroll past without moving or hiding the launcher.
      const box = button.getBoundingClientRect();
      const fits = !Array.from(document.querySelectorAll("form[name]")).some(form => {
        const rect = form.getBoundingClientRect();
        return rect.right > box.left && rect.left < box.right && rect.bottom > box.top && rect.top < box.bottom;
      });
      button.toggleAttribute("data-visible", fits);
      if (fits && restoreFocus.current) {
        restoreFocus.current = false;
        button.focus({ preventScroll: true });
      }
    };

    place();
    const resize = new ResizeObserver(place);
    resize.observe(document.body);
    resize.observe(button);
    resize.observe(dock);
    window.addEventListener("scroll", place, { passive: true, capture: true });
    window.addEventListener("resize", place);
    viewport?.addEventListener("resize", place);
    document.addEventListener("focusin", place);
    document.addEventListener("focusout", place);
    document.addEventListener("toggle", place, true);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      viewport?.removeEventListener("resize", place);
      document.removeEventListener("focusin", place);
      document.removeEventListener("focusout", place);
      document.removeEventListener("toggle", place, true);
    };
  }, [isOpen, closeChat, path]);

  return (
    <>
      {isOpen && <ChatWindow onClose={closeChat} />}
      <div className="chat-dock">
        <button
          ref={launcher}
          type="button"
          onClick={() => { restoreFocus.current = true; setIsOpen(true); }}
          className="chat-launcher flex h-12 items-center justify-center gap-2 rounded-full border border-white/40 bg-ruby-600 text-sm font-semibold text-white shadow-lg hover:bg-ruby-700"
          aria-label="Ask a question"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
        >
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
          <span>Ask<span> a question</span></span>
        </button>
      </div>
    </>
  );
}
