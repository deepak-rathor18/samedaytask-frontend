import { useEffect, useMemo, useState } from "react";
import { Search, RotateCw, X } from "lucide-react";
import Card from "../components/Card";
import Button from "../components/Button";
import Skeleton from "../components/Skeleton";
import TransactionTable from "../components/TransactionTable";
import { listTransactions } from "../services/transactionService";
import { getBillers } from "../services/billerService";
import useDebounce from "../hooks/useDebounce";

export default function Transactions() {
  const [items, setItems] = useState([]);
  const [billers, setBillers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [billersLoading, setBillersLoading] = useState(true);
  const [error, setError] = useState("");
  const [billersError, setBillersError] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [productCode, setProductCode] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const debouncedQuery = useDebounce(query, 300);
  const limit = 20;
  const today = new Date().toISOString().slice(0, 10);
  const showTransactionCount = !loading && !error;

  useEffect(() => {
    let active = true;
    setBillersLoading(true);
    setBillersError("");
    getBillers()
      .then((data) => {
        if (active) setBillers(data.billers);
      })
      .catch((requestError) => {
        if (active) setBillersError(requestError.message);
      })
      .finally(() => active && setBillersLoading(false));
    return () => {
      active = false;
    };
  }, [reload]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    listTransactions({
      q: debouncedQuery || undefined,
      status: status || undefined,
      productCode: productCode || undefined,
      from: from ? new Date(`${from}T00:00:00`).toISOString() : undefined,
      to: to ? new Date(`${to}T23:59:59.999`).toISOString() : undefined,
      page,
      limit,
    })
      .then((data) => {
        if (!active) return;
        setItems(data.items);
        setTotal(data.total);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [debouncedQuery, status, productCode, from, to, page, reload]);

  const pageCount = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total]);
  const hasFilters = Boolean(query || status || productCode || from || to);

  function clearFilters() {
    setQuery("");
    setStatus("");
    setProductCode("");
    setFrom("");
    setTo("");
    setPage(1);
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-royal">Your activity</p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.035em] text-navy sm:text-4xl">Transactions</h1>
          <p className="mt-2 text-sm text-muted">Search and review your previous bill payments.</p>
        </div>
        {showTransactionCount && (
          <p className="hidden pb-1 text-xs font-medium text-muted sm:block">
            {total} {total === 1 ? "record" : "records"}
          </p>
        )}
      </div>
      <Card className="p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.3fr)_minmax(160px,1fr)_minmax(170px,1fr)_minmax(150px,0.8fr)_minmax(150px,0.8fr)]">
          <label className="flex flex-col gap-1 text-[11px] font-medium text-muted sm:col-span-2 lg:col-span-1">
            Reference
            <span className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => {
                  setPage(1);
                  setQuery(event.target.value);
                }}
                placeholder="Search by reference"
                className="min-h-12 w-full rounded-input border border-line pl-9 pr-3 text-sm text-navy outline-none focus:border-royal focus:ring-2 focus:ring-royal/20"
              />
            </span>
          </label>
          <label className="flex flex-col gap-1 text-[11px] font-medium text-muted">
            Status
            <select
              value={status}
              onChange={(event) => {
                setPage(1);
                setStatus(event.target.value);
              }}
              className="min-h-12 rounded-input border border-line bg-white px-3 text-sm text-navy outline-none focus:border-royal focus:ring-2 focus:ring-royal/20"
            >
              <option value="">All statuses</option>
              {["INITIATED", "PROCESSING", "PENDING", "UNKNOWN", "SUCCESS", "FAILED", "REFUNDED"].map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[11px] font-medium text-muted">
            Biller
            <select
              value={productCode}
              onChange={(event) => {
                setPage(1);
                setProductCode(event.target.value);
              }}
              disabled={billersLoading || Boolean(billersError)}
              className="min-h-12 rounded-input border border-line bg-white px-3 text-sm text-navy outline-none focus:border-royal focus:ring-2 focus:ring-royal/20 disabled:opacity-60"
            >
              <option value="">{billersLoading ? "Loading billers..." : "All billers"}</option>
              {billers.map((biller) => (
                <option key={biller.productCode} value={biller.productCode}>{biller.productName}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[11px] font-medium text-muted">
            From
            <input
              type="date"
              value={from}
              max={to || today}
              onChange={(event) => {
                setPage(1);
                setFrom(event.target.value);
              }}
              className="min-h-12 rounded-input border border-line bg-white px-3 text-sm text-navy outline-none focus:border-royal focus:ring-2 focus:ring-royal/20"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] font-medium text-muted">
            To
            <input
              type="date"
              value={to}
              min={from || undefined}
              max={today}
              onChange={(event) => {
                setPage(1);
                setTo(event.target.value);
              }}
              className="min-h-12 rounded-input border border-line bg-white px-3 text-sm text-navy outline-none focus:border-royal focus:ring-2 focus:ring-royal/20"
            />
          </label>
        </div>

        <div className="mt-4 flex min-h-8 flex-wrap items-center justify-between gap-2">
          {billersError ? (
            <p className="text-xs text-danger" role="alert">
              Biller filter unavailable.{" "}
              <button type="button" className="font-semibold underline" onClick={() => setReload((value) => value + 1)}>
                Retry
              </button>
            </p>
          ) : <span />}
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-royal">
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>

        <div className="mt-4">
          {loading ? (
            <div className="space-y-3 p-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : error ? (
            <div className="px-4 py-10 text-center" role="alert">
              <p className="text-sm font-medium text-navy">Transactions couldn’t be loaded.</p>
              <p className="mt-1 text-xs text-muted">{error}</p>
              <Button variant="secondary" className="mt-4" onClick={() => setReload((value) => value + 1)}>
                <RotateCw className="h-4 w-4" />
                Try again
              </Button>
            </div>
          ) : items.length ? (
            <TransactionTable items={items} page={page} limit={limit} />
          ) : (
            <p className="p-8 text-center text-sm text-muted">No transactions match these filters.</p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
          {showTransactionCount && (
            <p className="text-xs text-muted">{total} transaction{total === 1 ? "" : "s"}</p>
          )}
          <div className="flex gap-2">
            <Button variant="secondary" disabled={loading || Boolean(error) || page <= 1} onClick={() => setPage((current) => current - 1)}>
              Previous
            </Button>
            <Button variant="secondary" disabled={loading || Boolean(error) || page >= pageCount} onClick={() => setPage((current) => current + 1)}>
              Next
            </Button>
          </div>
        </div>
      </Card>
    </main>
  );
}
