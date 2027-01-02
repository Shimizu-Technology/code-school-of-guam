import { fromMarkdown } from 'mdast-util-from-markdown'
import { visit } from 'unist-util-visit'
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
  everyoneupdates: [COURSE_LAUNCH['ai-for-everyone'].updateLabel, COURSE_LAUNCH['ai-for-everyone'].interestHref],
  advancedupdates: [COURSE_LAUNCH['advanced-ai'].updateLabel, COURSE_LAUNCH['advanced-ai'].interestHref],
  login: ['Hafa Class', CSG_LEARN_URL],
  editor: ['Hafa Code', HAFA_CODE_URL],
  teams: ['For Teams', '/for-teams'],
  archive: ['Bootcamp archive', '/programs'],
  privacy: ['Privacy notice', '/privacy'],
  contact: [PHONE, PHONE_HREF],
} as const

// GFM also parses bare URLs, references and angle brackets as links. Only
// accept the exact Markdown the server creates when expanding an action tag.
export function isChatLink(href: string, source: string) {
  return Object.values(chatLinks).some(([label, url]) => href === url && source === `[${label}](${url})`)
}

// Inspect actual links so literal examples, including inline code and
// fenced Python, survive the next turn intact.
export function markdownLinks(answer: string) {
  const links: { start: number, end: number, source: string, href: string }[] = []
  if (!answer.includes('](')) return links
  visit(fromMarkdown(answer), 'link', node => {
    const start = node.position?.start.offset
    const end = node.position?.end.offset
    if (start === undefined || end === undefined) return
    const source = answer.slice(start, end)
    if (source.startsWith('[')) links.push({ start, end, source, href: node.url })
  })
  return links
}

// Older clients send rendered Markdown back with follow-ups. Only assistant
// turns use this conversion. Visitor questions stay verbatim.
export function restoreChatTags(answer: string) {
  // Replace from the right to keep the original Markdown offsets valid.
  for (const { start, end, source, href } of markdownLinks(answer).reverse()) {
    const match = Object.entries(chatLinks).find(([, [, url]]) =>
      href === url || (url.startsWith('/') && href === `https://codeschoolofguam.com${url}`))
    const replacement = match ? `{{${match[0]}}}` : source.slice(1, source.lastIndexOf(']'))
    answer = answer.slice(0, start) + replacement + answer.slice(end)
  }
  return answer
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
