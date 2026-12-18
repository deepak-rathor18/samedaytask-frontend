import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Button from "./components/Button";
import Card from "./components/Card";
import Login from "./pages/Login";
import api, { AUTH_TOKEN_STORAGE_KEY } from "./services/api";
import NotFound from "./pages/NotFound";
import Payment from "./pages/Payment";
import BillDetails from "./pages/BillDetails";
import PaymentConfirmation from "./pages/PaymentConfirmation";
import PaymentResult from "./pages/PaymentResult";
import Home from "./pages/Home";
import Transactions from "./pages/Transactions";
import TransactionDetails from "./pages/TransactionDetails";
import PageTransition from "./components/PageTransition";
import { usePaymentFlow } from "./context/PaymentFlowContext";

export default function App() {
  const location = useLocation();
  const { resetFlow } = usePaymentFlow();
  const [authStatus, setAuthStatus] = useState("checking");
  const [authError, setAuthError] = useState("");
  const [authUnavailable, setAuthUnavailable] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [authRetry, setAuthRetry] = useState(0);

  useEffect(() => {
    const path = location.pathname;
    const inPaymentFlow =
      path === "/pay" ||
      path.startsWith("/pay/") ||
      path.startsWith("/payment/result/");

    if (!inPaymentFlow) resetFlow();
  }, [location.pathname, resetFlow]);

  useEffect(() => {
    let active = true;

    api.get("/auth/status")
      .then((response) => {
        if (!active) return;
        const { enabled, authenticated } = response.data.data;
        setShowLogout(enabled && authenticated);
        if (!enabled && !authenticated) {
          setAuthUnavailable(true);
          setAuthError("Set DEMO_AUTH_ENABLED, DEMO_LOGIN_EMAIL, and DEMO_LOGIN_PASSWORD_HASH in the backend .env file.");
          setAuthStatus("error");
        } else {
          setAuthUnavailable(false);
          setAuthStatus(!authenticated ? "login" : "ready");
        }
      })
      .catch((error) => {
        if (!active) return;
        setAuthError(error.message);
        setAuthStatus("error");
      });

    const showLogin = () => {
      setShowLogout(false);
      setAuthUnavailable(false);
      setAuthStatus("login");
    };
    window.addEventListener("auth-required", showLogin);

    return () => {
      active = false;
      window.removeEventListener("auth-required", showLogin);
    };
  }, [authRetry]);

  function logout() {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    window.location.reload();
  }

  if (authStatus === "checking") {
    return <main className="grid min-h-screen place-items-center text-sm text-muted">Checking sign-in...</main>;
  }

  if (authStatus === "login") {
    return <Login onSuccess={() => window.location.reload()} />;
  }

  if (authStatus === "error") {
    return (
      <main className="mx-auto grid min-h-screen w-full max-w-md place-items-center px-4">
        <Card className="w-full p-6 text-center">
          <h1 className="font-heading text-lg font-semibold text-navy">
            {authUnavailable ? "Demo sign-in isn’t configured" : "Couldn’t check sign-in status"}
          </h1>
          <p className="mt-2 text-sm text-muted">{authError}</p>
          <Button className="mt-5" onClick={() => {
            setAuthError("");
            setAuthUnavailable(false);
            setAuthStatus("checking");
            setAuthRetry((value) => value + 1);
          }}>
            Try again
          </Button>
        </Card>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-input focus:bg-white focus:px-4 focus:py-3 focus:text-navy focus:ring-2 focus:ring-royal"
      >
        Skip to content
      </a>
      <Navbar onLogout={logout} showLogout={showLogout} />
      <div id="main-content" className="flex flex-1 flex-col">
        {authError && (
          <p className="mx-auto mt-3 w-full max-w-7xl px-4 text-sm text-danger" role="alert">
            {authError}
          </p>
        )}
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <PageTransition>
                  <Home />
                </PageTransition>
              }
            />
            <Route
              path="/pay"
              element={
                <PageTransition>
                  <Payment />
                </PageTransition>
              }
            />
            <Route
              path="/pay/bill"
              element={
                <PageTransition>
                  <BillDetails />
                </PageTransition>
              }
            />
            <Route
              path="/pay/confirm"
              element={
                <PageTransition>
                  <PaymentConfirmation />
                </PageTransition>
              }
            />
            <Route
              path="/payment/result/:transactionId"
              element={
                <PageTransition>
                  <PaymentResult />
                </PageTransition>
              }
            />
            <Route
              path="/transactions"
              element={
                <PageTransition>
                  <Transactions />
                </PageTransition>
              }
            />
            <Route
              path="/transactions/:transactionId"
              element={
                <PageTransition>
                  <TransactionDetails />
                </PageTransition>
              }
            />
            <Route
              path="*"
              element={
                <PageTransition>
                  <NotFound />
                </PageTransition>
              }
            />
          </Routes>
        </AnimatePresence>
      </div>
      <Footer />
    </div>
  );
}
