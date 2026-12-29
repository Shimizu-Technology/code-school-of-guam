"use client"

import { useEffect } from "react"

/** A link to one answer (/faq#internship) opens it. Browsers scroll to a closed answer but leave it shut. */
export function OpenAnswer() {
  useEffect(() => {
    const open = () => {
      let id = location.hash.slice(1)
      try { id = decodeURIComponent(id) } catch { /* a stray % in the link: look for it as it stands */ }
      const at = id ? document.getElementById(id) : null
      if (at instanceof HTMLDetailsElement) at.open = true
    }
    open()
    window.addEventListener("hashchange", open)
    return () => window.removeEventListener("hashchange", open)
  }, [])
  return null
}
