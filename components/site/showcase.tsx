"use client"

import Image from "next/image"
import { useState } from "react"
import { Enlarge } from "@/components/site/enlarge"
import { Demo, Play, recording } from "@/components/site/demo"
import { APPS } from "@/lib/facts"

/** Each app's screen at its own size, and the ground it stands on. */
const SHOW = {
  bluestar: { src: "/images/apps/bluestar-patterns.webp", w: 1050, h: 688, alt: "BlueStar’s dashboard: star patterns, wave patterns and bird migrations, with where each one points", ground: "d-night" },
  indecisive: { src: "/images/apps/indecisive-dishes.webp", w: 822, h: 587, alt: "Indecisive’s matching suggestions for a couple: apple pie, served hot, and chocolate lava cake", middle: true, ground: "d-day" },
  "weekly-dish": { src: "/images/apps/weekly-dish-plan.webp", w: 824, h: 588, alt: "The Weekly Dish: Plan Your Week. Organize your meals for each day of the week.", ground: "d-day d-sage" },
  "shared-shores": { src: "/images/apps/shared-shores-form.webp", w: 871, h: 622, alt: "Shared Shores GU’s rental form: start date December 24, 6 days, total price $300, and a Request Rental button", ground: "d-day i-advanced" },
} as const

const CLASSES = [
  { video: "bWuS_YuiRzI", start: 0, name: "Cohort 2", day: "December 12, 2025", count: "5 graduates", src: "/videos/cohort2-capstone-zoom-poster.webp", alt: "Cohort 2 graduates smiling on Zoom during capstone presentation day" },
  { video: "MNzZeL33jiw", start: 650, name: "Cohort 1", day: "May 9, 2025", count: "6 graduates", src: "/images/home/cohort1-hybrid-class.webp", alt: "Cohort 1 students working around a table, with a classmate joining over Zoom" },
] as const

/** One video at a time, and none until someone asks. */
export function Showcase() {
  const [playing, setPlaying] = useState<string | null>(null)
  const toggle = (id: string) => setPlaying(playing === id ? null : id)
  return (
    <>
      {APPS.map((app) => {
        const { src, w, h, alt, ground, ...how } = SHOW[app.id]
        const on = playing === app.id
        return (
          <section key={app.id} id={app.id} className={`${ground} i-app`}>
            <div className="d-wrap">
              <div className="i-screen">
                <Image src={src} alt={alt} width={w} height={h} quality={85} sizes="(min-width: 960px) 760px, 100vw" priority={app.id === "bluestar"} className={app.id === "bluestar" ? "d-wide-shot" : undefined} />
                {app.id === "bluestar" ? <Image src="/images/apps/bluestar-stars.webp" alt="One of BlueStar’s star patterns: Polaris. Direction, north. Rising point, fixed. A stable northern star used for directional orientation." width={345} height={311} quality={95} sizes="100vw" priority className="d-phone-shot" /> : null}
                {on ? <Demo video={app.video} start={app.start} title={`${app.name}, presented by its builder`} /> : <Enlarge src={src} w={w} h={h} alt={alt} name={app.name} {...how} />}
              </div>
              <div className="i-told">
                <h2>{app.name}</h2>
                <p><b>{app.who}.</b> {app.say}</p>
                <p className="i-fact">{app.cohort} capstone, {app.day}</p>
                <p className="d-acts">
                  <button type="button" className="d-watch" onClick={() => toggle(app.id)}>{on ? "Close the video" : <><Play />Watch the demo</>}<span className="vh"> of {app.name}</span></button>
                  <a href={recording(app)} target="_blank" rel="noopener noreferrer">On YouTube<span className="vh">: {app.name}</span></a>
                </p>
              </div>
            </div>
          </section>
        )
      })}
      <section className="d-day i-band" id="capstones">
        <div className="d-wrap">
          <div className="i-head">
            <h2>Watch the whole class present</h2>
            <p>Each graduate shows what they built and explains the choices behind it.</p>
          </div>
          <div className="i-classes">
            {CLASSES.map(({ video, start, name, day, count, src, alt }) => (
              <article key={video}>
                <div className="i-screen">
                  <Image src={src} alt={alt} width={1280} height={720} quality={75} sizes="(min-width: 960px) 580px, 100vw" />
                  {playing === video ? <Demo video={video} start={start} title={`${name} capstone presentations`} /> : null}
                </div>
                <h3>{name}</h3>
                <p>{day}, {count}</p>
                <p className="d-acts">
                  <button type="button" className="d-watch" onClick={() => toggle(video)}>{playing === video ? "Close the video" : <><Play />Watch here</>}<span className="vh">: {name} presentations</span></button>
                  <a href={`https://www.youtube.com/watch?v=${video}${start ? `&t=${start}s` : ""}`} target="_blank" rel="noopener noreferrer">On YouTube<span className="vh">: {name} presentations</span></a>
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
