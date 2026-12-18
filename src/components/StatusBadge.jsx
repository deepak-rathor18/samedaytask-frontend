const tones = {
  SUCCESS: "success",
  FAILED: "danger",
  REFUNDED: "danger",
  PENDING: "warning",
  PROCESSING: "warning",
  UNKNOWN: "warning",
  INITIATED: "neutral",
};

export default function StatusBadge({ status }) {
  const tone = tones[status] || "neutral";
  const styles = {
    success: "bg-emerald/10 text-emerald",
    warning: "bg-warning/15 text-[#9A6500]",
    danger: "bg-danger/10 text-danger",
    neutral: "bg-canvas text-muted",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[tone]}`}>
      {status}
    </span>
  );
}
