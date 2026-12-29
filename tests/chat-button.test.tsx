import { afterEach, expect, test, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'

vi.mock('next/dynamic', () => ({ default: () => () => <div role="dialog" aria-label="CSG Assistant" /> }))
vi.mock('next/navigation', () => ({ usePathname: () => '/courses' }))
vi.mock('next/image', () => ({ default: (props: Record<string, unknown>) => <img alt="" {...props} /> }))

import { ChatButton } from '../components/chat-button'
import { SiteHeader } from '../components/site-header'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const stubWidth = (desktop: boolean) => vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: desktop, addEventListener: vi.fn(), removeEventListener: vi.fn() })))

test('the launcher stays mounted, fades in after scrolling, stays desktop-only, and has no attention pulse', () => {
  stubWidth(true)
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
  const { container } = render(<ChatButton />)
  const launcher = screen.getByRole('button', { hidden: true, name: 'Open chat' })
  expect(launcher.getAttribute('data-visible')).toBe('false')
  expect(launcher.getAttribute('aria-expanded')).toBe('false')
  expect(launcher.className).toContain('invisible')
  expect(launcher.className).toContain('hidden')
  expect(launcher.className).toContain('lg:flex')
  expect(launcher.className).not.toContain('transition-all')
  expect(container.querySelector('.animate-ping')).toBeNull()

  Object.defineProperty(window, 'scrollY', { configurable: true, value: 900 })
  fireEvent.scroll(window)
  expect(launcher.getAttribute('data-visible')).toBe('true')
  expect(launcher.className).toContain('opacity-100')
  expect(launcher.className).toContain('active:scale-[0.97]')

  fireEvent.click(launcher)
  expect(screen.getByRole('dialog', { name: 'CSG Assistant' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Close chat' })).toBe(launcher)
  expect(launcher.getAttribute('aria-expanded')).toBe('true')
})

test('the mobile header chat button opens and closes the shared chat window and restores focus', () => {
  stubWidth(false)
  render(
    <>
      <SiteHeader />
      <ChatButton />
    </>
  )
  const headerButtons = screen.getAllByRole('button', { hidden: true, name: 'Open chat' })
  const headerChatButton = headerButtons.find((el) => el.closest('header'))!
  expect(headerChatButton).toBeTruthy()
  expect(headerChatButton.className).toBe('top-chat')
  expect(readFileSync('app/inner.css', 'utf8')).toMatch(/^\.top-chat \{[^}]*width: 44px; height: 44px;/m)
  expect(headerChatButton.getAttribute('aria-expanded')).toBe('false')

  fireEvent.click(headerChatButton)
  expect(screen.getByRole('dialog', { name: 'CSG Assistant' })).toBeTruthy()
  expect(headerChatButton.getAttribute('aria-label')).toBe('Close chat')
  expect(headerChatButton.getAttribute('aria-expanded')).toBe('true')

  fireEvent.click(headerChatButton)
  expect(screen.queryByRole('dialog', { name: 'CSG Assistant' })).toBeNull()
  expect(headerChatButton.getAttribute('aria-label')).toBe('Open chat')
  expect(document.activeElement).toBe(headerChatButton)
})

test.each([
  ['phone to desktop', false, true],
  ['desktop to phone', true, false],
])('closing after a resize from %s focuses the chat button that is on screen', (_label, openedOnDesktop, closedOnDesktop) => {
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
  stubWidth(openedOnDesktop)
  render(
    <>
      <SiteHeader />
      <ChatButton />
    </>
  )
  const buttons = screen.getAllByRole('button', { hidden: true, name: 'Open chat' })
  const header = buttons.find((el) => el.closest('header'))!
  const launcher = buttons.find((el) => !el.closest('header'))!
  fireEvent.click(openedOnDesktop ? launcher : header)
  expect(screen.getByRole('dialog', { name: 'CSG Assistant' })).toBeTruthy()

  stubWidth(closedOnDesktop)
  fireEvent(window, new CustomEvent('csg-chat-close'))
  expect(screen.queryByRole('dialog', { name: 'CSG Assistant' })).toBeNull()
  expect(document.activeElement).toBe(closedOnDesktop ? launcher : header)
  if (closedOnDesktop) expect(launcher.getAttribute('data-visible')).toBe('true')
})

test('opening the phone menu closes the chat and keeps focus with the menu', () => {
  stubWidth(false)
  const { container } = render(
    <>
      <SiteHeader />
      <ChatButton />
    </>
  )
  fireEvent.click(screen.getAllByRole('button', { hidden: true, name: 'Open chat' }).find((el) => el.closest('header'))!)
  expect(screen.getByRole('dialog', { name: 'CSG Assistant' })).toBeTruthy()
  const menu = container.querySelector<HTMLDetailsElement>('.top-menu')!
  menu.open = true
  fireEvent(menu, new Event('toggle'))
  expect(screen.queryByRole('dialog', { name: 'CSG Assistant' })).toBeNull()
  expect(menu.open).toBe(true)
})
