interface TokenIconProps {
  className?: string;
  size?: number;
}

export const TokenIcon = ({ className = "", size = 24 }: TokenIconProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Outer hexagon */}
      <path
        d="M12 2L21 7V17L12 22L3 17V7L12 2Z"
        fill="hsl(var(--tertiary))"
        stroke="hsl(var(--foreground))"
        strokeWidth="2"
      />

      {/* Inner circle */}
      <circle
        cx="12"
        cy="12"
        r="5"
        fill="hsl(var(--primary))"
        stroke="hsl(var(--foreground))"
        strokeWidth="2"
      />

      {/* F letter */}
      <path
        d="M10 9H14M10 9V15M10 12H13"
        stroke="hsl(var(--primary-foreground))"
        strokeWidth="2"
        strokeLinecap="square"
      />
    </svg>
  );
};
