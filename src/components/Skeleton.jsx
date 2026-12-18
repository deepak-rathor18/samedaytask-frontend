export default function Skeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded-input bg-line/80 ${className}`}
      aria-label="Loading"
    />
  );
}
