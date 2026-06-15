import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export async function getStats() {
  const { data } = await api.get("/api/dashboard/stats");
  return data;
}

export async function getUpcomingFlights() {
  const { data } = await api.get("/api/flights/upcoming");
  return data;
}

export async function getPendingFlights() {
  const { data } = await api.get("/api/flights/pending");
  return data;
}

export async function getMissedFlights() {
  const { data } = await api.get("/api/flights/missed");
  return data;
}

export async function searchBookings(query) {
  const { data } = await api.get("/api/search", { params: { q: query } });
  return data.results;
}

export async function markBoardingSent(bookingId) {
  const { data } = await api.put(`/api/boarding/${encodeURIComponent(bookingId)}`);
  return data;
}

export async function refreshCache() {
  const { data } = await api.post("/api/refresh");
  return data;
}
