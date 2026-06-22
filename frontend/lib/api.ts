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
  console.log("Token ativo na requisição:", token)

  // 1. Usar a classe nativa Headers resolve incompatibilidades de propriedades
  const headers = new Headers()

  // 2. Só define JSON se não for arquivo
  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json")
  }

  // 3. Injeta a autenticação com segurança
  if (token) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  // 4. Se você passou algum header customizado na chamada, mescla aqui
  if (options.headers) {
    Object.entries(options.headers).forEach(([key, value]) => {
      headers.set(key, value)
    })
  }

  // 5. Faz a requisição com o objeto Headers limpo
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers, // Passa a instância da classe Headers
  })

  if (!res.ok) {
    let errorData: any = {}
    
    try {
      errorData = await res.json()
    } catch (e) {
      errorData = { detail: `Erro ${res.status}: ${res.statusText}` }
    }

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