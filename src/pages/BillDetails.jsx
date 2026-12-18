import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, Info } from "lucide-react";
import Card from "../components/Card";
import CardPreview from "../components/CardPreview";
import Button from "../components/Button";
import AmountInput from "../components/AmountInput";
import BillSummary from "../components/BillSummary";
import PaymentSummary from "../components/PaymentSummary";
import StepProgress from "../components/StepProgress";
import Input from "../components/Input";
import useDebounce from "../hooks/useDebounce";
import { checkCharges } from "../services/paymentService";
import { usePaymentFlow } from "../context/PaymentFlowContext";
import { formatCurrency } from "../utils/formatCurrency";

export default function BillDetails() {
  const navigate = useNavigate();
  const { flow, setFlow } = usePaymentFlow();
  const [amount, setAmount] = useState(String(flow.amount || ""));
  const [panNumber, setPanNumber] = useState(flow.panNumber || "");
  const [amountError, setAmountError] = useState("");
  const [chargesError, setChargesError] = useState("");
  const [chargesLoading, setChargesLoading] = useState(false);
  const [chargesOpen, setChargesOpen] = useState(false);
  const debouncedAmount = useDebounce(amount, 400);

  useEffect(() => {
    if (!flow.bill?.quoteId) navigate("/pay", { replace: true });
  }, [flow.bill?.quoteId, navigate]);

  const bill = flow.bill?.bill;
  const limits = flow.bill?.limits || { min: 1, max: 200000 };
  const chargeResponse =
    flow.charges?.amount === Number(amount) ? flow.charges : null;
  const charges = chargeResponse?.charges || null;
  const minimumDue = Number(bill?.minimumDue) || 0;
  const outstanding = Number(bill?.outstanding) || 0;
  const panRequired = Number(debouncedAmount) > (flow.bill?.panRequiredAbove || 49999);
  const amountPresets = [
    { label: "Minimum due", value: minimumDue },
    { label: "Total outstanding", value: outstanding },
  ].filter(({ value }) => value >= limits.min && value <= limits.max);
  if (!amountPresets.some(({ value }) => value === limits.max)) {
    amountPresets.push({ label: "Maximum allowed", value: limits.max });
  }

  useEffect(() => {
    let active = true;
    const quoteId = flow.bill?.quoteId;
    const numericAmount = Number(debouncedAmount);
    setChargesError("");

    if (!quoteId) {
      setChargesLoading(false);
      setFlow((current) => ({ ...current, charges: null }));
      return () => {
        active = false;
      };
    }

    if (!Number.isInteger(numericAmount) || numericAmount < limits.min || numericAmount > limits.max) {
      setAmountError(numericAmount ? "Enter an amount within the permitted range." : "");
      setChargesLoading(false);
      setFlow((current) => ({ ...current, charges: null }));
      return () => {
        active = false;
      };
    }

    setAmountError("");
    setChargesLoading(true);
    setFlow((current) => ({ ...current, charges: null }));
    checkCharges({ quoteId, amount: numericAmount })
      .then((data) => {
        if (!active) return;
        setFlow((current) => ({
          ...current,
          amount: numericAmount,
          charges: data,
        }));
      })
      .catch((requestError) => {
        if (!active) return;
        setChargesError(requestError.message || "We couldn't confirm the charges. Please try again.");
        setFlow((current) => ({ ...current, charges: null }));
      })
      .finally(() => {
        if (active) setChargesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedAmount, flow.bill?.quoteId, limits.min, limits.max]);

  function updateAmount(value) {
    setAmount(value);
    setAmountError("");
    setChargesError("");
  }

  function setPreset(value) {
    updateAmount(String(value));
  }

  function validatePan() {
    if (!panRequired) return "";
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panNumber)) {
      return "Enter PAN in the format ABCDE1234F.";
    }
    return "";
  }

  function continueToConfirm() {
    const numericAmount = Number(amount);
    if (!Number.isInteger(numericAmount) || numericAmount < limits.min || numericAmount > limits.max) {
      setAmountError("Enter an amount within the permitted range.");
      return;
    }
    const panError = validatePan();
    if (panError) {
      setAmountError(panError);
      return;
    }
    if (
      !flow.bill?.quoteId ||
      chargesLoading ||
      !flow.charges?.confirmationToken ||
      flow.charges.amount !== numericAmount
    ) {
      setAmountError("Wait for the charges to be confirmed.");
      return;
    }
    setFlow((current) => ({
      ...current,
      amount: numericAmount,
      panNumber,
    }));
    navigate("/pay/confirm");
  }

  if (!flow.bill?.quoteId) return null;

  return (
    <main className="mx-auto w-full max-w-[1160px] px-4 pt-7 pb-28 sm:px-6 sm:pt-10 sm:pb-28 md:pb-10 lg:px-8">
      <StepProgress active={2} />
      <div className="mb-7 mt-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-royal">Bill payment · Step 3</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.035em] text-navy sm:text-4xl">Review your bill</h1>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(240px,300px)] lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card className="p-5 sm:p-8">
            <h2 className="font-heading text-lg font-semibold text-navy">Bill details</h2>
            <div className="mt-6">
              <BillSummary bill={flow.bill} />
            </div>
          </Card>

          <Card className="p-5 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-semibold text-navy">Choose amount</h2>
              <p className="text-xs text-muted"><span className="text-danger">*</span> Required</p>
            </div>
            {minimumDue > 0 && (
              <div className="mt-3 flex items-start gap-2 rounded-input border border-line bg-canvas p-3 text-sm text-muted">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Minimum due is advisory. Check the applicable amount with your card issuer.
                  {minimumDue > limits.max && (
                    <> It is above the maximum payable for this bill; you can pay up to {formatCurrency(limits.max)} here.</>
                  )}
                  {outstanding > limits.max && minimumDue <= limits.max && (
                    <> The full outstanding amount is above the maximum payable for this bill.</>
                  )}
                </span>
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              {amountPresets.map(({ label, value }) => (
                <Button key={label} variant="secondary" onClick={() => setPreset(value)}>
                  {label}
                </Button>
              ))}
            </div>

            <div className="mt-5">
              <AmountInput
                value={amount}
                onChange={updateAmount}
                min={limits.min}
                max={limits.max}
                error={amountError}
              />
            </div>
            {chargesError && (
              <p className="mt-3 text-sm text-danger" role="alert">
                {chargesError}
              </p>
            )}

            {panRequired && (
              <div className="mt-5">
                <Input
                  id="pan-number"
                  label="PAN"
                  required
                  value={panNumber}
                  maxLength={10}
                  onChange={(event) => setPanNumber(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10))}
                  hint="PAN and an eligible account are required for amounts above ₹49,999."
                />
              </div>
            )}

            <div className="mt-5 border-t border-line pt-5">
              <button
                type="button"
                onClick={() => setChargesOpen((current) => !current)}
                className="flex min-h-11 w-full items-center justify-between text-left"
                aria-expanded={chargesOpen}
              >
                <span className="text-sm font-semibold text-navy">Charge breakdown</span>
                <ChevronDown className={`h-4 w-4 text-muted transition-transform ${chargesOpen ? "rotate-180" : ""}`} />
              </button>
              {chargesOpen && (
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-muted">Scheme</dt><dd className="text-navy">{flow.charges?.schemeName || "—"}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">Base charge</dt><dd>{formatCurrency(charges?.baseCharge)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">GST</dt><dd>{charges?.gstPercent || 0}% · {formatCurrency(charges?.gstAmount)}</dd></div>
                  <div className="flex justify-between border-t border-line pt-2"><dt className="text-muted">Total charge</dt><dd className="font-semibold">{formatCurrency(charges?.totalCharge)}</dd></div>
                </dl>
              )}
            </div>

            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:static md:mt-6 md:border-0 md:bg-transparent md:p-0">
              <Button
                className="w-full"
                loading={chargesLoading}
                disabled={!charges || chargesLoading || flow.charges?.amount !== Number(amount)}
                onClick={continueToConfirm}
              >
                Continue to confirm
              </Button>
            </div>
          </Card>
        </div>

        <aside className="md:sticky md:top-6 md:self-start">
          <div className="space-y-4">
            <CardPreview biller={flow.selectedBiller} lastFour={flow.lastFour} />
            <Card className="p-5">
              <h2 className="mb-4 font-heading text-sm font-semibold text-navy">Payment summary</h2>
              <PaymentSummary amount={amount} charges={charges} />
            </Card>
          </div>
        </aside>
      </div>
    </main>
  );
}
