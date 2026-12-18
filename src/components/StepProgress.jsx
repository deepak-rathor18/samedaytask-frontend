import { Check } from "lucide-react";

const steps = ["Select biller", "Fetch bill", "Amount", "Confirm", "Result"];

export default function StepProgress({ active = 0 }) {
  return (
    <div aria-label="Payment progress">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
          Payment journey
        </p>
        <p className="text-xs font-medium text-muted">
          <span className="text-navy">{String(active + 1).padStart(2, "0")}</span> / {String(steps.length).padStart(2, "0")}
        </p>
      </div>
      <ol className="grid grid-cols-5 gap-2">
        {steps.map((step, index) => {
          const complete = index < active;
          const current = index === active;
          return (
            <li key={step} className="min-w-0">
              <div className={`h-1 rounded-full ${complete ? "bg-emerald" : current ? "bg-royal" : "bg-[#DCE2ED]"}`} />
              <div className="mt-2 flex items-center gap-1.5">
                <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                  complete ? "bg-emerald text-white" : current ? "bg-royal text-white" : "bg-[#E8ECF3] text-muted"
                }`} aria-current={current ? "step" : undefined}>
                  {complete ? <Check className="h-3 w-3" strokeWidth={2.5} /> : <span className="text-[9px]">{index + 1}</span>}
                </span>
                <span className={`truncate text-[10px] sm:text-xs ${current ? "font-semibold text-navy" : "text-muted"}`}>
                  {step}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
