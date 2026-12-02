export default function Logo({ onClick }) {
  return (
    <a className="logo" href="#home" onClick={onClick} aria-label="REDLINE — início">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#F4EDE0" />
        <path d="M9 24V8h8a5 5 0 0 1 1 9.9L23 24h-4l-4-6h-2v6z M13 15h4a2 2 0 0 0 0-4h-4z" fill="#14213D" fillRule="evenodd" />
      </svg>
      <span className="logo__text">RED<b>LINE</b></span>
    </a>
  )
}
