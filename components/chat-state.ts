export type ChatTriggerSource = "header" | "launcher"

export const CHAT_TOGGLE_EVENT = "csg-chat-toggle"
export const CHAT_CLOSE_EVENT = "csg-chat-close"
export const CHAT_STATE_EVENT = "csg-chat-state"

export interface ChatToggleDetail {
  source: ChatTriggerSource
}

export interface ChatStateDetail {
  open: boolean
  returnFocusToHeader: boolean
}

export function requestChatToggle(source: ChatTriggerSource) {
  window.dispatchEvent(new CustomEvent<ChatToggleDetail>(CHAT_TOGGLE_EVENT, { detail: { source } }))
}

export function requestChatClose() {
  window.dispatchEvent(new CustomEvent(CHAT_CLOSE_EVENT))
}

export function broadcastChatState(detail: ChatStateDetail) {
  window.dispatchEvent(new CustomEvent<ChatStateDetail>(CHAT_STATE_EVENT, { detail }))
}
