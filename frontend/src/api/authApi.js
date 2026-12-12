import apiClient from "./client.js";

export async function registerUser({ name, email, password }) {
  const { data } = await apiClient.post("/api/auth/register", {
    name,
    email,
    password,
  });
  return data;
}

export async function loginUser({ email, password }) {
  const { data } = await apiClient.post("/api/auth/login", {
    email,
    password,
  });
  return data;
}
