/**
 * The declarations an element gets under the theme's phone breakpoint, read
 * from the emitted styles since jsdom applies no media query.
 */
export function phoneRuleOf(element: Element): string {
  const classes = [...element.classList]
  const text = [...document.querySelectorAll('style')]
    .map(style => style.textContent)
    .join('')
  const rule = /@media \(max-width:\s*[\d.]+px\)\{([^@]*)\}/g
  return [...text.matchAll(rule)]
    .map(match => match[1] ?? '')
    .filter(body => classes.some(name => body.includes(`.${name}{`)))
    .join('')
}
