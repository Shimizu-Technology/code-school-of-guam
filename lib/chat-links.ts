import { COURSE_LAUNCH, COURSE_INTEREST_HREF, PYTHON_SIGNUP } from './course-launch'
import { CSG_LEARN_URL, HAFA_CODE_URL } from './python-offer'
import { PHONE, PHONE_HREF } from './facts'

// Models supply a short tag, never a URL. A link enters the stream in one piece.
export const chatLinks = {
  python: ['Python Fundamentals', COURSE_LAUNCH.python.href],
  signup: [PYTHON_SIGNUP.label, PYTHON_SIGNUP.href],
  everyone: ['AI for Everyone', COURSE_LAUNCH['ai-for-everyone'].href],
  advanced: ['Advanced AI', COURSE_LAUNCH['advanced-ai'].href],
  courses: ['Compare courses', '/courses'],
  updates: ['Get course updates', COURSE_INTEREST_HREF],
  login: ['Hafa Class', CSG_LEARN_URL],
  editor: ['Hafa Code', HAFA_CODE_URL],
  teams: ['For Teams', '/for-teams'],
  archive: ['Bootcamp archive', '/programs'],
  privacy: ['Privacy notice', '/privacy'],
  contact: [PHONE, PHONE_HREF],
} as const

export function isChatLink(href: string | undefined) {
  return Object.values(chatLinks).some(([, url]) => href === url)
}

// Older clients send rendered Markdown back with follow-ups. Only assistant
// turns use this conversion. Visitor questions stay verbatim.
export function restoreChatTags(answer: string) {
  return answer.replace(/\[([^\]\n]*)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => {
    const match = Object.entries(chatLinks).find(([, [, url]]) =>
      href === url || (url.startsWith('/') && href === `https://codeschoolofguam.com${url}`))
    return match ? `{{${match[0]}}}` : label
  })
}

// Remove a repeated lead-in only when followed by the same approved link.
// Preserve introductions on other topics and any text inside code examples.
export function dedupeLinkLabels(markdown: string) {
  if (!markdown.includes('](') || markdown.includes('```') || markdown.includes('~~~')) return markdown
  for (const [label, href] of Object.values(chatLinks)) {
    const link = `[${label}](${href})`
    markdown = markdown.replaceAll(`${label} here: ${link}`, link).replaceAll(`${label}: ${link}`, link)
  }
  return markdown
}
