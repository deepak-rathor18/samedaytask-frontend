export default function AmountInput({ value, onChange, min, max, error }) {
  function update(event) {
    onChange(event.target.value.replace(/[^\d]/g, ""));
  }

  return (
    <div>
      <label htmlFor="amount" className="mb-2 block text-sm font-medium text-navy">
        Payment amount<span className="ml-1 text-danger" aria-hidden="true">*</span>
      </label>
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-navy">₹</span>
        <input
          id="amount"
          required
          type="text"
          inputMode="numeric"
          value={value}
          onChange={update}
          className="tabular-nums min-h-12 w-full rounded-input border border-line bg-white pl-9 pr-4 text-lg font-semibold text-navy outline-none focus:border-royal focus:ring-2 focus:ring-royal/20"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "amount-error" : "amount-hint"}
          placeholder={String(min)}
        />
      </div>
      {error ? (
        <p id="amount-error" className="mt-2 text-sm text-danger" role="alert">{error}</p>
      ) : (
        <p id="amount-hint" className="mt-2 text-xs text-muted">
          Enter ₹{min.toLocaleString("en-IN")} to ₹{max.toLocaleString("en-IN")}
        </p>
      )}
    </div>
  );
}
