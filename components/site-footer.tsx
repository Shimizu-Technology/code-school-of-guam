import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Mail, Phone } from "lucide-react"
import { COURSE_INTEREST_HREF, CSG_LEARN_URL, SITE_PROMISE } from "@/lib/python-offer"

const footerLinks = [
  ["Courses", "/courses"],
  ["Python Fundamentals", "/courses/python-fundamentals"],
  ["AI for Everyone", "/courses/ai-for-everyone"],
  ["Advanced AI", "/courses/advanced-ai"],
  ["Student Work", "/projects"],
  ["About", "/about"],
  ["For Teams", "/for-teams"],
  ["FAQ", "/faq"],
  ["Bootcamp Archive", "/programs"],
  ["Privacy Notice", "/privacy"],
] as const

export function SiteFooter() {
  return (
    <footer className="bg-[#080e19] text-white">
      <div className="container mx-auto px-4 py-12 sm:px-8 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.9fr_0.8fr]">
          <div className="max-w-md">
            <div className="flex items-center gap-3">
              <Image src="/CSG-Logo.png" alt="Code School of Guam" width={40} height={40} className="rounded-md" />
              <span className="text-lg font-bold">Code School of Guam</span>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-slate-400">{SITE_PROMISE}</p>
            <a href="https://shimizu-technology.com" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-ruby-300 hover:text-ruby-200">
              In partnership with Shimizu Technology <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <div>
            <p className="csg-label text-slate-400">Explore</p>
            <div className="mt-2 grid grid-cols-2 gap-x-6 text-sm">
              {footerLinks.map(([label, href]) => (
                <Link key={href} href={href} className="inline-flex min-h-11 items-center text-slate-300 hover:text-white">
                  {label}
                </Link>
              ))}
              <a
                href={CSG_LEARN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 text-slate-300 hover:text-white"
              >
                <span>Student Login <span className="whitespace-nowrap">(Hafa Class)</span></span> <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
          <div>
            <p className="csg-label text-slate-400">Contact</p>
            <div className="mt-2 space-y-0.5 text-sm">
              <a href="mailto:codeschoolofguam@gmail.com" className="flex min-h-11 items-center gap-2 text-slate-300 hover:text-white">
                <Mail className="h-4 w-4 text-ruby-400" aria-hidden="true" />codeschoolofguam@gmail.com
              </a>
              <a href="tel:+16714830219" className="flex min-h-11 items-center gap-2 text-slate-300 hover:text-white">
                <Phone className="h-4 w-4 text-ruby-400" aria-hidden="true" />(671) 483-0219
              </a>
            </div>
            <Link href={COURSE_INTEREST_HREF} className="csg-press mt-4 inline-flex min-h-11 items-center gap-2 rounded-md bg-ruby-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-ruby-500 active:bg-ruby-800">
              Join the interest list <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:justify-between">
          <span>© Code School of Guam</span>
          <span>Built in Guam</span>
        </div>
      </div>
    </footer>
  )
}
