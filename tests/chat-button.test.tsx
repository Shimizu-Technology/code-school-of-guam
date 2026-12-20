import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'

vi.mock('next/dynamic', () => ({ default: () => () => <div role="dialog" aria-label="CSG Assistant" /> }))
vi.mock('next/navigation', () => ({ usePathname: () => '/courses' }))
vi.mock('next/image', () => ({ default: (props: Record<string, unknown>) => <img alt="" {...props} /> }))

import { ChatButton } from '../components/chat-button'
import { SiteHeader } from '../components/site-header'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

test('the launcher stays mounted, fades in after scrolling, stays desktop-only, and has no attention pulse', () => {
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
  const { container } = render(<ChatButton />)
  const launcher = screen.getByRole('button', { hidden: true, name: 'Open chat' })
  expect(launcher.getAttribute('data-visible')).toBe('false')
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
})

test('the mobile header chat button opens and closes the shared chat window and restores focus', () => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })))
  render(
    <>
      <SiteHeader />
      <ChatButton />
    </>
  )
  const headerButtons = screen.getAllByRole('button', { hidden: true, name: 'Open chat' })
  const headerChatButton = headerButtons.find((el) => el.closest('header'))!
  expect(headerChatButton).toBeTruthy()
  expect(headerChatButton.className).toContain('h-11')
  expect(headerChatButton.className).toContain('w-11')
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
