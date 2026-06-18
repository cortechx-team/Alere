import Cookies from "js-cookie"

export async function login(email: string, senha: string) {
  const data = await apiFetch("/auth/login/", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  })
  console.log("Token recebido:", data) // <- adicionar isso
  Cookies.set("access_token", data.access, { expires: 1 })
  Cookies.set("refresh_token", data.refresh, { expires: 7 })
  return data
}

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = Cookies.get("access_token")
  console.log("Token:", token)

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({}))
    throw error
  }

  return res.json()
}