import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"
import { Demo } from "@/components/site/demo"

afterEach(() => { cleanup(); vi.useRealTimers() })

const from = (frame: HTMLIFrameElement, origin: string, info: object, event = "infoDelivery") =>
  act(() => { window.dispatchEvent(new MessageEvent("message", { source: frame.contentWindow, origin, data: JSON.stringify({ event, info }) })) })

test("the still picture stays until the video is really moving", () => {
  vi.useFakeTimers()
  render(<Demo video="abc" start={3627} title="Shared Shores GU, presented by its builder" />)
  const frame = screen.getByTitle<HTMLIFrameElement>(/Shared Shores/), box = frame.parentElement!
  const youtube = "https://www.youtube-nocookie.com"
  expect(document.activeElement).toBe(frame)
  expect(screen.getByRole("status").textContent).toBe("Starting the video…")
  from(frame, youtube, { playerState: 3, currentTime: 3627 })
  from(frame, "https://example.com", { playerState: 1, currentTime: 3700 })
  expect(box.hasAttribute("data-wait")).toBe(true)
  act(() => { vi.advanceTimersByTime(8000) })
  expect(screen.getByRole("status").textContent).toBe("Tap the picture to start it, or watch it on YouTube.")
  expect(box.hasAttribute("data-wait")).toBe(true)
  from(frame, youtube, { currentTime: 3627.2 })
  expect(box.hasAttribute("data-wait")).toBe(false)
  expect(screen.queryByRole("status")).toBeNull()
})

test("when YouTube refuses to play, its own message shows", () => {
  render(<Demo video="abc" start={0} title="Cohort 2" />)
  const frame = screen.getByTitle<HTMLIFrameElement>("Cohort 2")
  from(frame, "https://www.youtube-nocookie.com", {}, "onError")
  expect(frame.parentElement!.hasAttribute("data-wait")).toBe(false)
})
