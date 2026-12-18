import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Download } from "lucide-react";
import Card from "../components/Card";
import Button from "../components/Button";
import StatusBadge from "../components/StatusBadge";
import Skeleton from "../components/Skeleton";
import { downloadReceipt } from "../services/paymentService";
import { getTransaction } from "../services/transactionService";
import { formatCurrency } from "../utils/formatCurrency";

function formatDateTime(value) {
  return value
    ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "—";
}

function formatOptionalCurrency(value) {
  return value === null || value === undefined || value === ""
    ? "—"
    : formatCurrency(value);
}

function displayValue(value) {
  return value === null || value === undefined || value === "" ? "—" : value;
}

export default function TransactionDetails() {
  const { transactionId } = useParams();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [receiptLoading, setReceiptLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getTransaction(transactionId)
      .then((data) => active && setTransaction(data))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [transactionId, reload]);

  async function handleDownloadReceipt() {
    setReceiptLoading(true);
    setError("");
    try {
      await downloadReceipt(transactionId);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setReceiptLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <Skeleton className="h-72 w-full" />
      </main>
    );
  }

  if (!transaction) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Card className="p-6">
          <h1 className="font-heading text-xl font-bold text-navy">Transaction not found</h1>
          {error && <p className="mt-2 text-sm text-danger" role="alert">{error}</p>}
          <Button variant="secondary" className="mt-4" onClick={() => setReload((value) => value + 1)}>
            Try again
          </Button>
          <Link to="/transactions" className="mt-4 inline-flex">
            <Button variant="secondary">Back to transactions</Button>
          </Link>
        </Card>
      </main>
    );
  }

  const unresolved = ["INITIATED", "PROCESSING", "PENDING", "UNKNOWN"].includes(transaction.status);
  const detailItems = [
    ["Needs review", transaction.needsReview ? "Yes" : "No"],
    ["Card biller", transaction.productName],
    ["Biller code", transaction.productCode],
    ["Customer name", transaction.customerName],
    ["Masked card number", transaction.maskedCardNumber],
    ["Registered mobile", transaction.maskedMobile],
    ["Bill amount", formatOptionalCurrency(transaction.amount)],
    ["Base charge", formatOptionalCurrency(transaction.baseCharge)],
    ["GST rate", transaction.gstPercent == null ? "—" : `${transaction.gstPercent}%`],
    ["GST amount", formatOptionalCurrency(transaction.gstAmount)],
    ["Total charge", formatOptionalCurrency(transaction.totalCharge)],
    ["BBPS order ID", transaction.bbpsOrderId],
    ["Operator reference", transaction.operatorReference],
    ["Error code", transaction.errorCode],
    ["Next status check", unresolved
      ? transaction.nextCheckInSeconds == null
        ? "Not scheduled"
        : `${transaction.nextCheckInSeconds} seconds`
      : "Not applicable"],
    ["Created at", formatDateTime(transaction.createdAt)],
    ["Last updated", formatDateTime(transaction.updatedAt)],
  ];

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-7 sm:px-6 sm:py-10">
      <Link
        to="/transactions"
        className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-input px-3 text-sm font-semibold text-muted transition-colors hover:bg-white hover:text-royal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal"
      >
        <ArrowLeft className="h-4 w-4" />
        All transactions
      </Link>
      <Card className="p-5 sm:p-8">
        {error && <p className="mb-4 text-sm text-danger" role="alert">{error}</p>}
        <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Transaction ID</p>
            <h1 className="mt-1 break-all font-heading text-xl font-bold text-navy sm:text-2xl">
              {transaction.transactionReference}
            </h1>
            <p className="mt-2 text-sm text-muted">{transaction.productName}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
            <StatusBadge status={transaction.status} />
            {transaction.needsReview && (
              <span className="rounded-full bg-warning/10 px-3 py-1 text-xs font-semibold text-warning">
                Manual review required
              </span>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-navy">Transaction details</p>
          {transaction.status === "SUCCESS" && (
            <Button
              variant="primary"
              className="w-full sm:w-auto sm:min-w-[190px]"
              loading={receiptLoading}
              onClick={handleDownloadReceipt}
            >
              <Download className="h-4 w-4" />
              Download receipt
            </Button>
          )}
        </div>

        <dl className="mt-5 grid gap-x-8 sm:grid-cols-2">
          {detailItems.map(([label, value]) => (
            <div key={label} className="grid min-h-16 grid-cols-[minmax(110px,0.8fr)_minmax(0,1.2fr)] items-center gap-3 border-b border-line py-3">
              <dt className="text-xs font-medium text-muted">{label}</dt>
              <dd className="break-words text-right text-sm font-medium text-navy">
                {displayValue(value)}
              </dd>
            </div>
          ))}
        </dl>

        {transaction.errorMessage && (
          <p className="mt-5 rounded-input bg-warning/5 p-3 text-sm text-warning" role="status">
            {transaction.errorMessage}
          </p>
        )}
      </Card>
    </main>
  );
}
