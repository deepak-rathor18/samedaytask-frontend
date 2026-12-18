import { formatCurrency } from "../utils/formatCurrency";

export default function PaymentSummary({ amount, charges }) {
  const charge = charges?.totalCharge || 0;
  return (
    <dl className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <dt className="text-muted">Payment amount</dt>
        <dd className="tabular-nums font-medium text-navy">{formatCurrency(amount)}</dd>
      </div>
      <div className="flex items-center justify-between text-sm">
        <dt className="text-muted">Charges</dt>
        <dd className="tabular-nums font-medium text-navy">{formatCurrency(charge)}</dd>
      </div>
      <div className="flex items-center justify-between border-t border-line pt-3">
        <dt className="text-sm font-semibold text-navy">Service total</dt>
        <dd className="tabular-nums font-heading text-lg font-bold text-navy">
          {formatCurrency((Number(amount) || 0) + charge)}
        </dd>
      </div>
    </dl>
  );
}
