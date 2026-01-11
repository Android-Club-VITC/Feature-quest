interface LeaderboardRowProps {
  rank: number;
  teamName: string;
  totalSolved: number;
  questionsSolved: number;
  riddlesSolved: number;
  debugSolved: number;
  currentPoints: number;
  totalPoints: number;
  rankChange: number;
  isCurrentUser?: boolean;
}

export const LeaderboardRow = ({
  rank,
  teamName,
  totalSolved,
  questionsSolved,
  riddlesSolved,
  debugSolved,
  currentPoints,
  totalPoints,
  rankChange,
  isCurrentUser = false,
}: LeaderboardRowProps) => {
  const getRankChangeDisplay = () => {
    if (rankChange > 0) return `+${rankChange}`;
    if (rankChange < 0) return `${rankChange}`;
    return "—";
  };

  const getRankChangeColor = () => {
    if (rankChange > 0) return "text-success";
    if (rankChange < 0) return "text-destructive";
    return "text-muted-foreground";
  };

  const getRankBadgeStyle = () => {
    if (rank === 1) return "bg-secondary text-secondary-foreground";
    if (rank === 2) return "bg-muted text-muted-foreground";
    if (rank === 3) return "bg-tertiary/30 text-tertiary-foreground";
    return "";
  };

  return (
    <div
      className={`
        grid grid-cols-[60px_1fr_80px_60px_60px_60px_80px_80px_50px] items-center
        border-b-brutal py-4 px-4 bg-background
        ${isCurrentUser ? "highlight-row bg-primary/5" : ""}
      `}
    >
      <div
        className={`rank-numeral ${getRankBadgeStyle()} ${
          rank <= 3 ? "px-3 py-1 border-brutal" : ""
        }`}
      >
        {String(rank).padStart(2, "0")}
      </div>

      <div className="font-bold text-lg pl-4">
        {teamName}
        {isCurrentUser && (
          <span className="ml-3 stamp bg-tertiary text-tertiary-foreground text-[10px]">
            YOU
          </span>
        )}
      </div>

      <div className="font-mono text-lg text-center bg-surface-highlight">
        {totalSolved}
      </div>

      <div className="font-mono text-sm text-center bg-primary/20 text-primary">
        {questionsSolved}
      </div>

      <div className="font-mono text-sm text-center bg-secondary/20 text-secondary-foreground">
        {riddlesSolved}
      </div>

      <div className="font-mono text-sm text-center bg-tertiary/20 text-tertiary-foreground">
        {debugSolved}
      </div>

      <div className="font-mono text-sm text-center bg-accent/20 text-accent">
        {currentPoints}
      </div>

      <div className="font-mono text-lg text-center bg-success/20 text-success">
        {totalPoints}
      </div>

      <div
        className={`font-mono font-bold text-sm text-right ${getRankChangeColor()}`}
      >
        {getRankChangeDisplay()}
      </div>
    </div>
  );
};
