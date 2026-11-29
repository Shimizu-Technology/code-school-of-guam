import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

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

  it('initializes PostHog with privacy-masked replay, strips fragments, and allowlists safe pageview query params', async () => {
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', 'phc_test_key')
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_HOST', 'https://us.i.posthog.com')

    const { PostHogProvider, sanitizePostHogProperties } = await import('@/app/providers')
    render(
      <PostHogProvider>
        <div>content</div>
      </PostHogProvider>,
    )

    expect(initMock).toHaveBeenCalledWith(
      'phc_test_key',
      expect.objectContaining({
        api_host: 'https://us.i.posthog.com',
        disable_session_recording: false,
        session_recording: {
          maskAllInputs: true,
          maskTextSelector: '.cm-content, .home-term, .csg-chat-window, [data-ph-mask]',
        },
        sanitize_properties: sanitizePostHogProperties,
      }),
    )

    // Pageview forwards only allowlisted params (course, utm_*), never email/token.
    expect(captureMock).toHaveBeenCalledWith('$pageview', {
      $current_url: `${window.origin}/courses?course=python&utm_source=test`,
    })

    // Sanitizer strips URL fragments such as Hafa Code #project= payloads.
    const sanitized = sanitizePostHogProperties({
      $el_href: 'https://code.shimizu-technology.com/?lang=python#project=eyJjb2RlIjoic2VjcmV0In0',
      $current_url: 'https://codeschoolofguam.com/#courses',
      other: 'kept',
    })
    expect(sanitized).toEqual({
      $el_href: 'https://code.shimizu-technology.com/?lang=python',
      $current_url: 'https://codeschoolofguam.com/',
      other: 'kept',
    })
  })
})
