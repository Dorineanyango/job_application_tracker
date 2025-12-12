interface LogoProps {
  size?: number;
  showText?: boolean;
  className?: string;
}

/**
 * Job Application Tracker Logo
 * A modern briefcase with a checkmark, representing successful job tracking
 */
export function Logo({
  size = 40,
  showText = true,
  className = "",
}: LogoProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        {/* Background circle with gradient */}
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(162, 63%, 41%)" />
            <stop offset="100%" stopColor="hsl(168, 50%, 48%)" />
          </linearGradient>
          <linearGradient
            id="briefcaseGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="hsl(162, 63%, 35%)" />
            <stop offset="100%" stopColor="hsl(168, 50%, 42%)" />
          </linearGradient>
        </defs>

        {/* Main circle background */}
        <circle cx="24" cy="24" r="23" fill="url(#logoGradient)" />

        {/* Briefcase body */}
        <rect
          x="10"
          y="18"
          width="28"
          height="18"
          rx="3"
          fill="white"
          fillOpacity="0.95"
        />

        {/* Briefcase handle */}
        <path
          d="M18 18V15C18 13.3431 19.3431 12 21 12H27C28.6569 12 30 13.3431 30 15V18"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Checkmark */}
        <path
          d="M17 27L22 32L31 22"
          stroke="url(#briefcaseGradient)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>

      {showText && (
        <div className="flex flex-col">
          <span className="text-lg font-bold leading-tight tracking-tight">
            JobTrack
          </span>
          <span className="text-[10px] text-muted-foreground leading-none -mt-0.5">
            Application Tracker
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Simple icon-only version for favicons and small spaces
 */
export function LogoIcon({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient
          id="logoGradientIcon"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="hsl(162, 63%, 41%)" />
          <stop offset="100%" stopColor="hsl(168, 50%, 48%)" />
        </linearGradient>
        <linearGradient id="checkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(162, 63%, 35%)" />
          <stop offset="100%" stopColor="hsl(168, 50%, 42%)" />
        </linearGradient>
      </defs>

      <circle cx="24" cy="24" r="23" fill="url(#logoGradientIcon)" />

      <rect
        x="10"
        y="18"
        width="28"
        height="18"
        rx="3"
        fill="white"
        fillOpacity="0.95"
      />

      <path
        d="M18 18V15C18 13.3431 19.3431 12 21 12H27C28.6569 12 30 13.3431 30 15V18"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />

      <path
        d="M17 27L22 32L31 22"
        stroke="url(#checkGradient)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
