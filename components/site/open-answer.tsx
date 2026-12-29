"use client"

import { useEffect } from "react"

/** A link to one answer (/faq#internship) opens it. Browsers scroll to a closed answer but leave it shut. */
export function OpenAnswer() {
  useEffect(() => {
    const open = () => {
      const at = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null
      if (at instanceof HTMLDetailsElement) at.open = true
    }
    open()
    window.addEventListener("hashchange", open)
    return () => window.removeEventListener("hashchange", open)
  }, [])
  return null
}
