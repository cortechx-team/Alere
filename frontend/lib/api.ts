import Cookies from "js-cookie"

export async function login(email: string, senha: string) {
  const data = await apiFetch("/auth/login/", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  })
  console.log("Token recebido:", data)
  Cookies.set("access_token", data.access, { expires: 1 })
  Cookies.set("refresh_token", data.refresh, { expires: 7 })
  return data
}

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = Cookies.get("access_token")
  console.log("Token:", token)

  // 1. Cria os cabeçalhos padrão
  const headers: Record<string, string> = {}

  // 2. SÓ adiciona application/json se NÃO for um envio de arquivo (FormData)
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json"
  }

  // 3. Adiciona o token se ele existir
  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  // 4. Junta tudo com os cabeçalhos que porventura venham lá do componente
  const finalHeaders = {
    ...headers,
    ...options.headers,
  } as HeadersInit

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: finalHeaders,
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({}))
    throw error
  }

  return res.json()
}