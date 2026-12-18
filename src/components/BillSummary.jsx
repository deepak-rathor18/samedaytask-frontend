import { formatCurrency } from "../utils/formatCurrency";

function formatBillDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-IN");
}

export default function BillSummary({ bill }) {
  const details = [
    ["Customer", bill?.bill?.customerName],
    ["Card", bill?.bill?.maskedCard],
    ["Bill number", bill?.bill?.billNumber],
    ["Bill date", formatBillDate(bill?.bill?.billDate)],
    ["Due date", formatBillDate(bill?.bill?.billDueDate)],
  ].filter(([, value]) => value);

  return (
    <dl className="space-y-3">
      {details.map(([label, value]) => (
        <div key={label} className="flex items-start justify-between gap-4 text-sm">
          <dt className="text-muted">{label}</dt>
          <dd className="text-right font-medium text-navy">{value}</dd>
        </div>
      ))}
      <div className="space-y-3 border-t border-line pt-3">
        <div className="flex items-start justify-between gap-4 text-sm">
          <dt className="text-muted">Outstanding amount</dt>
          <dd className="tabular-nums font-heading text-lg font-bold text-navy">
            {formatCurrency(bill?.bill?.outstanding)}
          </dd>
        </div>
        <div className="flex items-start justify-between gap-4 text-sm">
          <dt className="text-muted">Minimum due</dt>
          <dd className="tabular-nums font-medium text-navy">
            {formatCurrency(bill?.bill?.minimumDue)}
          </dd>
        </div>
        <div className="flex items-start justify-between gap-4 text-sm">
          <dt className="text-muted">Maximum payable</dt>
          <dd className="tabular-nums font-medium text-navy">
            {formatCurrency(bill?.limits?.max)}
          </dd>
        </div>
      </div>
    </dl>
  );
}
