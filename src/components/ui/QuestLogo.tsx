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
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Shield */}
      <path
        d="M8 6H40V34L24 44L8 34V6Z"
        fill="#ff3b30"
        stroke="#000"
        strokeWidth="3"
      />

      {/* Chevron */}
      <path
        d="M16 18L24 26L32 18"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="square"
      />

      {/* Top accent */}
      <rect
        x="12"
        y="10"
        width="24"
        height="4"
        fill="#000"
      />
    </svg>
  );
};
