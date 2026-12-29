// app/layout.tsx

import "./globals.css"
import { ReactNode } from "react"
import { PostHogProvider } from './providers'
import { DirectionFont, SiteOnly } from './site-only'
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Metadata, Viewport } from "next"
import { ChatButton } from '@/components/chat-button'
import { buildSocialMetadata, SOCIAL_CARD_PATH } from '@/lib/metadata'
import { COURSE_LAUNCH, COURSE_LAUNCH_WINDOW, courseDescription } from "@/lib/course-launch"
import { SITE_PROMISE } from "@/lib/python-offer"

export const metadata: Metadata = {
  title: {
    default: "Code School of Guam — Practical Coding & AI Courses",
    template: "%s | Code School of Guam"
  },
  description: `${SITE_PROMISE} Explore three self-paced courses with planned openings from ${COURSE_LAUNCH_WINDOW}.`,
  keywords: "Code School, Guam, Programming, Python, AI Courses, AI for Everyone, Learn to Code Guam",
  authors: [{ name: "Code School of Guam" }],
  creator: "Leon Shimizu",
  metadataBase: new URL('https://codeschoolofguam.com'),
  ...buildSocialMetadata({
    title: "Code School of Guam — Practical Coding & AI Courses",
    description: `${SITE_PROMISE} Explore three self-paced courses with planned openings from ${COURSE_LAUNCH_WINDOW}.`,
  }),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/CSG-Logo.png',
    apple: '/CSG-Logo.png',
  },
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Lets the chat launcher and window use env(safe-area-inset-*) on notched phones.
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: '#faf7f0',
}

// JSON-LD Structured Data
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: 'Code School of Guam',
  description: SITE_PROMISE,
  url: 'https://codeschoolofguam.com',
  logo: 'https://codeschoolofguam.com/CSG-Logo.png',
  image: `https://codeschoolofguam.com${SOCIAL_CARD_PATH}`,
  telephone: '+1-671-483-0219',
  email: 'codeschoolofguam@gmail.com',
  areaServed: 'Guam',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Guam',
    addressRegion: 'GU',
    addressCountry: 'US',
  },
  founder: {
    '@type': 'Person',
    name: 'Leon Shimizu',
  },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Coding and AI Courses',
    itemListElement: [
      {
        '@type': 'Course',
        name: 'Python Fundamentals',
        description: courseDescription(COURSE_LAUNCH.python),
        url: 'https://codeschoolofguam.com/courses/python-fundamentals',
        provider: {
          '@type': 'Organization',
          name: 'Code School of Guam',
        },
      },
      {
        '@type': 'Course',
        name: 'AI for Everyone',
        description: courseDescription(COURSE_LAUNCH["ai-for-everyone"]),
        url: 'https://codeschoolofguam.com/courses/ai-for-everyone',
        provider: {
          '@type': 'Organization',
          name: 'Code School of Guam',
        },
      },
      {
        '@type': 'Course',
        name: 'Advanced AI',
        description: courseDescription(COURSE_LAUNCH["advanced-ai"]),
        url: 'https://codeschoolofguam.com/courses/advanced-ai',
        provider: {
          '@type': 'Organization',
          name: 'Code School of Guam',
        },
      },
    ],
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <SiteOnly>
          <link rel="preload" href="/fonts/manrope-latin-variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
          <link rel="preload" href="/fonts/newsreader-latin-variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        </SiteOnly>
        <DirectionFont />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>

      <body className="font-sans min-h-screen bg-background text-foreground">
        <noscript><p className="bg-[#eee7da] px-4 py-3 text-center text-sm">You can explore the school without JavaScript. For updates or questions, email <a href="mailto:codeschoolofguam@gmail.com" className="underline">codeschoolofguam@gmail.com</a>.</p></noscript>
        <SiteOnly><a href="#main-content" className="skip-link">Skip to content</a></SiteOnly>
        <PostHogProvider>
          <div id="root" className="flex flex-col min-h-screen">
            <SiteOnly><SiteHeader /></SiteOnly>
            <main id="main-content" tabIndex={-1} className="grow">
              {children}
            </main>
            <SiteOnly><SiteFooter /></SiteOnly>
          </div>
          {/* Chatbot - fixed position in the bottom-right corner */}
          <SiteOnly><ChatButton /></SiteOnly>
        </PostHogProvider>
      </body>
    </html>
  )
}
