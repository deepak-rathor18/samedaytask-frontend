import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RotateCw } from "lucide-react";
import BankSelector from "../components/BankSelector";
import CardPreview from "../components/CardPreview";
import SchemaForm from "../components/SchemaForm";
import StepProgress from "../components/StepProgress";
import Card from "../components/Card";
import Button from "../components/Button";
import { getBillers } from "../services/billerService";
import { fetchBill } from "../services/paymentService";
import { usePaymentFlow } from "../context/PaymentFlowContext";

export default function Payment() {
  const navigate = useNavigate();
  const { flow, setFlow } = usePaymentFlow();
  const [billers, setBillers] = useState([]);
  const [fieldSchema, setFieldSchema] = useState([]);
  const [loading, setLoading] = useState(true);
  const [billerError, setBillerError] = useState("");
  const [billerRetry, setBillerRetry] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    setBillerError("");
    getBillers()
      .then((data) => {
        if (!active) return;
        setBillers(data.billers);
        setFieldSchema(data.fieldSchema);
      })
      .catch((requestError) => {
        if (active) setBillerError(requestError.message);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [billerRetry]);

  function updateField(name, value) {
    setFlow((current) => {
      if (name === "number") return { ...current, lastFour: value };
      if (name === "customerNumber") return { ...current, mobile: value };
      if (name === "pincode") return { ...current, pincode: value };
      return current;
    });
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function validate() {
    const next = {};
    if (!flow.selectedBiller) next.biller = "Select a card biller.";
    fieldSchema.forEach((field) => {
      const value =
        field.name === "number"
          ? flow.lastFour
          : field.name === "customerNumber"
            ? flow.mobile
            : flow.pincode;
      if (field.required && !value) {
        next[field.name] = `${field.label} is required.`;
      } else if (value && !new RegExp(field.pattern).test(value)) {
        next[field.name] = `Enter a valid ${field.label.toLowerCase()}.`;
      }
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const bill = await fetchBill({
        productCode: flow.selectedBiller.productCode,
        number: flow.lastFour,
        customerNumber: flow.mobile,
        ...(flow.pincode ? { pincode: flow.pincode } : {}),
      });
      setFlow((current) => ({ ...current, bill }));
      navigate("/pay/bill");
    } catch {
      // The API client displays the customer-safe error.
    } finally {
      setSubmitting(false);
    }
  }

  const values = {
    number: flow.lastFour,
    customerNumber: flow.mobile,
    pincode: flow.pincode,
  };

  return (
    <main className="mx-auto w-full max-w-[1160px] px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      <StepProgress active={0} />
      <div className="mb-7 mt-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-royal">Bill payment · Step 1</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.035em] text-navy sm:text-4xl">Start with your card</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
          Select the card biller and enter the details used to find your bill. Fields marked * are required.
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_350px]">
        <Card className="p-5 sm:p-8">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {billerError ? (
              <div className="rounded-input border border-danger/20 bg-danger/5 p-3" role="alert">
                <p className="text-sm font-medium text-navy">Card billers couldn’t be loaded.</p>
                <p className="mt-1 text-xs text-muted">{billerError}</p>
                <button
                  type="button"
                  className="mt-2 inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-royal"
                  onClick={() => setBillerRetry((value) => value + 1)}
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  Try again
                </button>
              </div>
            ) : (
              <BankSelector
                billers={billers}
                value={flow.selectedBiller}
                loading={loading}
                error={errors.biller}
                onChange={(selectedBiller) =>
                  setFlow((current) => ({ ...current, selectedBiller }))
                }
              />
            )}
            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="h-20 animate-pulse rounded-card bg-line/70" />
                <div className="h-20 animate-pulse rounded-card bg-line/70" />
              </div>
            ) : (
              <SchemaForm
                fields={fieldSchema}
                values={values}
                errors={errors}
                onChange={updateField}
              />
            )}
            <div className="border-t border-line pt-5">
              <Button
                type="submit"
                loading={submitting}
                disabled={loading || Boolean(billerError) || billers.length === 0}
                className="w-full sm:w-auto sm:min-w-48"
              >
                Fetch bill
              </Button>
            </div>
          </form>
        </Card>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="border-l border-line pl-0 lg:pl-6">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.17em] text-muted">Card preview</p>
            <CardPreview biller={flow.selectedBiller} lastFour={flow.lastFour} />
            <p className="mt-4 max-w-sm text-xs leading-5 text-muted">
              Only the last four digits are used to identify the card. The full card number is never requested.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
