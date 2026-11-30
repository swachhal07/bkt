import svg from '../assets/mv-logo.svg?raw'

/* The MV Dugar Group lockup (seal + "MV Dugar Group"), inlined from the
   client's vector file so the name line can be recoloured with CSS:
   `white` turns it white (the see-through home navbar), and the change
   fades (styles under "MV Dugar logo" in index.css). Size it with a
   height class; the width follows. */
export default function MvLogo({ white = false, className = '' }) {
  return (
    <span
      role="img"
      aria-label="MV Dugar Group"
      className={`mv-logo ${white ? 'mv-logo--white' : ''} ${className}`}
      dangerouslySetInnerHTML={{ __html: svg.replace('<svg ', '<svg aria-hidden="true" focusable="false" ') }}
    />
  )
}
