"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react"
import { PYTHON_UPDATES_LABEL } from "@/lib/python-offer"

type SubmitState = "idle" | "submitting" | "success" | "error"

export function PythonInterestForm() {
  const [submitState, setSubmitState] = useState<SubmitState>("idle")

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitState("submitting")

    const form = event.currentTarget
    const body = new URLSearchParams()
    new FormData(form).forEach((value, key) => body.append(key, String(value)))

    try {
      const response = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      })
      if (!response.ok) throw new Error("Submission failed")
      form.reset()
      setSubmitState("success")
    } catch {
      setSubmitState("error")
    }
  }

  if (submitState === "success") {
    return (
      <div className="border-l-4 border-green-600 bg-green-50 p-7" role="status">
        <CheckCircle2 className="h-8 w-8 text-green-700" aria-hidden="true" />
        <h3 className="mt-4 font-serif text-3xl font-semibold text-slate-950">You&apos;re on the Python list.</h3>
        <p className="mt-3 text-slate-700">We&apos;ll email you when dates or enrollment details for Python Fundamentals are ready. Joining the list does not reserve a seat or charge you.</p>
        <button type="button" onClick={() => setSubmitState("idle")} className="mt-5 min-h-11 font-bold text-ruby-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700">Submit another response</button>
      </div>
    )
  }

  return (
    <form name="python-fundamentals-interest" aria-label="Python Fundamentals updates list" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" onSubmit={handleSubmit} className="ph-no-capture space-y-5">
      <input type="hidden" name="form-name" value="python-fundamentals-interest" />
      <p className="hidden" aria-hidden="true"><label>Do not fill this out: <input name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-bold text-slate-900">Name <span className="text-ruby-700">*</span>
          <input required name="name" autoComplete="name" className="mt-2 min-h-12 w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-base font-normal text-slate-950 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-600" />
        </label>
        <label className="block text-sm font-bold text-slate-900">Email <span className="text-ruby-700">*</span>
          <input required type="email" name="email" autoComplete="email" className="mt-2 min-h-12 w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-base font-normal text-slate-950 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-600" />
        </label>
      </div>
      <label className="block text-sm font-bold text-slate-900">How much coding have you done?
        <select name="experience_level" defaultValue="" className="mt-2 h-12 w-full rounded-md border border-slate-300 bg-white px-4 py-2 text-base font-normal text-slate-950 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-600">
          <option value="">Select an option</option>
          <option value="No experience">I&apos;m completely new</option>
          <option value="Some self-study">I&apos;ve tried a few lessons</option>
          <option value="Some projects">I&apos;ve built something small</option>
        </select>
      </label>
      <label className="block text-sm font-bold text-slate-900">What would you like to learn to make?
        <textarea name="goal" rows={3} className="mt-2 w-full resize-y rounded-md border border-slate-300 bg-white px-4 py-3 text-base font-normal text-slate-950 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-600" placeholder="A work script, an app idea, or just a first step into coding..." />
      </label>
      <div className="space-y-1.5">
        <label className="flex items-start gap-3 text-sm leading-6 text-slate-700">
          <input required type="checkbox" name="update_consent" value="yes" className="mt-1 h-5 w-5 shrink-0 rounded border-slate-400 text-ruby-700 focus:ring-ruby-600" />
          <span>I agree to receive email updates about this Python Fundamentals course from Code School of Guam. <span className="text-ruby-700">*</span></span>
        </label>
        <p className="pl-8 text-xs text-slate-600">
          Read our{" "}
          <Link href="/privacy" className="font-semibold text-ruby-800 underline underline-offset-2">
            Privacy notice
          </Link>
          .
        </p>
      </div>
      {submitState === "error" && <div className="border-l-4 border-red-600 bg-red-50 p-4 text-sm text-red-800" role="alert">We couldn&apos;t save your response. Please try again or email <a className="font-bold underline" href="mailto:codeschoolofguam@gmail.com">codeschoolofguam@gmail.com</a>.</div>}
      <button type="submit" disabled={submitState === "submitting"} className="csg-press inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-ruby-700 px-5 py-3 font-bold text-white hover:bg-ruby-800 active:bg-ruby-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700 disabled:cursor-wait disabled:opacity-70">
        {submitState === "submitting" ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Saving your interest</> : <>{PYTHON_UPDATES_LABEL} <ArrowRight className="h-5 w-5" aria-hidden="true" /></>}
      </button>
      <p className="text-xs leading-5 text-slate-500">Joining the updates list does not reserve a seat. Want AI course updates too? Use the <Link href="/courses#course-interest" className="font-semibold text-ruby-800 underline underline-offset-2">shared course list</Link>.</p>
    </form>
  )
}
