"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { register, login } from "@/lib/auth"

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ nome_completo: "", email: "", senha: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      await register(form.nome_completo, form.email, form.senha)
      await login(form.email, form.senha)
      router.push("/home")
    } catch (err: any) {
      setError(err?.email?.[0] ?? err?.erro ?? err?.detail ?? "Erro ao criar conta.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-4 p-8 bg-white rounded-2xl shadow-sm">
      <h1 className="text-2xl font-semibold text-zinc-800">Criar conta</h1>

      <input
        type="text"
        placeholder="Nome completo"
        onChange={set("nome_completo")}
        required
        className="border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-600"
      />
      <input
        type="email"
        placeholder="E-mail"
        onChange={set("email")}
        required
        className="border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-600"
      />
      <input
        type="password"
        placeholder="Senha (mín. 8 caracteres)"
        onChange={set("senha")}
        required
        minLength={8}
        className="border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-600"
      />

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="bg-green-700 text-white rounded-xl py-3 text-sm font-medium hover:bg-green-800 disabled:opacity-50"
      >
        {loading ? "Criando conta..." : "Criar conta"}
      </button>

      <p className="text-center text-sm text-zinc-500">
        Já tem conta?{" "}
        <Link href="/login" className="text-green-700 font-medium">Entrar</Link>
      </p>
    </form>
  )
}