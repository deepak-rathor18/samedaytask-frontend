import { LockKeyhole, ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <span>Encrypted in transit</span>
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <LockKeyhole className="h-4 w-4" strokeWidth={1.75} />
            Card number never stored
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
            Verified status
          </span>
        </div>
      </div>
    </footer>
  );
}
