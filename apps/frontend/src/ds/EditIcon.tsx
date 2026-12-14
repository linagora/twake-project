import type { ReactElement, SVGAttributes } from 'react'

// The designers' outlined pencil, which twake-icons lacks (its Pen is
// filled): Material's edit_outlined, from @mui/icons-material (MIT), with
// the viewBox cropped to the drawing so it fills the icon box.
export function EditIcon(props: SVGAttributes<SVGSVGElement>): ReactElement {
  return (
    <svg viewBox="3 3 18 18" fill="currentColor" {...props}>
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75zM5.92 19H5v-.92l9.06-9.06.92.92zM20.71 5.63l-2.34-2.34c-.2-.2-.45-.29-.71-.29s-.51.1-.7.29l-1.83 1.83 3.75 3.75 1.83-1.83c.39-.39.39-1.02 0-1.41" />
    </svg>
  )
}
