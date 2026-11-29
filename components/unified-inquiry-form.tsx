"use client"

import { FormEvent, Suspense, useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react"
import { COURSE_OPTIONS, type CourseKey } from "@/lib/python-offer"

export type InquiryMode = "course" | "bootcamp" | "partner"

type SubmitState = "idle" | "submitting" | "success" | "error"

const inputClass =
  "mt-2 min-h-12 w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-base font-normal text-slate-950 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700"

const selectClass =
  "mt-2 h-12 w-full rounded-md border border-slate-300 bg-white px-4 py-2 text-base font-normal text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700"

const AUDIENCE_ROLES = [
  "Myself (18 or older)",
  "My child or teen (I'm their parent or guardian)",
  "A school, team or community group",
] as const

const LEARNING_FORMATS = [
  "In person on Guam",
  "Live online, Guam time",
  "At my own pace online",
  "Any format",
] as const

const AI_AUDIENCES = [
  "For adults",
  "For older adults",
  "For teachers",
  "For families with children or teens",
  "I'm flexible",
] as const

const MODE_CONFIG: Record<
  InquiryMode,
  {
    chipLabel: string
    formName: string
    ariaLabel: string
    heading: string
    intro: string
    submitLabel: string
    successHeading: string
    successBody: string
    consentText: string
    footerNote: string
  }
> = {
  course: {
    chipLabel: "Courses interest list",
    formName: "focused-courses-interest",
    ariaLabel: "Course interest list",
    heading: "Get course updates",
    intro:
      "Choose the courses you're interested in. We'll email you when we have dates, pricing, or a class you can join. Enrollment opens separately.",
    submitLabel: "Join the interest list",
    successHeading: "You're on the list.",
    successBody:
      "We'll email you when we have dates or enrollment details for the courses you selected.",
    consentText: "Email me updates about the courses I selected.",
    footerNote: "Joining the interest list does not reserve a seat or charge you.",
  },
  bootcamp: {
    chipLabel: "Full bootcamp",
    formName: "next-cohort-interest",
    ariaLabel: "Full bootcamp updates list",
    heading: "Get full bootcamp updates",
    intro: "The March 2026 bootcamp is closed. Join the list to hear if we schedule another cohort.",
    submitLabel: "Join full bootcamp updates",
    successHeading: "You're on the bootcamp updates list.",
    successBody:
      "We'll email you if a future full bootcamp cohort is scheduled or when application details are ready.",
    consentText:
      "I agree to receive email updates about Code School of Guam's full bootcamp and related information sessions.",
    footerNote:
      "Interest list only, not an application or seat reservation. Future full bootcamp dates, schedule, and tuition have not been announced.",
  },
  partner: {
    chipLabel: "School or team workshop",
    formName: "partner-inquiry",
    ariaLabel: "Team and school workshop inquiry form",
    heading: "Tell us what your team needs",
    intro: "For Guam schools, companies, or community organizations exploring workshops or group training.",
    submitLabel: "Send team inquiry",
    successHeading: "We received your inquiry.",
    successBody: "Leon reads every note personally and will follow up by email.",
    consentText: "I agree to be contacted by Code School of Guam about this inquiry.",
    footerNote: "Leon reads every note personally. Or email codeschoolofguam@gmail.com.",
  },
}

const MODES: readonly InquiryMode[] = ["course", "partner", "bootcamp"]

function normalizeCourseParam(raw: string | null): CourseKey | null {
  if (!raw) return null
  const value = raw.toLowerCase()
  if (value === "python" || value === "python-fundamentals") return "Python Fundamentals"
  if (value === "ai-for-everyone" || value === "ai") return "AI for Everyone"
  if (value === "advanced-ai" || value === "ai-tools") return "Advanced AI"
  return null
}

function QueryCourseSync({ onQueryChange }: { onQueryChange: (course: CourseKey | null) => void }) {
  const searchParams = useSearchParams()
  const raw = searchParams.get("course")

  useEffect(() => {
    onQueryChange(normalizeCourseParam(raw))
  }, [raw, onQueryChange])

  return null
}

export function UnifiedInquiryForm({
  defaultMode = "course",
  defaultCourses,
  showHeading = true,
  readQueryCourse = false,
}: {
  defaultMode?: InquiryMode
  defaultCourses?: readonly CourseKey[]
  showHeading?: boolean
  readQueryCourse?: boolean
}) {
  const initialCourses = defaultCourses?.length ? [...defaultCourses] : ["Python Fundamentals" as CourseKey]
  const initialCoursesKey = initialCourses.join("|")
  const [mode, setMode] = useState<InquiryMode>(defaultMode)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [audienceRole, setAudienceRole] = useState<string>("")
  const [selectedCourses, setSelectedCourses] = useState<CourseKey[]>(initialCourses)
  const [selectedFormats, setSelectedFormats] = useState<string[]>([])
  const [courseError, setCourseError] = useState("")
  const [consent, setConsent] = useState(false)
  const [submitState, setSubmitState] = useState<SubmitState>("idle")
  const [submittedMode, setSubmittedMode] = useState<InquiryMode | null>(null)

  const statusHeadingRef = useRef<HTMLHeadingElement>(null)
  const firstCourseRef = useRef<HTMLInputElement>(null)
  const hadQueryCourseRef = useRef(false)
  const modeRef = useRef<InquiryMode>(defaultMode)
  modeRef.current = mode

  const handleQueryCourse = useCallback(
    (course: CourseKey | null) => {
      if (course) {
        hadQueryCourseRef.current = true
        if (modeRef.current !== "course") {
          setConsent(false)
          setMode("course")
        }
        setCourseError("")
        setSelectedCourses([course])
      } else if (hadQueryCourseRef.current) {
        hadQueryCourseRef.current = false
        setCourseError("")
        setSelectedCourses(initialCoursesKey.split("|") as CourseKey[])
      }
    },
    [initialCoursesKey],
  )

  useEffect(() => {
    if (submitState === "success") {
      statusHeadingRef.current?.focus()
    }
  }, [submitState])

  const config = MODE_CONFIG[mode]
  const isSubmitting = submitState === "submitting"
  const aiSelected = selectedCourses.includes("AI for Everyone")

  function toggleCourse(course: CourseKey) {
    setCourseError("")
    setSelectedCourses((prev) =>
      prev.includes(course) ? prev.filter((item) => item !== course) : [...prev, course],
    )
  }

  function toggleFormat(format: string) {
    setSelectedFormats((prev) =>
      prev.includes(format) ? prev.filter((item) => item !== format) : [...prev, format],
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mode === "course" && selectedCourses.length === 0) {
      setCourseError("Please choose at least one course.")
      firstCourseRef.current?.focus()
      return
    }

    const targetMode = mode
    setSubmitState("submitting")

    const form = event.currentTarget
    const body = new URLSearchParams()
    new FormData(form).forEach((value, key) => body.append(key, String(value)))
    if (targetMode === "course") {
      body.set("consent_timestamp", new Date().toISOString())
    }

    try {
      const response = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      })
      if (!response.ok) throw new Error("Submission failed")
      form.reset()
      setName("")
      setEmail("")
      setAudienceRole("")
      setSelectedCourses(initialCoursesKey.split("|") as CourseKey[])
      setSelectedFormats([])
      setCourseError("")
      setConsent(false)
      setSubmittedMode(targetMode)
      setSubmitState("success")
    } catch {
      setSubmitState("error")
    }
  }

  if (submitState === "success") {
    const successConfig = MODE_CONFIG[submittedMode ?? mode]
    return (
      <div className="border-l-4 border-green-600 bg-green-50 p-7" role="status">
        <CheckCircle2 className="h-8 w-8 text-green-700" aria-hidden="true" />
        <h3
          ref={statusHeadingRef}
          tabIndex={-1}
          className="mt-4 font-serif text-3xl font-semibold text-slate-950 focus:outline-none"
        >
          {successConfig.successHeading}
        </h3>
        <p className="mt-3 text-slate-700">{successConfig.successBody}</p>
        <button
          type="button"
          onClick={() => {
            setSubmittedMode(null)
            setSubmitState("idle")
          }}
          className="mt-5 min-h-11 font-bold text-ruby-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700"
        >
          Submit another response
        </button>
      </div>
    )
  }

  return (
    <div>
      {readQueryCourse ? (
        <Suspense fallback={null}>
          <QueryCourseSync onQueryChange={handleQueryCourse} />
        </Suspense>
      ) : null}
      {showHeading ? (
        <div className="mb-5">
          <p className="csg-label text-ruby-700">I&apos;m interested in</p>
          <h3 className="mt-2 font-serif text-3xl font-semibold text-slate-950">{config.heading}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{config.intro}</p>
        </div>
      ) : null}

      <div role="group" aria-label="Choose inquiry topic" className="mb-6 flex flex-wrap gap-2">
        {MODES.map((item) => {
          const selected = mode === item
          return (
            <button
              key={item}
              type="button"
              disabled={isSubmitting}
              aria-pressed={selected}
              onClick={() => {
                if (isSubmitting) return
                if (item !== mode) {
                  setMode(item)
                  setConsent(false)
                  setCourseError("")
                }
                setSubmitState("idle")
              }}
              className={`csg-press min-h-11 rounded-md border px-3.5 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60 ${
                selected
                  ? "border-ruby-700 bg-[#f7eeeb] text-ruby-800"
                  : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-950"
              }`}
            >
              {MODE_CONFIG[item].chipLabel}
            </button>
          )
        })}
      </div>

      <form
        name={config.formName}
        aria-label={config.ariaLabel}
        method="POST"
        data-netlify="true"
        data-netlify-honeypot="bot-field"
        onSubmit={handleSubmit}
        className="ph-no-capture space-y-5"
      >
        <input type="hidden" name="form-name" value={config.formName} />
        <p className="hidden" aria-hidden="true">
          <label>
            Do not fill this out: <input name="bot-field" tabIndex={-1} autoComplete="off" />
          </label>
        </p>

        {mode === "course" ? (
          <>
            <input type="hidden" name="courses" value={selectedCourses.join(", ")} />
            <input type="hidden" name="first_choice" value={selectedCourses[0] ?? ""} />
            <input type="hidden" name="learning_format" value={selectedFormats.join(", ")} />
            <input type="hidden" name="consent_timestamp" value="" />
            {!aiSelected ? <input type="hidden" name="ai_audience" value="" /> : null}

            <fieldset>
              <legend className="text-sm font-bold text-slate-900">
                Who are you looking for? <span className="text-ruby-700">*</span>
              </legend>
              <div className="mt-2.5 space-y-2">
                {AUDIENCE_ROLES.map((role) => (
                  <label
                    key={role}
                    className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3.5 py-2.5 text-sm font-medium ${
                      audienceRole === role
                        ? "border-ruby-700 bg-[#f7eeeb] text-slate-950"
                        : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="audience_role"
                      value={role}
                      required
                      checked={audienceRole === role}
                      onChange={() => setAudienceRole(role)}
                      className="h-4 w-4 shrink-0 accent-ruby-700"
                    />
                    <span>{role}</span>
                  </label>
                ))}
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-600">
                Under 18? Please ask a parent or guardian to join for you.
              </p>
              {audienceRole === "A school, team or community group" ? (
                <p className="mt-2 rounded-md border border-[#ded7c9] bg-[#faf7f0] px-3.5 py-2.5 text-xs leading-5 text-slate-700">
                  Planning a workshop for your organization? You can also{" "}
                  <Link href="/for-teams#partner-inquiry" className="font-bold text-ruby-800 underline underline-offset-2">
                    send a For Teams inquiry
                  </Link>{" "}
                  — or stay here to get individual course updates too.
                </p>
              ) : null}
            </fieldset>

            <fieldset aria-invalid={courseError ? true : undefined} aria-describedby={courseError ? "course-selection-error" : undefined}>
              <legend className="text-sm font-bold text-slate-900">
                Which courses interest you? <span className="text-ruby-700">*</span>
              </legend>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                {COURSE_OPTIONS.map((course, index) => {
                  const checked = selectedCourses.includes(course)
                  return (
                    <label
                      key={course}
                      className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2.5 text-sm font-semibold ${
                        checked
                          ? "border-ruby-700 bg-[#f7eeeb] text-ruby-900"
                          : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                      }`}
                    >
                      <input
                        ref={index === 0 ? firstCourseRef : undefined}
                        type="checkbox"
                        checked={checked}
                        aria-describedby={courseError ? "course-selection-error" : undefined}
                        onChange={() => toggleCourse(course)}
                        className="h-4 w-4 shrink-0 rounded border-slate-400 accent-ruby-700"
                      />
                      <span>{course}</span>
                    </label>
                  )
                })}
              </div>
              {courseError ? (
                <p id="course-selection-error" className="mt-2 text-sm font-semibold text-red-700" role="alert">
                  {courseError}
                </p>
              ) : null}
            </fieldset>

            {aiSelected ? (
              <label className="block text-sm font-bold text-slate-900">
                Which AI for Everyone session interests you? <span className="font-normal text-slate-500">Optional</span>
                <select name="ai_audience" defaultValue="" className={selectClass}>
                  <option value="">Select an option</option>
                  {AI_AUDIENCES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <fieldset>
              <legend className="text-sm font-bold text-slate-900">
                How would you prefer to learn? <span className="font-normal text-slate-500">Optional</span>
              </legend>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {LEARNING_FORMATS.map((format) => {
                  const checked = selectedFormats.includes(format)
                  return (
                    <label
                      key={format}
                      className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm font-medium ${
                        checked
                          ? "border-ruby-700 bg-[#f7eeeb] text-slate-950"
                          : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFormat(format)}
                        className="h-4 w-4 shrink-0 rounded border-slate-400 accent-ruby-700"
                      />
                      <span>{format}</span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <label className="block text-sm font-bold text-slate-900">
              When can you usually attend a live class? <span className="font-normal text-slate-500">Optional</span>
              <select name="preferred_timing" defaultValue="" className={selectClass}>
                <option value="">Select a preference</option>
                <option value="Weekday daytime">Weekday daytime</option>
                <option value="Weekday evening">Weekday evening</option>
                <option value="Weekend">Weekend</option>
                <option value="I'm flexible">I&apos;m flexible</option>
              </select>
              <span className="mt-1.5 block text-xs font-normal text-slate-600">Times are in Guam time.</span>
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-bold text-slate-900">
                Email address <span className="text-ruby-700">*</span>
                <input
                  required
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={inputClass}
                />
                <span className="mt-1.5 block text-xs font-normal text-slate-600">
                  Use your own email address. Parents and guardians, please use your email.
                </span>
              </label>
              <label className="block text-sm font-bold text-slate-900">
                Name <span className="font-normal text-slate-500">Optional</span>
                <input
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={inputClass}
                />
              </label>
            </div>
          </>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-bold text-slate-900">
              Name <span className="text-ruby-700">*</span>
              <input
                required
                name="name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block text-sm font-bold text-slate-900">
              Email address <span className="text-ruby-700">*</span>
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClass}
              />
            </label>
          </div>
        )}

        {mode === "bootcamp" ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-bold text-slate-900">
                Usual meeting times <span className="font-normal text-slate-500">Optional</span>
                <select name="preferred_timing" defaultValue="" className={selectClass}>
                  <option value="">Select a preference</option>
                  <option value="Weekday daytime">Weekday daytime</option>
                  <option value="Weekday evenings">Weekday evenings</option>
                  <option value="Weekends">Weekends</option>
                  <option value="Flexible">I&apos;m flexible</option>
                </select>
              </label>
              <label className="block text-sm font-bold text-slate-900">
                Coding experience <span className="font-normal text-slate-500">Optional</span>
                <select name="experience_level" defaultValue="" className={selectClass}>
                  <option value="">Select your experience</option>
                  <option value="Complete beginner">Complete beginner</option>
                  <option value="Some self-study">Some self-study</option>
                  <option value="Built a few projects">I&apos;ve built a few projects</option>
                  <option value="Professional experience">Professional experience</option>
                </select>
              </label>
            </div>
            <label className="block text-sm font-bold text-slate-900">
              Phone <span className="font-normal text-slate-500">Optional</span>
              <input type="tel" name="phone" autoComplete="tel" className={inputClass} />
            </label>
            <label className="block text-sm font-bold text-slate-900">
              What would you like to accomplish? <span className="font-normal text-slate-500">Optional</span>
              <textarea
                name="primary_goal"
                rows={3}
                className={`${inputClass} resize-y`}
                placeholder="For example: change careers, build a product, or request a future cohort."
              />
            </label>
          </>
        ) : null}

        {mode === "partner" ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-bold text-slate-900">
                Organization or school <span className="font-normal text-slate-500">Optional</span>
                <input name="organization" autoComplete="organization" className={inputClass} placeholder="School, business, or agency name" />
              </label>
              <label className="block text-sm font-bold text-slate-900">
                Workshop format <span className="font-normal text-slate-500">Optional</span>
                <select name="partnership_type" defaultValue="Workplace AI session" className={selectClass}>
                  <option value="Workplace AI session">Workplace AI session</option>
                  <option value="AI for Teachers PD">AI for Teachers PD</option>
                  <option value="Parent & guardian night">Parent &amp; guardian night</option>
                  <option value="Other">Other</option>
                </select>
              </label>
            </div>
            <label className="block text-sm font-bold text-slate-900">
              Tell us what your team needs <span className="font-normal text-slate-500">Optional</span>
              <textarea
                name="goal"
                rows={3}
                className={`${inputClass} resize-y`}
                placeholder="Share your approximate group size, goals, and rough timeline."
              />
            </label>
          </>
        ) : null}

        <div className="space-y-1.5">
          <label className="flex items-start gap-3 text-sm leading-6 text-slate-700">
            <input
              key={mode}
              required
              type="checkbox"
              name="update_consent"
              value="yes"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 rounded border-slate-400 text-ruby-700 focus:ring-ruby-600"
            />
            <span>
              {config.consentText} <span className="text-ruby-700">*</span>
            </span>
          </label>
          <p className="pl-8 text-xs text-slate-600">
            Read our{" "}
            <Link href="/privacy" className="font-semibold text-ruby-800 underline underline-offset-2">
              Privacy notice
            </Link>
            .
          </p>
        </div>

        {submitState === "error" ? (
          <div className="border-l-4 border-red-600 bg-red-50 p-4 text-sm text-red-800" role="alert">
            We couldn&apos;t save your signup. Please try again or email{" "}
            <a className="font-bold underline" href="mailto:codeschoolofguam@gmail.com">
              codeschoolofguam@gmail.com
            </a>
            .
          </div>
        ) : null}

        <button
          type="submit"
          disabled={submitState === "submitting"}
          className="csg-press inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-ruby-700 px-5 py-3 font-bold text-white hover:bg-ruby-800 active:bg-ruby-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700 disabled:cursor-wait disabled:opacity-70"
        >
          {submitState === "submitting" ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Saving your note
            </>
          ) : (
            <>
              {config.submitLabel} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </>
          )}
        </button>
        <p className="text-xs leading-5 text-slate-500">{config.footerNote}</p>
      </form>
    </div>
  )
}
