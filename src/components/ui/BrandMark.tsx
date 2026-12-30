interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = "h-9 w-9" }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-earth bg-charcoal-deep transition-colors group-hover:border-sage ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        <rect width="64" height="64" fill="#090907" />
        <path
          d="M13 19L23.5 43.5L34 19"
          stroke="#E9E5DC"
          strokeWidth="3.5"
          strokeLinecap="butt"
          strokeLinejoin="miter"
        />
        <path
          d="M27.5 45L38 20.5L48.5 45"
          stroke="#E9E5DC"
          strokeWidth="3.5"
          strokeLinecap="butt"
          strokeLinejoin="miter"
        />
        <line
          x1="22.5"
          y1="27"
          x2="39.5"
          y2="35.5"
          stroke="#899D73"
          strokeWidth="2.8"
        />
      </svg>
    </span>
  );
}
