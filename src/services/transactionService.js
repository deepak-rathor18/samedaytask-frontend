import api from "./api";

export async function listTransactions(params) {
  const response = await api.get("/transactions", { params });
  return response.data.data;
}

export async function getTransaction(transactionId) {
  const response = await api.get(`/transactions/${transactionId}`);
  return response.data.data;
}
