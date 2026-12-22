"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X } from "lucide-react";
import dynamic from "next/dynamic";
import {
  broadcastChatState,
  CHAT_CLOSE_EVENT,
  CHAT_TOGGLE_EVENT,
} from "@/components/chat-state";

const ChatWindow = dynamic(() => import("./chat-window").then((module) => module.ChatWindow), { ssr: false });

const CHAT_VISIBILITY_SCROLL_Y = 520;

// The floating launcher shows at lg (64rem) and up; below that the header button does.
const launcherIsShown = () => window.matchMedia("(min-width: 64rem)").matches;

export function ChatButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const hasOpenedRef = useRef(false);
  const preserveLauncherRef = useRef(false);

  const closeChat = useCallback(() => {
    if (launcherIsShown()) {
      // Protect the launcher from momentum-scroll updates until focus returns.
      preserveLauncherRef.current = true;
      setIsVisible(true);
    }
    setIsOpen(false);
  }, []);

  const toggleChat = useCallback(() => {
    if (isOpen) {
      closeChat();
      return;
    }
    hasOpenedRef.current = true;
    setIsOpen(true);
  }, [closeChat, isOpen]);

  useEffect(() => {
    window.addEventListener(CHAT_TOGGLE_EVENT, toggleChat);
    window.addEventListener(CHAT_CLOSE_EVENT, closeChat);
    return () => {
      window.removeEventListener(CHAT_TOGGLE_EVENT, toggleChat);
      window.removeEventListener(CHAT_CLOSE_EVENT, closeChat);
    };
  }, [closeChat, toggleChat]);

  useEffect(() => {
    // Return focus to whichever button is on screen now. The window may have
    // been resized or rotated since the chat opened.
    const justClosed = !isOpen && hasOpenedRef.current;
    const focusLauncher = justClosed && launcherIsShown();
    broadcastChatState({ open: isOpen, returnFocusToHeader: justClosed && !focusLauncher });

    if (focusLauncher) {
      launcherRef.current?.focus();
      preserveLauncherRef.current = false;
    }
  }, [isOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const launcherIsFocused = launcherRef.current === document.activeElement;
      setIsVisible(
        window.scrollY > CHAT_VISIBILITY_SCROLL_Y ||
        preserveLauncherRef.current ||
        launcherIsFocused,
      );
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const shown = isVisible || isOpen;

  return (
    <>
      {/* Chat Window */}
      {isOpen && <ChatWindow onClose={closeChat} />}

      {/*
        Desktop floating launcher (lg+). On phones and tablets (< lg), the chat
        button lives in the sticky SiteHeader so it stays accessible without
        covering form choices, inputs, or submit buttons.
      */}
      <button
        ref={launcherRef}
        type="button"
        onClick={toggleChat}
        onBlur={() => {
          preserveLauncherRef.current = false;
          if (!isOpen && window.scrollY <= CHAT_VISIBILITY_SCROLL_Y) setIsVisible(false);
        }}
        data-visible={shown ? "true" : "false"}
        className={`chat-launcher fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] z-50 hidden h-12 w-12 items-center justify-center rounded-full border border-white/20 shadow-lg transition-[opacity,scale,translate,background-color,visibility] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 lg:flex 2xl:right-[max(1rem,env(safe-area-inset-right))] 2xl:h-14 2xl:w-14 ${
          shown ? "visible scale-100 opacity-100 active:scale-[0.97]" : "pointer-events-none invisible scale-95 opacity-0"
        } ${
          isOpen
            ? "bg-slate-700 text-white hover:bg-slate-800"
            : "bg-ruby-600 text-white hover:bg-ruby-700"
        }`}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        )}
      </button>
    </>
  );
}
