import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'

vi.mock('next/dynamic', () => ({ default: () => () => <div role="dialog" aria-label="CSG Assistant" /> }))
vi.mock('next/navigation', () => ({ usePathname: () => '/courses' }))
vi.mock('next/image', () => ({ default: (props: Record<string, unknown>) => <img alt="" {...props} /> }))

import { ChatButton } from '../components/chat-button'
import { SiteHeader } from '../components/site-header'

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('scrollY', 0)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    if (this.matches('.chat-dock')) return new DOMRect(374, 828, 0, 0)
    if (this.matches('.chat-launcher')) return new DOMRect(210, 780, 164, 48)
    return new DOMRect()
  })
})
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

function setup() {
  render(<><div id="root"><SiteHeader /><form name="partner-inquiry" data-netlify="true"><input /></form></div><ChatButton /></>)
  return screen.getByRole('button', { name: 'Ask a question' })
}

test('one labelled floating launcher is available immediately and becomes compact on scroll', () => {
  const launcher = setup()
  expect(launcher.closest('header')).toBeNull()
  expect(launcher.textContent).toBe('Ask a question')
  expect(launcher.hasAttribute('data-visible')).toBe(true)
  expect(launcher.hasAttribute('data-compact')).toBe(false)
  vi.stubGlobal('scrollY', 1)
  fireEvent.scroll(window)
  expect(launcher.hasAttribute('data-compact')).toBe(true)
  expect(launcher.getAttribute('aria-label')).toBe('Ask a question')
})

test('ordinary controls scroll past, while a form or a focused field hides the launcher', () => {
  const launcher = setup()
  const form = document.querySelector('form')!
  const link = document.querySelector('a')!
  link.getBoundingClientRect = () => new DOMRect(20, 750, 340, 400)
  fireEvent.resize(window)
  expect(launcher.style.transform).toBe('translateY(0px)')
  expect(launcher.hasAttribute('data-visible')).toBe(true)
  form.getBoundingClientRect = link.getBoundingClientRect
  vi.stubGlobal('scrollY', 900)
  fireEvent.scroll(window)
  expect(launcher.hasAttribute('data-visible')).toBe(false)
  form.getBoundingClientRect = () => new DOMRect()
  const field = screen.getByRole('textbox')
  field.focus()
  expect(launcher.hasAttribute('data-visible')).toBe(false)
  field.blur()
  expect(launcher.hasAttribute('data-visible')).toBe(true)
})

test('closing after rotation returns focus to the launcher', () => {
  const launcher = setup()
  fireEvent.click(launcher)
  expect(screen.getByRole('dialog')).toBeTruthy()
  fireEvent.resize(window)
  fireEvent(window, new CustomEvent('csg-chat-close'))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(launcher)
})

test('opening the phone menu closes chat without stealing focus', () => {
  const launcher = setup()
  fireEvent.click(launcher)
  const menu = document.querySelector<HTMLDetailsElement>('.top-menu')!
  menu.open = true
  menu.querySelector('summary')!.focus()
  fireEvent(menu, new Event('toggle'))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(menu.querySelector('summary'))
  expect(launcher.hasAttribute('data-visible')).toBe(false)
})
