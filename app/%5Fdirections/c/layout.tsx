import { Archivo, Gochi_Hand, IBM_Plex_Mono } from "next/font/google"
import "./c.css"

const text = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--c-text" })
const pen = Gochi_Hand({ weight: "400", subsets: ["latin"], variable: "--c-pen" })
const mono = IBM_Plex_Mono({ weight: ["500", "600"], subsets: ["latin"], variable: "--c-mono" })

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`c ${text.variable} ${pen.variable} ${mono.variable}`}>{children}</div>
}
