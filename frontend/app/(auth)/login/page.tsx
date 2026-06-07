"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { login } from "@/lib/auth"

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: "", senha: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      await login(form.email, form.senha)
      router.push("/home")
    } catch (err: any) {
      setError(err?.detail ?? "E-mail ou senha inválidos.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-4 p-8 bg-white rounded-2xl shadow-sm">
      <h1 className="text-2xl font-semibold text-zinc-800">Entrar</h1>

      <input
        type="email"
        placeholder="E-mail"
        onChange={set("email")}
        required
        className="border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-600"
      />
      <input
        type="password"
        placeholder="Senha"
        onChange={set("senha")}
        required
        className="border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-600"
      />

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="bg-green-700 text-white rounded-xl py-3 text-sm font-medium hover:bg-green-800 disabled:opacity-50"
      >
        {loading ? "Entrando..." : "Entrar"}
      </button>

      <p className="text-center text-sm text-zinc-500">
        Não tem conta?{" "}
        <Link href="/register" className="text-green-700 font-medium">Criar conta</Link>
      </p>
    </form>
  )
}