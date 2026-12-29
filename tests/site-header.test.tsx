import { afterEach, expect, test, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { SiteHeader } from '../components/site-header'

vi.mock('next/navigation', () => ({ usePathname: () => '/courses/python-fundamentals' }))

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const text = (links: HTMLElement[]) => links.map((link) => link.textContent?.trim())

test('navigation matches the approved menu order and identifies the current path', () => {
  render(<SiteHeader />)
  const nav = within(screen.getByRole('navigation', { name: 'Main navigation' }))
  expect(text(nav.getAllByRole('link'))).toEqual(['Courses', 'Student work', 'For teams', 'About', 'Student login'])
  expect(nav.getByRole('link', { name: 'Courses' }).getAttribute('aria-current')).toBe('page')
  expect(nav.getByRole('link', { name: 'Student work' }).getAttribute('aria-current')).toBeNull()
  expect(nav.getByRole('link', { name: 'For teams' }).getAttribute('href')).toBe('/for-teams')
  expect(nav.getByRole('link', { name: 'Student login' }).getAttribute('href')).toBe('https://learn.codeschoolofguam.com/')
  expect(screen.getByRole('link', { name: 'Code School of Guam' }).getAttribute('href')).toBe('/')
  for (const cta of screen.getAllByRole('link', { hidden: true, name: 'Join the course list' })) expect(cta.getAttribute('href')).toBe('/courses#course-interest')
})

test('the phone menu has every page, and closes on Escape, a tap outside, or choosing a link', () => {
  const { container } = render(<><SiteHeader /><p>outside</p></>)
  const menu = container.querySelector<HTMLDetailsElement>('.top-menu')!
  const links = Array.from(menu.querySelectorAll('a'))
  expect(text(links)).toEqual(['Join the course list', 'Courses', 'Student work', 'For teams', 'About', 'Questions', 'Bootcamp archive', 'Privacy', 'Student login'])

  menu.open = true
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(menu.open).toBe(false)
  expect(document.activeElement).toBe(menu.querySelector('summary'))

  menu.open = true
  fireEvent.pointerDown(links[1])
  expect(menu.open).toBe(true)
  fireEvent.pointerDown(screen.getByText('outside'))
  expect(menu.open).toBe(false)

  // A tap on the page lands on the sheet over it, and so does a finger that starts to scroll.
  const sheet = menu.querySelector('.top-away')!
  for (const end of [fireEvent.click, fireEvent.pointerCancel]) {
    menu.open = true
    fireEvent.pointerDown(sheet)
    // Closing this early would let the rest of the tap through to the page.
    expect(menu.open).toBe(true)
    end(sheet)
    expect(menu.open).toBe(false)
  }

  menu.open = true
  links[1].addEventListener('click', (event) => event.preventDefault())
  fireEvent.click(links[1])
  expect(menu.open).toBe(false)
})

test('header controls are at least 44px tall', () => {
  const css = readFileSync('app/inner.css', 'utf8')
  for (const control of ['.top-chat', '.top-quick', '.top-menu summary', '.top-menu nav a', '.top-brand']) {
    const sizes = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(([, selector]) => selector.split(',').some((one) => one.trim() === control))
      .flatMap(([, , rules]) => [...rules.matchAll(/(?:^|[;\s])(?:min-)?height:\s*(\d+)px/g)].map((match) => Number(match[1])))
    expect(Math.max(0, ...sizes), control).toBeGreaterThanOrEqual(44)
  }
})
