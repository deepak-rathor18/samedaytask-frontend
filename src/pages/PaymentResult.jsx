import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Download, ExternalLink, RefreshCw } from "lucide-react";
import Card from "../components/Card";
import StatusBadge from "../components/StatusBadge";
import StatusAnimation from "../components/StatusAnimation";
import StepProgress from "../components/StepProgress";
import Button from "../components/Button";
import Skeleton from "../components/Skeleton";
import usePolling from "../hooks/usePolling";
import { checkTransactionStatus, downloadReceipt, getTransaction } from "../services/paymentService";
import { formatCurrency } from "../utils/formatCurrency";

export default function PaymentResult() {
  const { transactionId } = useParams();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [receiptLoading, setReceiptLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await getTransaction(transactionId);
      setTransaction(data);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, [transactionId]);

  useEffect(() => {
    load();
  }, [load]);

  const pending = ["PENDING", "UNKNOWN", "PROCESSING", "INITIATED"].includes(transaction?.status);
  const seconds = usePolling(load, transaction?.nextCheckInSeconds || 60, pending);

  async function handleCheckStatus() {
    setLoading(true);
    setLoadError("");
    try {
      const data = await checkTransactionStatus(transactionId);
      setTransaction(data);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDownloadReceipt() {
    setReceiptLoading(true);
    setLoadError("");
    try {
      await downloadReceipt(transactionId);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setReceiptLoading(false);
    }
  }

  if (loading && !transaction) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Skeleton className="h-64 w-full" />
      </main>
    );
  }

  if (!transaction) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Card className="p-6 text-center">
          <h1 className="font-heading text-xl font-bold text-navy">Transaction unavailable</h1>
          <p className="mt-2 text-sm text-muted" role="alert">
            {loadError || "We couldn’t load this transaction. Please try again."}
          </p>
          <Button variant="secondary" className="mt-5" onClick={load}>
            Try again
          </Button>
        </Card>
      </main>
    );
  }

  const failed = ["FAILED", "REFUNDED"].includes(transaction.status);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <StepProgress active={4} />
      <Card className="mt-8 p-5 text-center sm:p-8">
        {loadError && (
          <p className="mb-4 rounded-input bg-danger/5 p-3 text-left text-sm text-danger" role="alert">
            {loadError}
          </p>
        )}
        <StatusAnimation status={transaction.status} />
        <div className="mt-4 flex justify-center">
          <StatusBadge status={transaction.status} />
        </div>
        <h1 className="mt-4 font-heading text-2xl font-bold text-navy" aria-live="polite">
          {transaction.status === "SUCCESS"
            ? "Payment confirmed"
            : failed
              ? "This payment was not completed"
              : transaction.needsReview
                ? "We are still confirming this payment"
                : "Confirmation is pending"}
        </h1>
        {pending && (
          <p className="mt-2 text-sm text-muted">
            Do not pay again. Status refreshes in {seconds}s.
          </p>
        )}
        {transaction.needsReview && (
          <p className="mt-3 text-sm font-medium text-warning">
            Keep this reference: {transaction.transactionReference}
          </p>
        )}

        <dl className="mx-auto mt-6 max-w-md space-y-3 text-left text-sm">
          <div className="flex justify-between gap-4"><dt className="text-muted">Reference</dt><dd className="font-medium text-navy">{transaction.transactionReference}</dd></div>
          {transaction.bbpsOrderId && <div className="flex justify-between gap-4"><dt className="text-muted">BBPS order</dt><dd className="text-navy">{transaction.bbpsOrderId}</dd></div>}
          {transaction.operatorReference && <div className="flex justify-between gap-4"><dt className="text-muted">Operator reference</dt><dd className="text-navy">{transaction.operatorReference}</dd></div>}
          <div className="flex justify-between gap-4"><dt className="text-muted">Amount</dt><dd className="tabular-nums font-semibold text-navy">{formatCurrency(transaction.amount)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">Card</dt><dd className="text-navy">{transaction.maskedCardNumber}</dd></div>
        </dl>

        {transaction.status === "SUCCESS" && (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              variant="secondary"
              loading={receiptLoading}
              onClick={handleDownloadReceipt}
              className="w-full sm:w-auto"
            >
              <Download className="h-4 w-4" />
              Download receipt
            </Button>
            <Button onClick={() => navigate(`/transactions/${transactionId}`)} className="w-full sm:w-auto">
              <ExternalLink className="h-4 w-4" />
              View transaction
            </Button>
          </div>
        )}

        {failed && (
          <Button
            variant="secondary"
            className="mt-6"
            onClick={() => navigate("/pay")}
          >
            Start a fresh fetch
          </Button>
        )}

        {pending && (
          <Button
            variant="secondary"
            className="mt-6"
            loading={loading}
            onClick={handleCheckStatus}
          >
            <RefreshCw className="h-4 w-4" />
            Check status
          </Button>
        )}
      </Card>
    </main>
  );
}
