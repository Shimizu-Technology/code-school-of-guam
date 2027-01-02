import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CaptureResult } from 'posthog-js'

const initMock = vi.fn()
const captureMock = vi.fn()

vi.mock('next/navigation', () => ({
  usePathname: () => '/courses',
  useSearchParams: () => new URLSearchParams('course=python&utm_source=test&email=secret@example.com&token=abc'),
}))

vi.mock('posthog-js', () => ({
  default: {
    init: initMock,
    capture: captureMock,
  },
}))

vi.mock('posthog-js/react', () => ({
  PostHogProvider: ({ children }: { children: React.ReactNode }) => children,
  usePostHog: () => ({ capture: captureMock }),
}))

describe('PostHogProvider', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    initMock.mockClear()
    captureMock.mockClear()
  })

  it('initializes PostHog with hash capture disabled, privacy-masked replay, and before_send URL sanitization', async () => {
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', 'phc_test_key')
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_HOST', 'https://us.i.posthog.com')

    const { PostHogProvider, maskReplayAttribute, sanitizePostHogEvent } = await import('@/app/providers')
    render(
      <PostHogProvider>
        <div>content</div>
      </PostHogProvider>,
    )

    expect(initMock).toHaveBeenCalledWith(
      'phc_test_key',
      expect.objectContaining({
        api_host: 'https://us.i.posthog.com',
        disable_capture_url_hashes: true,
        disable_session_recording: false,
        session_recording: expect.objectContaining({
          maskAllInputs: true,
          blockSelector: ".ph-no-capture, .ph-no-record",
          maskTextSelector: '.cm-content, .home-term, .csg-chat-window, [data-ph-mask]',
          maskAttributeFn: maskReplayAttribute,
        }),
        before_send: sanitizePostHogEvent,
      }),
    )

    const replay = initMock.mock.calls[0][1].session_recording
    expect(replay.maskCapturedNetworkRequestFn({
      name: `${window.origin}/api/chat`, method: 'POST', requestBody: 'question', responseBody: 'answer',
    })).toBeNull()
    expect(replay.maskCapturedNetworkRequestFn({
      name: `${window.origin}/__forms.html`,
      method: 'POST',
      requestBody: 'email=private@example.invalid',
    })).toBeNull()

    // Pageview forwards only allowlisted params (course, utm_*), never email/token.
    expect(captureMock).toHaveBeenCalledWith('$pageview', {
      $current_url: `${window.origin}/courses?course=python&utm_source=test`,
    })

    // before_send strips disallowed query params and fragments from SDK-generated URLs,
    // autocapture elements, $set_once landing URLs, and replay meta snapshots.
    const sanitized = sanitizePostHogEvent({
      event: '$snapshot',
      properties: {
        $current_url: 'https://codeschoolofguam.com/courses?course=python&email=secret@example.com#course-interest',
        $session_entry_url: 'https://codeschoolofguam.com/?token=secret#project=abc',
        $set_once: {
          $initial_current_url: 'https://codeschoolofguam.com/?email=secret@example.com#frag',
        },
        $elements: [
          {
            tag_name: 'a',
            attr__href: 'https://code.shimizu-technology.com/?lang=python#project=eyJjb2RlIjoic2VjcmV0In0',
          },
        ],
        $snapshot_data: [
          {
            type: 4,
            data: {
              href: 'https://codeschoolofguam.com/courses?course=advanced-ai&email=pii@example.com#secret',
              width: 1440,
              height: 900,
            },
          },
        ],
      },
    } as unknown as CaptureResult)

    expect(sanitized?.properties?.$current_url).toBe('https://codeschoolofguam.com/courses?course=python')
    expect(sanitized?.properties?.$session_entry_url).toBe('https://codeschoolofguam.com/')
    expect((sanitized?.properties?.$set_once as Record<string, string>).$initial_current_url).toBe('https://codeschoolofguam.com/')
    expect((sanitized?.properties?.$elements as Array<Record<string, string>>)[0].attr__href).toBe('https://code.shimizu-technology.com/')
    expect((sanitized?.properties?.$snapshot_data as Array<{ data: { href: string } }>)[0].data.href).toBe(
      'https://codeschoolofguam.com/courses?course=advanced-ai',
    )

    // Replay attribute masking strips Hafa Code fragments from serialized href attributes.
    expect(maskReplayAttribute('href', 'https://code.shimizu-technology.com/?lang=python#project=abc')).toBe(
      'https://code.shimizu-technology.com/',
    )
    expect(maskReplayAttribute('class', 'home-pill-ext')).toBe('home-pill-ext')
  })

  it('strips query strings from referrer fields and keeps the $direct sentinel', async () => {
    const { sanitizePostHogEvent } = await import('@/app/providers')
    const event = {
      event: '$pageview',
      properties: {
        $referrer: 'https://codeschoolofguam.com/courses?email=secret@example.com&course=python',
        $session_entry_referrer: 'https://codeschoolofguam.com/courses?email=secret@example.com',
      },
    } as unknown as CaptureResult
    const cleaned = sanitizePostHogEvent(event)
    expect(cleaned?.properties.$referrer).toBe('https://codeschoolofguam.com/courses?course=python')
    expect(cleaned?.properties.$session_entry_referrer).toBe('https://codeschoolofguam.com/courses')

    const direct = sanitizePostHogEvent({
      event: '$pageview',
      properties: { $referrer: '$direct', $session_entry_referrer: '$direct' },
    } as unknown as CaptureResult)
    expect(direct?.properties.$referrer).toBe('$direct')
    expect(direct?.properties.$session_entry_referrer).toBe('$direct')
  })
})
