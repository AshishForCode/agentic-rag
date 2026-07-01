interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  color?: string;
}

const sizeMap = {
  sm: "16px",
  md: "24px",
  lg: "40px",
};

const borderMap = {
  sm: "2px",
  md: "3px",
  lg: "4px",
};

export default function LoadingSpinner({
  size = "md",
  color = "#3b82f6",
}: LoadingSpinnerProps) {
  const dim = sizeMap[size];
  const border = borderMap[size];

  return (
    <div
      style={{
        width: dim,
        height: dim,
        borderRadius: "50%",
        border: `${border} solid rgba(148, 163, 184, 0.2)`,
        borderTopColor: color,
        animation: "spin 0.7s linear infinite",
        display: "inline-block",
        flexShrink: 0,
      }}
      role="status"
      aria-label="Loading"
    />
  );
}
