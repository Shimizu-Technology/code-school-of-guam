import { Geist_Mono, Instrument_Sans } from "next/font/google"
import "./e.css"

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--e-sans" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--e-mono" })

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`e ${sans.variable} ${mono.variable}`}>{children}</div>
}
