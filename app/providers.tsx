'use client'

import { usePathname, useSearchParams } from "next/navigation"
import { useEffect, Suspense } from "react"
import { usePostHog } from 'posthog-js/react'

import posthog, { type CaptureResult } from 'posthog-js'
import { PostHogProvider as PHProvider } from 'posthog-js/react'

const ALLOWED_PAGEVIEW_PARAMS = new Set([
  'course',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
])

const URL_PROPERTY_KEYS = [
  '$current_url',
  '$session_entry_url',
  '$session_entry_referrer',
  '$referrer',
  '$initial_current_url',
  '$initial_referrer',
  '$el_href',
  'href',
] as const

export function sanitizeAnalyticsUrl(rawUrl: string): string {
  if (!rawUrl) return rawUrl
  const trimmed = rawUrl.trim()
  if (!trimmed || trimmed.startsWith('mailto:') || trimmed.startsWith('tel:')) {
    return trimmed
  }
  if (trimmed.startsWith('#')) {
    return ''
  }
  // PostHog records direct traffic as the literal sentinel "$direct".
  if (trimmed === '$direct') {
    return trimmed
  }

  const isRelative = trimmed.startsWith('/') && !trimmed.startsWith('//')
  try {
    const parsed = new URL(trimmed, 'https://codeschoolofguam.com')
    const safeParams = new URLSearchParams()
    parsed.searchParams.forEach((value, key) => {
      if (ALLOWED_PAGEVIEW_PARAMS.has(key.toLowerCase())) {
        safeParams.append(key, value)
      }
    })
    const query = safeParams.toString()
    if (isRelative) {
      return query ? `${parsed.pathname}?${query}` : parsed.pathname
    }
    return `${parsed.origin}${parsed.pathname}${query ? `?${query}` : ''}`
  } catch {
    return trimmed.split('#')[0].split('?')[0]
  }
}

export function buildSafePageviewUrl(origin: string, pathname: string, searchParams: URLSearchParams): string {
  const query = searchParams.toString()
  return sanitizeAnalyticsUrl(query ? `${origin}${pathname}?${query}` : `${origin}${pathname}`)
}

function sanitizeUrlFields(record: Record<string, unknown>): Record<string, unknown> {
  const next: Record<string, unknown> = { ...record }
  for (const key of URL_PROPERTY_KEYS) {
    if (typeof next[key] === 'string') {
      next[key] = sanitizeAnalyticsUrl(next[key] as string)
    }
  }
  return next
}

function sanitizeSnapshotItem(item: unknown): unknown {
  if (!item || typeof item !== 'object') return item
  const entry = item as Record<string, unknown>
  if (!entry.data || typeof entry.data !== 'object') return item
  const data = entry.data as Record<string, unknown>
  let changed = false
  const nextData: Record<string, unknown> = { ...data }

  if (typeof nextData.href === 'string') {
    nextData.href = sanitizeAnalyticsUrl(nextData.href)
    changed = true
  }
  if (nextData.payload && typeof nextData.payload === 'object') {
    const payload = nextData.payload as Record<string, unknown>
    if (typeof payload.href === 'string') {
      nextData.payload = { ...payload, href: sanitizeAnalyticsUrl(payload.href) }
      changed = true
    }
  }
  return changed ? { ...entry, data: nextData } : item
}

export function sanitizePostHogEvent(event: CaptureResult | null): CaptureResult | null {
  if (!event) return event
  const properties = event.properties ? sanitizeUrlFields(event.properties) : undefined
  if (!properties) return event

  for (const nestedKey of ['$set', '$set_once'] as const) {
    if (properties[nestedKey] && typeof properties[nestedKey] === 'object') {
      properties[nestedKey] = sanitizeUrlFields(properties[nestedKey] as Record<string, unknown>)
    }
  }

  if (Array.isArray(properties.$elements)) {
    properties.$elements = properties.$elements.map((el) => {
      if (!el || typeof el !== 'object') return el
      const nextEl = { ...(el as Record<string, unknown>) }
      if (typeof nextEl.href === 'string') nextEl.href = sanitizeAnalyticsUrl(nextEl.href)
      if (typeof nextEl.attr__href === 'string') nextEl.attr__href = sanitizeAnalyticsUrl(nextEl.attr__href)
      return nextEl
    })
  }

  if (Array.isArray(properties.$snapshot_data)) {
    properties.$snapshot_data = properties.$snapshot_data.map(sanitizeSnapshotItem)
  }

  return { ...event, properties }
}

// maskTextSelector hides text only. Where a program can be changed, these attributes repeat what was typed.
const TYPED_ATTRIBUTES = new Set(['aria-label', 'aria-valuetext', 'aria-valuenow', 'value'])

export function maskReplayAttribute(name: string, value: string, element?: Element): string {
  if (name === 'href') return sanitizeAnalyticsUrl(value)
  if (TYPED_ATTRIBUTES.has(name) && element?.closest?.('[data-ph-mask]')) return value.replace(/\S/g, '*')
  return value
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY
    if (!posthogKey) return

    posthog.init(posthogKey, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
      person_profiles: 'identified_only',
      capture_pageview: false, // Disable automatic pageview capture, as we capture manually
      disable_capture_url_hashes: true,
      disable_session_recording: false,
      session_recording: {
        maskAllInputs: true,
        blockSelector: ".ph-no-capture, .ph-no-record",
        maskTextSelector: '.cm-content, .home-term, .csg-chat-window, [data-ph-mask]',
        maskAttributeFn: maskReplayAttribute,
        maskCapturedNetworkRequestFn: (request) => {
          if (typeof request.name !== 'string') return request
          const name = sanitizeAnalyticsUrl(request.name)
          if (/(?:^|\/)(?:__forms\.html|api\/chat\/?)(?:[?#]|$)/.test(name)) return null
          return { ...request, name }
        },
      },
      before_send: sanitizePostHogEvent,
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
