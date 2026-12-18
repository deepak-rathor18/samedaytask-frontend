import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { billerColor } from "../utils/billerColor";

export default function BankSelector({ billers, value, onChange, error, loading }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const rootRef = useRef(null);

  const matches = useMemo(() => {
    const sorted = [...billers].sort((a, b) =>
      a.productName.localeCompare(b.productName)
    );
    const normalized = query.trim().toLowerCase();
    return normalized
      ? sorted.filter((biller) =>
          biller.productName.toLowerCase().includes(normalized)
        )
      : sorted;
  }, [billers, query]);

  useEffect(() => {
    setHighlighted(0);
  }, [query]);

  useEffect(() => {
    function close(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function choose(biller) {
    onChange(biller);
    setOpen(false);
  }

  function handleKeyDown(event) {
    if (!open && (event.key === "ArrowDown" || event.key === "Enter")) {
      setOpen(true);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlighted((current) => Math.min(current + 1, matches.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlighted((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter" && matches[highlighted]) {
      event.preventDefault();
      choose(matches[highlighted]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <label htmlFor="card-biller-selector" className="mb-2 block text-sm font-medium text-navy">
        Card biller<span className="ml-1 text-danger" aria-hidden="true">*</span>
      </label>
      <button
        id="card-biller-selector"
        type="button"
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleKeyDown}
        disabled={loading}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-required="true"
        className="flex min-h-12 w-full items-center gap-3 rounded-input border border-line bg-white px-3 text-left outline-none focus:border-royal focus:ring-2 focus:ring-royal/20 disabled:opacity-60"
      >
        {value ? (
          <>
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: billerColor(value.productCode) }}
            >
              {value.productName.slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-navy">
              {value.productName}
            </span>
          </>
        ) : (
          <span className="flex-1 text-sm text-muted">
            {loading ? "Loading card billers..." : "Select a card biller"}
          </span>
        )}
        <ChevronDown className="h-4 w-4 shrink-0 text-muted" />
      </button>
      {error && <p className="mt-2 text-sm text-danger" role="alert">{error}</p>}

      {open && (
        <div className="absolute z-20 mt-2 w-full rounded-card border border-line bg-white p-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              autoFocus
              aria-label="Search card billers"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search card biller"
              className="min-h-11 w-full rounded-input border border-line pl-9 pr-3 text-sm outline-none focus:border-royal focus:ring-2 focus:ring-royal/20"
            />
          </div>
          <div className="mt-2 max-h-64 overflow-y-auto" role="listbox">
            {matches.map((biller, index) => (
              <button
                key={biller.productCode}
                type="button"
                role="option"
                aria-selected={index === highlighted}
                onMouseEnter={() => setHighlighted(index)}
                onClick={() => choose(biller)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-input px-2 text-left ${
                  index === highlighted ? "bg-canvas" : "hover:bg-canvas"
                }`}
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: billerColor(biller.productCode) }}
                >
                  {biller.productName.slice(0, 2).toUpperCase()}
                </span>
                <span className="flex-1 text-sm font-medium text-navy">{biller.productName}</span>
                {value?.productCode === biller.productCode && (
                  <Check className="h-4 w-4 text-royal" />
                )}
              </button>
            ))}
            {matches.length === 0 && (
              <p className="px-3 py-4 text-sm text-muted">No matching biller found.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
