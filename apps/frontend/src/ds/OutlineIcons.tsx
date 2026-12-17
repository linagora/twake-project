import type { ReactElement, SVGAttributes } from 'react'

// Outlined icons of the design that twake-icons only has filled.

/** Material's person_add_outlined, from @mui/icons-material (MIT). */
export function PersonAddIcon(
  props: SVGAttributes<SVGSVGElement>
): ReactElement {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0-6c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm0 8c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4zm-6 4c.22-.72 3.31-2 6-2 2.7 0 5.8 1.29 6 2H9zm-3-3v-3h3v-2H6V7H4v3H1v2h3v3z" />
    </svg>
  )
}

/** A house drawn as an outline, where twake-icons' Home is filled and grey. */
export function HomeIcon(props: SVGAttributes<SVGSVGElement>): ReactElement {
  return (
    <svg viewBox="0 0 16 15" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        d="M13.6 5.74V1.5h-2.4v2.08L8 .7 0 7.9h2.4v6.4h4.8V9.5h1.6v4.8h4.8V7.9H16zM12 12.7h-1.6V7.9H5.6v4.8H4V6.452l4-3.6 4 3.6z"
      />
    </svg>
  )
}

/** A checked box drawn as an outline, where twake-icons' CheckSquare is filled. */
export function CheckBoxIcon(
  props: SVGAttributes<SVGSVGElement>
): ReactElement {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" {...props}>
      <path d="m6.756 9.244-1.912-1.91a.84.84 0 0 0-.622-.245.84.84 0 0 0-.622.244.84.84 0 0 0-.244.623q0 .377.244.622l2.533 2.533a.85.85 0 0 0 .623.267.85.85 0 0 0 .622-.267L12.4 6.09a.84.84 0 0 0 .244-.622.84.84 0 0 0-.244-.623.84.84 0 0 0-.622-.244.84.84 0 0 0-.622.244l-4.4 4.4ZM1.778 16q-.734 0-1.256-.522A1.7 1.7 0 0 1 0 14.222V1.778Q0 1.044.522.522A1.7 1.7 0 0 1 1.778 0h12.444q.734 0 1.256.522T16 1.778v12.444q0 .734-.522 1.256a1.7 1.7 0 0 1-1.256.522zm0-1.778h12.444V1.778H1.778z" />
    </svg>
  )
}
