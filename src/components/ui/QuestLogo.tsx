interface QuestLogoProps {
  className?: string;
  size?: number;
}

export const QuestLogo = ({ className = "", size = 48 }: QuestLogoProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Shield/Flag Base */}
      <path
        d="M8 6H40V34L24 44L8 34V6Z"
        fill="hsl(var(--primary))"
        stroke="hsl(var(--foreground))"
        strokeWidth="3"
      />

      {/* Inner Pattern - Chevron */}
      <path
        d="M16 18L24 26L32 18"
        stroke="hsl(var(--primary-foreground))"
        strokeWidth="4"
        strokeLinecap="square"
      />

      {/* Top accent line */}
      <rect x="12" y="10" width="24" height="4" fill="hsl(var(--tertiary))" />
    </svg>
  );
};
