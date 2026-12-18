import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import Card from "../components/Card";
import CardPreview from "../components/CardPreview";
import BillSummary from "../components/BillSummary";
import PaymentSummary from "../components/PaymentSummary";
import StepProgress from "../components/StepProgress";
import Button from "../components/Button";
import { usePaymentFlow } from "../context/PaymentFlowContext";
import { createPayment } from "../services/paymentService";

export default function PaymentConfirmation() {
  const navigate = useNavigate();
  const { flow, setFlow } = usePaymentFlow();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!flow.bill || !flow.charges || flow.amount == null) {
      navigate("/pay", { replace: true });
    }
  }, [flow, navigate]);

  async function handlePay() {
    if (submitting) return;
    setSubmitting(true);

    let idempotencyKey = flow.idempotencyKey;
    if (!idempotencyKey) {
      idempotencyKey = crypto.randomUUID();
      setFlow((current) => ({ ...current, idempotencyKey }));
    }

    try {
      const result = await createPayment(
        {
          confirmationToken: flow.charges.confirmationToken,
          ...(flow.panNumber ? { panNumber: flow.panNumber } : {}),
        },
        idempotencyKey
      );
      navigate(`/payment/result/${result.transactionId}`);
    } catch {
      setSubmitting(false);
    }
  }

  if (!flow.bill || !flow.charges) return null;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <StepProgress active={3} />
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="p-5 sm:p-8">
          <h1 className="font-heading text-2xl font-bold text-navy">Confirm payment</h1>
          <p className="mt-2 text-sm text-muted">
            Review the details before confirming.
          </p>
          <div className="mt-6">
            <BillSummary bill={flow.bill} />
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <PaymentSummary amount={flow.amount} charges={flow.charges.charges} />
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs text-muted">
            <LockKeyhole className="h-4 w-4" />
            PAN is used only for this payment and is not stored.
          </div>
          <div className="fixed inset-x-0 bottom-0 z-30 flex flex-col-reverse gap-3 border-t border-line bg-white p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:flex-row lg:static lg:mt-6 lg:border-0 lg:bg-transparent lg:p-0">
            <Button variant="secondary" onClick={() => navigate("/pay/bill")} className="sm:w-auto">
              <ArrowLeft className="h-4 w-4" />
              Cancel
            </Button>
            <Button loading={submitting} onClick={handlePay} className="flex-1 sm:flex-none">
              Confirm and pay
            </Button>
          </div>
        </Card>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <Card className="p-5">
            <CardPreview biller={flow.selectedBiller} lastFour={flow.lastFour} />
          </Card>
        </aside>
      </div>
    </main>
  );
}
