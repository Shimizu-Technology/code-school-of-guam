"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X } from "lucide-react";
import dynamic from "next/dynamic";
import {
  broadcastChatState,
  CHAT_CLOSE_EVENT,
  CHAT_TOGGLE_EVENT,
  type ChatToggleDetail,
  type ChatTriggerSource,
} from "@/components/chat-state";

const ChatWindow = dynamic(() => import("./chat-window").then((module) => module.ChatWindow), { ssr: false });

const CHAT_VISIBILITY_SCROLL_Y = 520;

export function ChatButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const hasOpenedRef = useRef(false);
  const preserveLauncherRef = useRef(false);
  const lastTriggerRef = useRef<ChatTriggerSource>("launcher");

  const closeChat = useCallback(() => {
    if (lastTriggerRef.current === "launcher") {
      // Protect the launcher from momentum-scroll updates until focus returns.
      preserveLauncherRef.current = true;
      setIsVisible(true);
    }
    setIsOpen(false);
  }, []);

  const toggleChat = useCallback((source: ChatTriggerSource = "launcher") => {
    setIsOpen((prev) => {
      if (prev) {
        if (lastTriggerRef.current === "launcher") {
          preserveLauncherRef.current = true;
          setIsVisible(true);
        }
        return false;
      }
      lastTriggerRef.current = source;
      hasOpenedRef.current = true;
      return true;
    });
  }, []);

  useEffect(() => {
    const handleToggle = (event: Event) => {
      const source = (event as CustomEvent<ChatToggleDetail>).detail?.source ?? "header";
      toggleChat(source);
    };
    const handleClose = () => {
      closeChat();
    };
    window.addEventListener(CHAT_TOGGLE_EVENT, handleToggle);
    window.addEventListener(CHAT_CLOSE_EVENT, handleClose);
    return () => {
      window.removeEventListener(CHAT_TOGGLE_EVENT, handleToggle);
      window.removeEventListener(CHAT_CLOSE_EVENT, handleClose);
    };
  }, [closeChat, toggleChat]);

  useEffect(() => {
    const returnFocusToHeader = !isOpen && hasOpenedRef.current && lastTriggerRef.current === "header";
    broadcastChatState({ open: isOpen, returnFocusToHeader });

    if (!isOpen && hasOpenedRef.current && lastTriggerRef.current === "launcher") {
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
        onClick={() => toggleChat("launcher")}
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
