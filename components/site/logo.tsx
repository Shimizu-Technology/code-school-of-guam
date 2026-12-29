/** The school's real logo, traced from public/CSG-Logo.png. It already says the name. Dark ground only. */
export function Logo({ className }: { className: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- a small SVG gains nothing from the image service
  return <img src="/images/csg-logo.svg" alt="Code School of Guam" width={359.5} height={176.5} className={className} />
}
