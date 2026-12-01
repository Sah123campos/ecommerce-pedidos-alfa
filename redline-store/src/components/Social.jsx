/* Ícones de redes sociais em SVG (o Lucide não inclui logotipos de marcas) */
const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export const InstagramIcon = () => (
  <svg {...common}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" fill="currentColor" /></svg>
)
export const YoutubeIcon = () => (
  <svg {...common}><rect x="2.5" y="5" width="19" height="14" rx="4" /><path d="m10 9 5 3-5 3z" fill="currentColor" /></svg>
)
export const XIcon = () => (
  <svg {...common}><path d="M4 4l16 16M20 4 4 20" /></svg>
)
export const TwitchIcon = () => (
  <svg {...common}><path d="M4 3h17v11l-5 5h-4l-3 3v-3H4z" /><path d="M15 8v4M11 8v4" /></svg>
)
