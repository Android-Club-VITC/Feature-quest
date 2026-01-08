interface TrophyIconProps {
  className?: string;
  size?: number;
}

export const TrophyIcon = ({ className = "", size = 32 }: TrophyIconProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Cup body */}
      <path
        d="M8 4H24V14C24 18.4183 20.4183 22 16 22C11.5817 22 8 18.4183 8 14V4Z"
        fill="hsl(var(--secondary))"
        stroke="hsl(var(--foreground))"
        strokeWidth="2"
      />

      {/* Left handle */}
      <path
        d="M8 6H4V10C4 12 6 14 8 14"
        stroke="hsl(var(--foreground))"
        strokeWidth="2"
        fill="none"
      />

      {/* Right handle */}
      <path
        d="M24 6H28V10C28 12 26 14 24 14"
        stroke="hsl(var(--foreground))"
        strokeWidth="2"
        fill="none"
      />

      {/* Base stem */}
      <rect x="13" y="22" width="6" height="4" fill="hsl(var(--foreground))" />

      {/* Base plate */}
      <rect
        x="10"
        y="26"
        width="12"
        height="3"
        fill="hsl(var(--tertiary))"
        stroke="hsl(var(--foreground))"
        strokeWidth="2"
      />

      {/* Star decoration */}
      <path
        d="M16 8L17 11H20L17.5 13L18.5 16L16 14L13.5 16L14.5 13L12 11H15L16 8Z"
        fill="hsl(var(--primary))"
      />
    </svg>
  );
};
