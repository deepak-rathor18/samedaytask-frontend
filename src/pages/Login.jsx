import { useState } from "react";
import { CreditCard, Eye, EyeOff } from "lucide-react";
import Button from "../components/Button";
import Card from "../components/Card";
import api, { AUTH_TOKEN_STORAGE_KEY } from "../services/api";

export default function Login({ onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await api.post("/auth/login", { email, password });
      const token = response.data?.data?.token;
      if (typeof token !== "string" || !token) {
        throw new Error("Sign-in response was invalid. Please try again.");
      }
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
      onSuccess();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-4 py-10">
      <Card className="w-full max-w-md overflow-hidden shadow-[0_20px_60px_rgba(16,27,53,0.08)]">
        <div className="h-1.5 bg-royal" />
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-2 text-navy">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy">
              <CreditCard className="h-5 w-5 text-white" />
            </span>
            <span className="font-heading font-bold">SameDay</span>
          </div>
          <div className="mt-8">
            <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-navy">Sign in</h1>
            <p className="mt-2 text-sm leading-6 text-muted">
              Enter the demo account credentials to continue.
            </p>
          </div>

          <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-navy">
              Email address<span className="ml-1 text-danger" aria-hidden="true">*</span>
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 min-h-12 w-full rounded-input border border-line px-3 outline-none focus:border-royal focus:ring-2 focus:ring-royal/20"
                placeholder="Enter email"
                required
              />
            </label>

            <label className="block text-sm font-medium text-navy">
              Password<span className="ml-1 text-danger" aria-hidden="true">*</span>
              <span className="relative mt-2 block">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="min-h-12 w-full rounded-input border border-line py-3 pl-3 pr-12 outline-none focus:border-royal focus:ring-2 focus:ring-royal/20"
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-input text-muted transition hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-royal"
                >
                  {showPassword
                    ? <EyeOff className="h-5 w-5" aria-hidden="true" />
                    : <Eye className="h-5 w-5" aria-hidden="true" />}
                </button>
              </span>
            </label>

            {error && <p className="text-sm text-danger" role="alert">{error}</p>}

            <Button
              type="submit"
              className="w-full"
              loading={submitting}
              disabled={!email.trim() || !password}
            >
              Continue
            </Button>
          </form>
        </div>
      </Card>
    </main>
  );
}
