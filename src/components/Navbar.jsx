import { Link, NavLink } from "react-router-dom";
import { CreditCard, LogOut } from "lucide-react";

export default function Navbar({ onLogout, showLogout = false }) {
  const linkClass = ({ isActive }) =>
    `relative whitespace-nowrap rounded-input px-2 py-2 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
      isActive ? "text-navy after:absolute after:inset-x-3 after:-bottom-[17px] after:h-0.5 after:bg-royal" : "text-muted hover:text-navy"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap text-navy" aria-label="SameDay home">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-navy sm:h-9 sm:w-9">
            <CreditCard className="h-5 w-5 text-white" strokeWidth={1.75} />
          </span>
          <span className="font-heading text-sm font-bold sm:text-base">SameDay</span>
        </Link>
        <nav className="flex shrink-0 items-center gap-0.5 sm:gap-1" aria-label="Main navigation">
          <NavLink to="/pay" className={linkClass}>Pay bill</NavLink>
          <NavLink to="/transactions" className={linkClass}>Transactions</NavLink>
          {showLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-input text-muted hover:bg-canvas hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
