import { createContext, useCallback, useContext, useMemo, useState } from "react";

const PaymentFlowContext = createContext(null);

const initialFlow = {
  selectedBiller: null,
  lastFour: "",
  mobile: "",
  pincode: "",
  bill: null,
  charges: null,
  amount: null,
  panNumber: "",
  idempotencyKey: null,
};

export function PaymentFlowProvider({ children }) {
  const [flow, setFlow] = useState(initialFlow);
  const resetFlow = useCallback(() => setFlow(initialFlow), []);

  const value = useMemo(() => ({ flow, setFlow, resetFlow }), [flow, resetFlow]);
  return (
    <PaymentFlowContext.Provider value={value}>
      {children}
    </PaymentFlowContext.Provider>
  );
}

export function usePaymentFlow() {
  const context = useContext(PaymentFlowContext);
  if (!context) throw new Error("usePaymentFlow must be used within PaymentFlowProvider");
  return context;
}
