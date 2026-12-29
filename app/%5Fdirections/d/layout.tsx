import { Geist_Mono, Schibsted_Grotesk } from "next/font/google"
import "./d.css"

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--d-sans" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--d-mono" })

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`d ${sans.variable} ${mono.variable}`}>{children}</div>
}
