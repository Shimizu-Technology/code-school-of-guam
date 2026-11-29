'use client'

import { usePathname, useSearchParams } from "next/navigation"
import { useEffect, Suspense } from "react"
import { usePostHog } from 'posthog-js/react'

import posthog from 'posthog-js'
import { PostHogProvider as PHProvider } from 'posthog-js/react'

const ALLOWED_PAGEVIEW_PARAMS = new Set([
  'course',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
])

export function buildSafePageviewUrl(origin: string, pathname: string, searchParams: URLSearchParams): string {
  const safe = new URLSearchParams()
  searchParams.forEach((value, key) => {
    if (ALLOWED_PAGEVIEW_PARAMS.has(key.toLowerCase())) {
      safe.append(key, value)
    }
  })
  const query = safe.toString()
  return query ? `${origin}${pathname}?${query}` : `${origin}${pathname}`
}

export function sanitizePostHogProperties(properties: Record<string, unknown>): Record<string, unknown> {
  const next = { ...properties }
  for (const key of ['$current_url', '$pathname', '$referrer', '$el_href', 'href']) {
    const value = next[key]
    if (typeof value === 'string' && value.includes('#')) {
      next[key] = value.split('#')[0]
    }
  }
  return next
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY
    if (!posthogKey) return

    posthog.init(posthogKey, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
      person_profiles: 'identified_only',
      capture_pageview: false, // Disable automatic pageview capture, as we capture manually
      disable_session_recording: false,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: '.cm-content, .home-term, .csg-chat-window, [data-ph-mask]',
      },
      sanitize_properties: sanitizePostHogProperties,
      disable_surveys: true,
    })
  }, [])

  return (
    <PHProvider client={posthog}>
      <SuspendedPostHogPageView />
      {children}
    </PHProvider>
  )
}

function PostHogPageView() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const posthog = usePostHog()

  // Track pageviews with only allowlisted query parameters and never URL fragments.
  useEffect(() => {
    if (pathname && posthog && process.env.NEXT_PUBLIC_POSTHOG_KEY) {
      const url = buildSafePageviewUrl(window.origin, pathname, searchParams)
      posthog.capture('$pageview', { '$current_url': url })
    }
  }, [pathname, searchParams, posthog])

  return null
}

// Wrap PostHogPageView in Suspense to avoid the useSearchParams usage above
// from de-opting the whole app into client-side rendering
// See: https://nextjs.org/docs/messages/deopted-into-client-rendering
function SuspendedPostHogPageView() {
  return (
    <Suspense fallback={null}>
      <PostHogPageView />
    </Suspense>
  )
}
