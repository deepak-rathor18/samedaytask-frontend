import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight, ChevronDown, CreditCard, LockKeyhole, RotateCw, ShieldCheck } from "lucide-react";
import Card from "../components/Card";
import Button from "../components/Button";
import BankSelector from "../components/BankSelector";
import Skeleton from "../components/Skeleton";
import SchemaForm from "../components/SchemaForm";
import TransactionTable from "../components/TransactionTable";
import CardPreview from "../components/CardPreview";
import { getBillers } from "../services/billerService";
import { fetchBill } from "../services/paymentService";
import { listTransactions } from "../services/transactionService";
import { usePaymentFlow } from "../context/PaymentFlowContext";

export default function Home() {
  const navigate = useNavigate();
  const { flow, setFlow } = usePaymentFlow();
  const [billers, setBillers] = useState([]);
  const [fieldSchema, setFieldSchema] = useState([]);
  const [billersLoading, setBillersLoading] = useState(true);
  const [billersError, setBillersError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [optionalFieldsOpen, setOptionalFieldsOpen] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [transactionsError, setTransactionsError] = useState("");
  const [billerRetry, setBillerRetry] = useState(0);
  const [transactionsRetry, setTransactionsRetry] = useState(0);
  const [lastFour, setLastFour] = useState("");
  const [mobile, setMobile] = useState("");
  const [pincode, setPincode] = useState("");
  const [error, setError] = useState("");
  const requiredFields = fieldSchema.filter((field) => field.required);
  const optionalFields = fieldSchema.filter((field) => !field.required);

  useEffect(() => {
    let active = true;
    setBillersLoading(true);
    setBillersError("");
    getBillers()
      .then((data) => {
        if (active) {
          setBillers(data.billers);
          setFieldSchema(data.fieldSchema);
        }
      })
      .catch((requestError) => {
        if (active) setBillersError(requestError.message);
      })
      .finally(() => active && setBillersLoading(false));
    return () => {
      active = false;
    };
  }, [billerRetry]);

  useEffect(() => {
    let active = true;
    setTransactionsLoading(true);
    setTransactionsError("");
    listTransactions({ page: 1, limit: 5 })
      .then((data) => {
        if (active) setTransactions(data.items);
      })
      .catch((requestError) => {
        if (active) setTransactionsError(requestError.message);
      })
      .finally(() => active && setTransactionsLoading(false));
    return () => {
      active = false;
    };
  }, [transactionsRetry]);

  function updateField(name, value) {
    setError("");
    if (name === "number") setLastFour(value);
    if (name === "customerNumber") setMobile(value);
    if (name === "pincode") setPincode(value);
  }

  function validateFields() {
    if (!flow.selectedBiller) {
      setError("Select a card biller.");
      return false;
    }

    for (const field of fieldSchema) {
      const value = {
        number: lastFour,
        customerNumber: mobile,
        pincode,
      }[field.name] || "";
      if (field.required && !value) {
        setError(`${field.label} is required.`);
        return false;
      }
      if (value && !new RegExp(field.pattern).test(value)) {
        setError(`Enter a valid ${field.label.toLowerCase()}.`);
        return false;
      }
    }
    setError("");
    return true;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validateFields()) return;
    setSubmitting(true);
    try {
      const bill = await fetchBill({
        productCode: flow.selectedBiller.productCode,
        number: lastFour,
        customerNumber: mobile,
        ...(pincode ? { pincode } : {}),
      });
      setFlow((current) => ({
        ...current,
        lastFour,
        mobile,
        pincode,
        bill,
      }));
      navigate("/pay/bill");
    } catch {
      // The API client displays the customer-safe error.
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
      <section className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-12">
        <div className="flex flex-col justify-center py-3 lg:py-8">
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-royal">
            <span className="h-px w-7 bg-royal" />
            Credit card bill payment
          </p>
          <h1 className="mt-5 max-w-[620px] font-heading text-[2.5rem] font-semibold leading-[1.08] tracking-[-0.045em] text-navy sm:text-6xl">
            Pay your credit card bill.
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-7 text-muted">
            Check the bill and service charges before you confirm. Your card number is never stored.
          </p>
          <div className="mt-8 hidden max-w-[390px] lg:block">
            <CardPreview biller={flow.selectedBiller} lastFour={lastFour} />
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-[11px] font-medium text-muted">
            <span className="inline-flex items-center gap-1.5">
              <LockKeyhole className="h-3.5 w-3.5 text-navy" />
              Encrypted in transit
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-navy" />
              Status verified by provider
            </span>
          </div>
        </div>

        <Card className="relative overflow-visible p-5 sm:p-7 lg:self-center">
          <div className="mb-6 flex items-start justify-between border-b border-line pb-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FA] text-navy">
                <CreditCard className="h-5 w-5" strokeWidth={1.7} />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Start here</p>
                <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight text-navy">Find your bill</h2>
                <p className="mt-1 text-xs text-muted">Fields marked * are required.</p>
              </div>
            </div>
          </div>
          <form className="space-y-5" onSubmit={handleSubmit}>
            {billersError ? (
              <div className="rounded-input border border-danger/20 bg-danger/5 p-3" role="alert">
                <p className="text-sm font-medium text-navy">Card billers couldn’t be loaded.</p>
                <p className="mt-1 text-xs text-muted">{billersError}</p>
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
                loading={billersLoading}
                onChange={(selectedBiller) =>
                  setFlow((current) => ({ ...current, selectedBiller }))
                }
              />
            )}
            {billersLoading && !billersError ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : (
              <SchemaForm
                fields={requiredFields}
                values={{ number: lastFour, customerNumber: mobile, pincode }}
                errors={{}}
                onChange={updateField}
                columns={2}
                showHints={false}
              />
            )}
            {!billersLoading && optionalFields.length > 0 && (
              <div>
                <button
                  type="button"
                  aria-expanded={optionalFieldsOpen}
                  onClick={() => setOptionalFieldsOpen((open) => !open)}
                  className="inline-flex min-h-9 items-center gap-1 text-sm font-medium text-royal"
                >
                  {optionalFieldsOpen ? "Hide optional details" : "Add optional details"}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${optionalFieldsOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {optionalFieldsOpen && (
                  <div className="mt-2">
                    <SchemaForm
                      fields={optionalFields}
                      values={{ number: lastFour, customerNumber: mobile, pincode }}
                      errors={{}}
                      onChange={updateField}
                      columns={1}
                    />
                  </div>
                )}
              </div>
            )}
            {error && <p className="text-sm text-danger" role="alert">{error}</p>}
            <Button
              type="submit"
              loading={submitting}
              disabled={billersLoading || Boolean(billersError) || billers.length === 0}
              className="group w-full justify-between px-5"
            >
              <span>Fetch bill</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </form>
        </Card>
      </section>

      <section className="mt-14 border-t border-line pt-7 sm:mt-16">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">Your activity</p>
            <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight text-navy">Recent transactions</h2>
          </div>
          <Link to="/transactions" className="group inline-flex items-center gap-1 text-sm font-semibold text-royal">
            View all
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-4">
          {transactionsLoading ? (
            <Card className="space-y-3 p-4">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </Card>
          ) : transactionsError ? (
            <Card className="p-6">
              <p className="text-sm font-medium text-navy" role="alert">
                Recent transactions couldn’t be loaded.
              </p>
              <p className="mt-1 text-xs text-muted">{transactionsError}</p>
              <button
                type="button"
                onClick={() => setTransactionsRetry((value) => value + 1)}
                className="mt-3 inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-royal"
              >
                <RotateCw className="h-3.5 w-3.5" />
                Try again
              </button>
            </Card>
          ) : transactions.length ? (
            <TransactionTable items={transactions} page={1} limit={5} />
          ) : (
            <Card className="p-6 text-sm text-muted">No transactions yet.</Card>
          )}
        </div>
      </section>
    </main>
  );
}
