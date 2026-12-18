import api from "./api";

export async function fetchBill(payload) {
  const response = await api.post("/bills/fetch", payload);
  return response.data.data;
}

export async function checkCharges(payload) {
  const response = await api.post("/bills/charges", payload);
  return response.data.data;
}

export async function createPayment(payload, idempotencyKey) {
  const response = await api.post("/payments", payload, {
    headers: { "Idempotency-Key": idempotencyKey },
  });
  return response.data.data;
}

export async function getTransaction(transactionId) {
  const response = await api.get(`/transactions/${transactionId}`);
  return response.data.data;
}

export async function checkTransactionStatus(transactionId) {
  const response = await api.post(`/transactions/${transactionId}/status`);
  return response.data.data;
}

export async function downloadReceipt(transactionId) {
  const response = await api.get(`/transactions/${transactionId}/receipt`, {
    responseType: "blob",
  });
  const objectUrl = window.URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = "credit-card-bill-payment-receipt.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 1000);
}
