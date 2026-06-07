"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { register, login } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    nome_completo: "",
    email: "",
    senha: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set =
    (campo: string) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((old) => ({
        ...old,
        [campo]: e.target.value,
      }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await register(
        form.nome_completo,
        form.email,
        form.senha
      );

      await login(
        form.email,
        form.senha
      );

      router.push("/home");
    } catch (err: any) {
      setError(
        err?.email?.[0] ??
          err?.erro ??
          err?.detail ??
          "Erro ao criar conta."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FBF7F2] flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-8">

        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-[#6B4226]">
            Alere
          </h1>

          <p className="mt-3 text-gray-600">
            Organize seus alimentos e reduza desperdícios
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >

          <input
            type="text"
            placeholder="Nome completo"
            value={form.nome_completo}
            onChange={set("nome_completo")}
            required
            className="w-full border rounded-xl p-3"
          />

          <input
            type="email"
            placeholder="E-mail"
            value={form.email}
            onChange={set("email")}
            required
            className="w-full border rounded-xl p-3"
          />

          <input
            type="password"
            placeholder="Senha"
            value={form.senha}
            onChange={set("senha")}
            required
            minLength={8}
            className="w-full border rounded-xl p-3"
          />

          {error && (
            <p className="text-red-500 text-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="bg-[#6B7F3A] text-white py-3 rounded-xl font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {loading
              ? "Criando conta..."
              : "Criar Conta"}
          </button>

          <p className="text-center text-sm text-gray-600">
            Já possui conta?{" "}
            <Link
              href="/login"
              className="text-[#6B4226] font-semibold"
            >
              Entrar
            </Link>
          </p>
        </form>

      </div>
    </div>
  );
}