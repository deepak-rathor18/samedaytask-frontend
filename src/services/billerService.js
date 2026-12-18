import api from "./api";

export async function getBillers() {
  const response = await api.get("/billers");
  return response.data.data;
}
