import Link from "next/link"
import { FaqAnswer } from "@/components/site/faq-answer"
import { OpenAnswer } from "@/components/site/open-answer"
import { Join, LIST_NOTE, Questions } from "@/components/site/parts"
import { faqGroups } from "@/data/faq"
import { advanced, EMAIL, everyone, PHONE, PHONE_HREF, python } from "@/lib/facts"

export default function FAQPage() {
  return (
    <div>
      <section className="d-night i-hero i-plain">
        <div className="d-wrap i-lead">
          <p className="d-note"># questions</p>
          <h1>What people ask before they start</h1>
          <p>Dates, prices and what you need are on each course’s page: <Link href={python.href}>{python.title}</Link>, <Link href={everyone.href}>{everyone.title}</Link> and <Link href={advanced.href}>{advanced.title}</Link>.</p>
          <p>Something missing? Call <a href={PHONE_HREF}>{PHONE}</a> or write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
        </div>
      </section>
      <OpenAnswer />
      <div className="d-day i-band">
        <div className="d-wrap i-faq">
          {faqGroups.map(({ id, title, items }) => (
            <section key={id} id={id} className="i-asks" aria-labelledby={`${id}-title`}>
              <h2 id={`${id}-title`}>{title}</h2>
              <Questions items={items.map((item) => ({ q: item.question, id: item.id, a: <FaqAnswer item={item} /> }))} />
            </section>
          ))}
        </div>
      </div>
      <Join hour={21} title="Ready when you are">{LIST_NOTE}</Join>
    </div>
  )
}
