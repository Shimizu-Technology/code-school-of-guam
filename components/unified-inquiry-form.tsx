"use client"

import { FormEvent, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react"
import { COURSE_OPTIONS, type CourseKey } from "@/lib/python-offer"

export type InquiryMode = "course" | "bootcamp" | "partner"

type SubmitState = "idle" | "submitting" | "success" | "error"

const inputClass =
  "mt-2 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base font-normal text-slate-950 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700"

const selectClass =
  "mt-2 h-12 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-normal text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700"

const AUDIENCE_ROLES = [
  "Myself (18 or older)",
  "My child or teen (I'm their parent or guardian)",
  "I represent a school, team or community group",
] as const

const AI_AUDIENCES = [
  "For adults",
  "For older adults",
  "For teachers",
  "For a senior center",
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
      "Choose the courses you want updates about.",
    submitLabel: "Join the interest list",
    successHeading: "You’re on the list.",
    successBody: "We’ll email you about the courses you picked.",
    consentText: "Email me dates and enrollment updates for the courses I selected.",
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

const coursesFromKey = (key: string) => key.split("|").filter(Boolean) as CourseKey[]

/** The optional answers. They live here, not in the fields, so switching topics and back keeps what was typed. */
const NO_DETAILS = {
  ai_audience: "",
  preferred_timing: "",
  experience_level: "",
  phone: "",
  primary_goal: "",
  organization: "",
  partnership_type: "Workplace AI session",
  goal: "",
}

type EarlyAnswers = { name: string; email: string; audienceRole: string; courses: CourseKey[]; details: Partial<typeof NO_DETAILS> }

// On a slow connection, people can start the form before React takes over, and
// React would clear those answers. Read them first. Consent isn't kept: the
// course in the link can still change what they'd be agreeing to.
function readEarlyAnswers(formName: string): EarlyAnswers | null {
  if (typeof document === "undefined") return null
  const form = document.querySelector<HTMLFormElement>(`form[name="${formName}"]`)
  if (!form) return null
  const input = (selector: string) => form.querySelector<HTMLInputElement>(selector)
  return {
    name: input('input[name="name"]')?.value ?? "",
    email: input('input[name="email"]')?.value ?? "",
    audienceRole: input('input[name="audience_role"]:checked')?.value ?? "",
    courses: COURSE_OPTIONS.filter((course) => input(`input[type="checkbox"][value="${course}"]`)?.checked),
    details: Object.fromEntries(
      Object.keys(NO_DETAILS).flatMap((field) => {
        const answer = form.querySelector<HTMLInputElement>(`[name="${field}"]:not([type="hidden"])`)?.value
        return answer ? [[field, answer]] : []
      }),
    ),
  }
}

const subscribeToNothing = () => () => {}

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
  showModePicker = true,
}: {
  defaultMode?: InquiryMode
  defaultCourses?: readonly CourseKey[]
  showHeading?: boolean
  readQueryCourse?: boolean
  showModePicker?: boolean
}) {
  // Nobody's choice is made for them: without a course in the link, none is ticked.
  const initialCourses = [...(defaultCourses ?? [])]
  const initialCoursesKey = initialCourses.join("|")
  const [mode, setMode] = useState<InquiryMode>(defaultMode)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [audienceRole, setAudienceRole] = useState<string>("")
  const [selectedCourses, setSelectedCourses] = useState<CourseKey[]>(initialCourses)
  const [details, setDetails] = useState(NO_DETAILS)
  const [courseError, setCourseError] = useState("")
  const [consent, setConsent] = useState(false)
  const [submitState, setSubmitState] = useState<SubmitState>("idle")
  const [submittedMode, setSubmittedMode] = useState<InquiryMode | null>(null)
  // The result of a signup sent before the course link changed, shown above the new form.
  const [earlierResult, setEarlierResult] = useState<{ ok: boolean; courses: string } | null>(null)

  const hydrating = useSyncExternalStore(subscribeToNothing, () => false, () => true)
  const [earlyAnswers] = useState(() => (hydrating ? readEarlyAnswers(MODE_CONFIG[defaultMode].formName) : null))
  const changedCoursesEarly =
    defaultMode === "course" && earlyAnswers !== null && earlyAnswers.courses.join("|") !== initialCoursesKey

  const statusHeadingRef = useRef<HTMLHeadingElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)
  const firstCourseRef = useRef<HTMLInputElement>(null)
  const queryCourseRef = useRef<CourseKey | null>(null)
  const queryRevision = useRef(0)
  // Courses the person changed while the page loaded win over the link's first course.
  const keepEarlyCourses = useRef(changedCoursesEarly)

  const handleQueryCourse = useCallback(
    (course: CourseKey | null) => {
      const keepCourses = keepEarlyCourses.current
      keepEarlyCourses.current = false
      if (course === queryCourseRef.current) return
      queryCourseRef.current = course
      queryRevision.current += 1
      setSubmitState((state) => state === "submitting" ? state : "idle")
      setCourseError("")
      if (course) setMode("course")
      if (keepCourses) return
      setConsent(false)
      setSelectedCourses(course ? [course] : coursesFromKey(initialCoursesKey))
    },
    [initialCoursesKey],
  )

  useEffect(() => {
    if (!earlyAnswers) return
    if (earlyAnswers.name) setName(earlyAnswers.name)
    if (earlyAnswers.email) setEmail(earlyAnswers.email)
    if (earlyAnswers.audienceRole) setAudienceRole(earlyAnswers.audienceRole)
    setDetails((all) => ({ ...all, ...earlyAnswers.details }))
    if (changedCoursesEarly) setSelectedCourses(earlyAnswers.courses)
  }, [earlyAnswers, changedCoursesEarly])

  useEffect(() => {
    if (submitState === "success") {
      statusHeadingRef.current?.focus({ preventScroll: true })
      // Focus alone can leave the heading behind the sticky header. Move only if part is hidden.
      const panel = statusRef.current?.getBoundingClientRect()
      // On desktop the header scrolls away, so its bottom can be far above the screen.
      const headerBottom = Math.max(0, document.querySelector("header")?.getBoundingClientRect().bottom ?? 0)
      if (panel && (panel.top < headerBottom || panel.bottom > window.innerHeight)) {
        statusRef.current?.scrollIntoView?.({ block: "nearest" })
      }
    }
  }, [submitState])

  const config = MODE_CONFIG[mode]
  const isSubmitting = submitState === "submitting"
  const aiSelected = selectedCourses.includes("AI for Everyone")

  const detail = (field: keyof typeof NO_DETAILS) => ({
    name: field,
    value: details[field],
    onChange: (event: { target: { value: string } }) => setDetails((all) => ({ ...all, [field]: event.target.value })),
  })

  function toggleCourse(course: CourseKey) {
    setCourseError("")
    setSelectedCourses((prev) =>
      prev.includes(course) ? prev.filter((item) => item !== course) : [...prev, course],
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || !consent || !event.currentTarget.checkValidity()) return
    if (mode === "course" && selectedCourses.length === 0) {
      setCourseError("Please choose at least one course.")
      firstCourseRef.current?.focus()
      return
    }

    const targetMode = mode
    const submittedQueryRevision = queryRevision.current
    const submittedCourses = targetMode === "course" ? selectedCourses.join(", ") : ""
    setEarlierResult(null)
    setSubmitState("submitting")

    const form = event.currentTarget
    const body = new URLSearchParams()
    new FormData(form).forEach((value, key) => body.append(key, String(value)))
    if (targetMode === "course") {
      body.set("email", email.trim().toLowerCase())
      body.set("consent_timestamp", new Date().toISOString())
    }

    try {
      const response = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      })
      if (!response.ok) throw new Error("Submission failed")
      if (submittedQueryRevision !== queryRevision.current) {
        setEarlierResult({ ok: true, courses: submittedCourses })
        setSubmitState("idle")
        return
      }
      form.reset()
      setName("")
      setEmail("")
      setAudienceRole("")
      setDetails(NO_DETAILS)
      setSelectedCourses(queryCourseRef.current ? [queryCourseRef.current] : coursesFromKey(initialCoursesKey))
      setCourseError("")
      setConsent(false)
      setSubmittedMode(targetMode)
      setSubmitState("success")
    } catch {
      if (submittedQueryRevision === queryRevision.current) {
        setSubmitState("error")
      } else {
        setEarlierResult({ ok: false, courses: submittedCourses })
        setSubmitState("idle")
      }
    }
  }

  const successConfig = MODE_CONFIG[submittedMode ?? mode]
  const success = submitState === "success" ? (
    <div ref={statusRef} className="scroll-mt-28 border-l-4 border-green-600 bg-green-50 p-7" role="status">
      <CheckCircle2 className="h-8 w-8 text-green-700" aria-hidden="true" />
      <h3
        ref={statusHeadingRef}
        tabIndex={-1}
        className="mt-4 text-3xl font-medium text-slate-950 focus:outline-none"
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
        className="mt-5 min-h-11 font-medium text-ruby-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700"
      >
        Submit another response
      </button>
    </div>
  ) : null

  const form = (
    <div>
      {showHeading ? (
        <div className="mb-5">
          <h3 className="text-3xl font-medium text-slate-950">{config.heading}</h3>
          <p className="mt-2 text-base leading-6 text-slate-600">{config.intro}</p>
        </div>
      ) : null}

      {showModePicker ? <div role="group" aria-label="Choose inquiry topic" className="mb-6 flex flex-wrap gap-2">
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
              className={`csg-press min-h-11 rounded-lg border px-3.5 py-2 text-base font-medium disabled:cursor-not-allowed disabled:opacity-60 ${
                selected
                  ? "border-ruby-700 bg-[#eef2e4] text-ruby-800"
                  : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-950"
              }`}
            >
              {MODE_CONFIG[item].chipLabel}
            </button>
          )
        })}
      </div> : null}

      <form
        name={config.formName}
        aria-label={config.ariaLabel}
        method="POST"
        data-netlify="true"
        data-netlify-honeypot="bot-field"
        onSubmit={handleSubmit}
        className="space-y-5"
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
            <input type="hidden" name="consent_timestamp" value="" />
            {!aiSelected ? <input type="hidden" name="ai_audience" value="" /> : null}

            <fieldset>
              <legend className="text-base font-medium text-slate-900">
                Who are you looking for? <span className="text-ruby-700">*</span>
              </legend>
              <div className="mt-2.5 space-y-2">
                {AUDIENCE_ROLES.map((role) => (
                  <label
                    key={role}
                    className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-base font-normal ${
                      audienceRole === role
                        ? "border-ruby-700 bg-[#eef2e4] text-slate-950"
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
              <p className="mt-2 text-sm leading-5 text-slate-600">
                Under 18? Ask a parent or guardian to join using their own email address.
              </p>
              {audienceRole === "I represent a school, team or community group" ? (
                <p className="mt-2 rounded-lg border border-[#d9d2c0] bg-[#f8f4eb] px-3.5 py-2.5 text-sm leading-5 text-slate-700">
                  Planning a workshop for your organization? You can also{" "}
                  <Link href="/for-teams#partner-inquiry" className="font-medium text-ruby-800 underline underline-offset-2">
                    send a For Teams inquiry
                  </Link>{" "}
                  — or stay here to get individual course updates too.
                </p>
              ) : null}
            </fieldset>

            <fieldset aria-invalid={courseError ? true : undefined} aria-describedby={courseError ? "course-selection-error" : undefined}>
              <legend className="text-base font-medium text-slate-900">
                Which courses interest you? <span className="text-ruby-700">*</span>
              </legend>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                {COURSE_OPTIONS.map((course, index) => {
                  const checked = selectedCourses.includes(course)
                  return (
                    <label
                      key={course}
                      className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-base font-normal ${
                        checked
                          ? "border-ruby-700 bg-[#eef2e4] text-ruby-900"
                          : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                      }`}
                    >
                      <input
                        ref={index === 0 ? firstCourseRef : undefined}
                        type="checkbox"
                        value={course}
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
                <p id="course-selection-error" className="mt-2 text-sm font-medium text-red-700" role="alert">
                  {courseError}
                </p>
              ) : null}
            </fieldset>

            {aiSelected ? (
              <label className="block text-base font-medium text-slate-900">
                Which AI for Everyone option interests you? <span className="font-normal text-slate-600">Optional</span>
                <select {...detail("ai_audience")} className={selectClass}>
                  <option value="">Select an option</option>
                  {AI_AUDIENCES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <label className="block text-base font-medium text-slate-900">
              Adult email address <span className="text-ruby-700">*</span>
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClass}
              />
              <span className="mt-1.5 block text-sm font-normal text-slate-600">
                Use your own email address. Parents and guardians, please use your email.
              </span>
            </label>

          </>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-base font-medium text-slate-900">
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
            <label className="block text-base font-medium text-slate-900">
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
              <label className="block text-base font-medium text-slate-900">
                Usual meeting times <span className="font-normal text-slate-600">Optional</span>
                <select {...detail("preferred_timing")} className={selectClass}>
                  <option value="">Select a preference</option>
                  <option value="Weekday daytime">Weekday daytime</option>
                  <option value="Weekday evenings">Weekday evenings</option>
                  <option value="Weekends">Weekends</option>
                  <option value="Flexible">I&apos;m flexible</option>
                </select>
              </label>
              <label className="block text-base font-medium text-slate-900">
                Coding experience <span className="font-normal text-slate-600">Optional</span>
                <select {...detail("experience_level")} className={selectClass}>
                  <option value="">Select your experience</option>
                  <option value="Complete beginner">Complete beginner</option>
                  <option value="Some self-study">Some self-study</option>
                  <option value="Built a few projects">I&apos;ve built a few projects</option>
                  <option value="Professional experience">Professional experience</option>
                </select>
              </label>
            </div>
            <label className="block text-base font-medium text-slate-900">
              Phone <span className="font-normal text-slate-600">Optional</span>
              <input type="tel" {...detail("phone")} autoComplete="tel" className={inputClass} />
            </label>
            <label className="block text-base font-medium text-slate-900">
              What would you like to accomplish? <span className="font-normal text-slate-600">Optional</span>
              <textarea
                {...detail("primary_goal")}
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
              <label className="block text-base font-medium text-slate-900">
                Organization or school <span className="font-normal text-slate-600">Optional</span>
                <input {...detail("organization")} autoComplete="organization" className={inputClass} placeholder="School, business, or agency name" />
              </label>
              <label className="block text-base font-medium text-slate-900">
                Workshop format <span className="font-normal text-slate-600">Optional</span>
                <select {...detail("partnership_type")} className={selectClass}>
                  <option value="Workplace AI session">Workplace AI session</option>
                  <option value="AI for Teachers PD">AI for Teachers PD</option>
                  <option value="Parent & guardian night">Parent &amp; guardian night</option>
                  <option value="Other">Other</option>
                </select>
              </label>
            </div>
            <label className="block text-base font-medium text-slate-900">
              Tell us what your team needs <span className="font-normal text-slate-600">Optional</span>
              <textarea
                {...detail("goal")}
                rows={3}
                className={`${inputClass} resize-y`}
                placeholder="Share your approximate group size, goals, and rough timeline."
              />
            </label>
          </>
        ) : null}

        <div>
          <label className="flex items-start gap-3 py-2.5 text-base leading-6 text-slate-700">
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
          <p className="pl-8 text-sm text-slate-600">
            <Link href="/privacy" className="font-medium text-ruby-800 underline underline-offset-2">
              {mode === "course" ? "Course interest privacy notice" : "Privacy notice"}
            </Link>
          </p>
        </div>

        {earlierResult?.ok ? (
          <div className="border-l-4 border-green-600 bg-green-50 p-4 text-sm text-slate-800" role="status">
            Your signup{earlierResult.courses && ` for ${earlierResult.courses}`} was saved.
          </div>
        ) : earlierResult ? (
          <div className="border-l-4 border-red-600 bg-red-50 p-4 text-sm text-red-800" role="alert">
            We couldn’t save your signup{earlierResult.courses && ` for ${earlierResult.courses}`}. Please try again.
          </div>
        ) : null}

        {submitState === "error" ? (
          <div className="border-l-4 border-red-600 bg-red-50 p-4 text-sm text-red-800" role="alert">
            We couldn’t save your signup. Please try again.{mode !== "course" && <> Or email{" "}
            <a className="font-medium underline" href="mailto:codeschoolofguam@gmail.com">
              codeschoolofguam@gmail.com
            </a>.</>}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting || (mode === "course" && !consent)}
          className="csg-press inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-ruby-700 px-5 py-3 font-medium text-white hover:bg-ruby-800 active:bg-ruby-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitState === "submitting" ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Saving…
            </>
          ) : (
            <>
              {config.submitLabel} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </>
          )}
        </button>
        <p className="text-sm leading-5 text-slate-600">{config.footerNote}</p>
      </form>
    </div>
  )

  return (
    <div className="ph-no-capture ph-no-record">
      {readQueryCourse ? (
        <Suspense fallback={null}>
          <QueryCourseSync onQueryChange={handleQueryCourse} />
        </Suspense>
      ) : null}
      {success ?? form}
    </div>
  )
}
