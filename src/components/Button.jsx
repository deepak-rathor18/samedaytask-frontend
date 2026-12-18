import { LoaderCircle } from "lucide-react";

const variants = {
  primary: "bg-navy text-white hover:bg-royal",
  secondary: "bg-white text-navy border border-line hover:bg-canvas",
  danger: "bg-danger text-white hover:bg-[#C9383D]",
  ghost: "bg-transparent text-navy hover:bg-canvas",
};

export default function Button({
  children,
  variant = "primary",
  loading = false,
  className = "",
  disabled,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-input px-5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {loading && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
