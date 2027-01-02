import type { Metadata } from "next"
import { COURSE_LAUNCH } from "./course-launch"

/** The share cards, drawn by scripts/make-share-cards.mjs. */
const CARDS = {
  home: "Code School of Guam. Where Guam learns to code.",
  "python-fundamentals": `Code School of Guam. Python Fundamentals, for anyone 13 or older who’s new to programming. ${COURSE_LAUNCH.python.opening} (Guam time).`,
  "ai-for-everyone": "Code School of Guam. AI for Everyone, for adults new to AI, including older adults.",
  "advanced-ai": "Code School of Guam. Advanced AI, for working adults who already use chat AI.",
} as const

const cardPath = (card: keyof typeof CARDS) => `/images/share/${card}.png`
export const SOCIAL_CARD_PATH = cardPath("home")

export function buildSocialMetadata({
  title,
  description,
  url,
  card = "home",
}: {
  title: string
  description: string
  url?: string
  card?: keyof typeof CARDS
}): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      title,
      description,
      ...(url ? { url } : {}),
      siteName: "Code School of Guam",
      images: [{ url: cardPath(card), width: 1200, height: 630, alt: CARDS[card] }],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [cardPath(card)],
    },
  }
}
