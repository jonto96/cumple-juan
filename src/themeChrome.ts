export const CHROME_NIGHT = '#0b1426'
export const CHROME_DAY = '#b8dcff'

export function setChromeTheme(hex: string) {
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', hex)
  })
  document.documentElement.style.backgroundColor = hex
  document.body.style.backgroundColor = hex
  document.body.classList.toggle('theme-night', hex === CHROME_NIGHT)
  document.body.classList.toggle('theme-day', hex !== CHROME_NIGHT)
}
