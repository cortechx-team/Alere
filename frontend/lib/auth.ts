import Cookies from "js-cookie"
import { apiFetch } from "./api"

export async function register(nome_completo: string, email: string, senha: string) {
  return apiFetch("/auth/registro/", {
    method: "POST",
    body: JSON.stringify({ nome_completo, email, senha }),
  })
}

export async function login(email: string, senha: string) {
  const data = await apiFetch("/auth/login/", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  })
  Cookies.set("access_token", data.access, { expires: 1 })
  Cookies.set("refresh_token", data.refresh, { expires: 7 })
  return data
}

export async function getMe(token: string) {
  return apiFetch("/auth/me/", {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function logout() {
  Cookies.remove("access_token")
  Cookies.remove("refresh_token")
}

export function getToken() {
  return Cookies.get("access_token")
}

export async function getCurrentUser() {
  const token = Cookies.get("access_token");

  if (!token) {
    return null;
  }

  return apiFetch("/auth/me/", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}