import { toggleTheme, useTheme } from "../lib/theme";

const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

/** The moon's shadow slides over the sun. */
export default function ThemeToggle({ className = "" }) {
  const dark = useTheme() === "dark";
  return (
    <button
      type="button"
      onClick={(event) => toggleTheme(event.currentTarget)}
      aria-label={dark ? "Use light theme" : "Use dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      className={`theme-toggle flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-300 hover:bg-ink/10 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <mask id="moon">
          <rect width="24" height="24" fill="#fff" />
          <circle className="theme-shadow" cx="12" cy="12" r="6.4" fill="#000" />
        </mask>
        <circle className="theme-disc" cx="12" cy="12" r="7.4" fill="currentColor" mask="url(#moon)" />
        <g className="theme-rays" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          {RAYS.map((angle) => (
            <path key={angle} d="M12 1.6v2" transform={`rotate(${angle} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  );
}
