import { Dela_Gothic_One, Hanken_Grotesk, JetBrains_Mono } from "next/font/google"
import "./b.css"

const display = Dela_Gothic_One({ weight: "400", subsets: ["latin"], variable: "--b-display" })
const text = Hanken_Grotesk({ subsets: ["latin"], variable: "--b-text" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--b-mono" })

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`b ${display.variable} ${text.variable} ${mono.variable}`}>{children}</div>
}
