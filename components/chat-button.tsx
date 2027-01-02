"use client";

import { useState, useLayoutEffect, useRef, useCallback } from "react";
import { MessageCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { CHAT_CLOSE_EVENT } from "@/components/chat-state";

const ChatWindow = dynamic(() => import("./chat-window").then((module) => module.ChatWindow), { ssr: false });

// Protect whole inquiry forms (including labels and consent), plus individual controls
// elsewhere. The dock itself stays at the safe-area edge even when we lift the button.
const controls = 'form[data-netlify], .d-prog, .d-clock, .d-read h2, a[href], button, input, label, select, textarea, summary, [role="button"], [contenteditable="true"], iframe, video[controls], [tabindex]:not([tabindex="-1"])';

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
    const root = document.getElementById("root");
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

      const compact = window.scrollY > 64;
      button.toggleAttribute("data-compact", compact);
      const anchor = dock.getBoundingClientRect();
      const { width, height } = button.getBoundingClientRect();
      let bottom = anchor.top;
      const gap = 8;
      const obstacles = Array.from(root?.querySelectorAll(controls) ?? [])
        // Closed details can report layout boxes for their clipped descendants.
        .filter(el => el.matches("summary") || !el.closest("details:not([open])"))
        .map(el => el.getBoundingClientRect())
        .filter(rect => rect.width && rect.height && rect.right > anchor.right - width - gap && rect.left < anchor.right + gap)
        .sort((a, b) => b.top - a.top);
      for (const rect of obstacles) {
        if (rect.top < bottom + gap && rect.bottom > bottom - height - gap) bottom = rect.top - gap;
      }
      // Don't chase controls up the page during scrolling. Let the visitor
      // use the control, then return the launcher to its corner.
      const fits = bottom >= height + gap && (!compact || bottom === anchor.top || restoreFocus.current || button === document.activeElement);
      button.toggleAttribute("data-visible", fits);
      button.style.transform = `translateY(${bottom - anchor.top}px)`;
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
          <span>Ask a question</span>
        </button>
      </div>
    </>
  );
}
