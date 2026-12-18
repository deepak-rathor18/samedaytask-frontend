import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { formatCurrency } from "../utils/formatCurrency";
import StatusBadge from "./StatusBadge";

function formatDateTime(value) {
  return value
    ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "—";
}

function optionalCurrency(value) {
  return value === null || value === undefined || value === "" ? "—" : formatCurrency(value);
}

function display(value) {
  return value === null || value === undefined || value === "" ? "—" : value;
}

function Cell({ children, className = "" }) {
  return (
    <td className={`border-b border-r border-line px-3 py-3 text-xs text-navy ${className}`}>
      {children}
    </td>
  );
}

export default function TransactionTableRow({ transaction, serialNumber }) {
  const pending = ["INITIATED", "PROCESSING", "PENDING", "UNKNOWN"].includes(transaction.status);

  return (
    <tr className="group align-top transition-colors hover:bg-canvas/70">
      <Cell className="sticky left-0 z-[5] w-16 min-w-16 bg-white text-center font-semibold tabular-nums text-muted group-hover:bg-canvas/70">
        {serialNumber}
      </Cell>
      <Cell className="sticky left-16 z-[5] min-w-[190px] max-w-[190px] bg-white shadow-[4px_0_8px_-6px_rgba(15,23,42,0.45)] group-hover:bg-canvas/70">
        <Link
          to={`/transactions/${transaction.id}`}
          className="break-all font-semibold text-royal hover:underline"
        >
          {display(transaction.transactionReference)}
        </Link>
      </Cell>
      <Cell>
        <StatusBadge status={transaction.status} />
      </Cell>
      <Cell className="whitespace-nowrap">
        {transaction.needsReview ? (
          <span className="font-semibold text-warning">Yes · Review</span>
        ) : "No"}
      </Cell>
      <Cell>{display(transaction.productCode)}</Cell>
      <Cell className="break-words">{display(transaction.productName)}</Cell>
      <Cell className="break-words">{display(transaction.customerName)}</Cell>
      <Cell className="whitespace-nowrap">{display(transaction.maskedCardNumber)}</Cell>
      <Cell className="whitespace-nowrap">{display(transaction.maskedMobile)}</Cell>
      <Cell className="whitespace-nowrap text-right font-semibold tabular-nums">
        {optionalCurrency(transaction.amount)}
      </Cell>
      <Cell className="whitespace-nowrap text-right tabular-nums">{optionalCurrency(transaction.baseCharge)}</Cell>
      <Cell className="whitespace-nowrap text-right tabular-nums">
        {transaction.gstPercent == null ? "—" : `${transaction.gstPercent}%`}
      </Cell>
      <Cell className="whitespace-nowrap text-right tabular-nums">{optionalCurrency(transaction.gstAmount)}</Cell>
      <Cell className="whitespace-nowrap text-right font-semibold tabular-nums">{optionalCurrency(transaction.totalCharge)}</Cell>
      <Cell className="break-all">{display(transaction.bbpsOrderId)}</Cell>
      <Cell className="break-all">{display(transaction.operatorReference)}</Cell>
      <Cell className="break-words text-danger">{display(transaction.errorCode)}</Cell>
      <Cell className="break-words">{display(transaction.errorMessage)}</Cell>
      <Cell className="whitespace-nowrap">
        {pending
          ? transaction.nextCheckInSeconds == null ? "Not scheduled" : `${transaction.nextCheckInSeconds}s`
          : "—"}
      </Cell>
      <Cell className="whitespace-nowrap text-[11px] text-muted">
        {formatDateTime(transaction.createdAt)}
      </Cell>
      <Cell className="whitespace-nowrap text-[11px] text-muted">
        {formatDateTime(transaction.updatedAt)}
      </Cell>
      <Cell className="align-middle text-center">
        <Link
          to={`/transactions/${transaction.id}`}
          className="mx-auto inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-input border border-line px-3 py-2 text-xs font-semibold text-navy transition-colors hover:border-royal hover:text-royal"
        >
          View
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </Cell>
    </tr>
  );
}
