interface LeaderboardRowProps {
  rank: number;
  teamName: string;
  tokens: number;
  challengesSolved: number;
  rankChange: number;
  isCurrentUser?: boolean;
}

export const LeaderboardRow = ({
  rank,
  teamName,
  tokens,
  challengesSolved,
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
        grid grid-cols-[80px_1fr_120px_120px_80px] items-center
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

      <div className="font-display font-semibold text-lg pl-4">
        {teamName}
        {isCurrentUser && (
          <span className="ml-3 stamp bg-tertiary text-tertiary-foreground text-[10px]">
            YOU
          </span>
        )}
      </div>

      <div className="token-block text-xl bg-surface-highlight">{tokens}</div>

      <div className="font-mono text-lg text-center">
        <span className="bg-success/20 text-success px-2 py-1">
          {challengesSolved}
        </span>
      </div>

      <div
        className={`font-mono font-bold text-lg text-right ${getRankChangeColor()}`}
      >
        {getRankChangeDisplay()}
      </div>
    </div>
  );
};
