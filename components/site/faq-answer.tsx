import { Fragment, type ReactNode } from "react"
import { faqGroups, type FaqItem } from "@/data/faq"

/** An answer from data/faq.ts, with its links put into the sentence. */
export function FaqAnswer({ item }: { item: FaqItem }) {
  let nodes: ReactNode[] = [item.answer]
  for (const { label, href } of item.links ?? []) {
    nodes = nodes.flatMap<ReactNode>((node, n) => {
      if (typeof node !== "string" || !node.includes(label)) return [node]
      const away = href.startsWith("https://")
      return node.split(label).flatMap<ReactNode>((part, i, all) => [
        <Fragment key={`${n}-${i}`}>{part}</Fragment>,
        ...(i < all.length - 1 ? [<a key={`${n}-${i}-a`} href={href} target={away ? "_blank" : undefined} rel={away ? "noopener noreferrer" : undefined}>{label}</a>] : []),
      ])
    })
  }
  return <p>{nodes}</p>
}

/** The same question and answer as /faq, for a page where it matters. The build stops if the question is gone. */
export function fromFaq(question: string) {
  const item = faqGroups.flatMap(({ items }) => items).find((i) => i.question === question)
  if (!item) throw new Error(`data/faq.ts has no question "${question}"`)
  return { q: item.question, a: <FaqAnswer item={item} /> }
}
