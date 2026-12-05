export const splitLandingHeading = (heading: string, englishHeading: string, secondLine: string) => {
  if (heading !== englishHeading) return heading

  return <>
    {heading.slice(0, -secondLine.length)}
    <br className="landing-title-break" />
    {heading.slice(-secondLine.length)}
  </>
}
