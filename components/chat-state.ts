export const CHAT_CLOSE_EVENT = "csg-chat-close"

export function requestChatClose() {
  window.dispatchEvent(new CustomEvent(CHAT_CLOSE_EVENT))
}
