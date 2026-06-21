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

  const headers: Record<string, string> = {}

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json"
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const finalHeaders = {
    ...headers,
    ...options.headers,
  } as HeadersInit

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: finalHeaders,
  })

  if (!res.ok) {
    let errorData: any = {}
    
    try {
      errorData = await res.json()
    } catch (e) {
      errorData = { detail: `Erro ${res.status}: ${res.statusText}` }
    }

    // Cria um erro estruturado com informações úteis
    const error = new Error(
      errorData?.detail || 
      errorData?.message || 
      errorData?.error || 
      `Erro ${res.status}`
    )
    
    Object.assign(error, {
      status: res.status,
      statusText: res.statusText,
      data: errorData,
    })

    throw error
  }

  return res.json()
}