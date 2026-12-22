export const CHAT_TOGGLE_EVENT = "csg-chat-toggle"
export const CHAT_CLOSE_EVENT = "csg-chat-close"
export const CHAT_STATE_EVENT = "csg-chat-state"

export interface ChatStateDetail {
  open: boolean
  returnFocusToHeader: boolean
}

export function requestChatToggle() {
  window.dispatchEvent(new CustomEvent(CHAT_TOGGLE_EVENT))
}

export function requestChatClose() {
  window.dispatchEvent(new CustomEvent(CHAT_CLOSE_EVENT))
}

export function broadcastChatState(detail: ChatStateDetail) {
  window.dispatchEvent(new CustomEvent<ChatStateDetail>(CHAT_STATE_EVENT, { detail }))
}
