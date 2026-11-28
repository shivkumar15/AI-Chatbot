export default function AroraMark({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="arora-mono" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#D4D4D8" />
          <stop offset="100%" stopColor="#71717A" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="12" stroke="url(#arora-mono)" strokeWidth="1.6" strokeOpacity="0.35" />
      <path
        d="M21.5 9.2A8.8 8.8 0 1 0 22.8 21.8A7.2 7.2 0 1 1 21.5 9.2Z"
        fill="url(#arora-mono)"
      />
      <circle cx="22.5" cy="11.5" r="2" fill="#FFFFFF" />
    </svg>
  );
}
