"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login, register } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, senha);
      } else {
        await register(nome, email, senha);
        await login(email, senha);
      }

      router.push("/home");
    } catch (err: any) {
      setError(
        err?.erro ||
          err?.detail ||
          err?.email?.[0] ||
          "Ocorreu um erro. Tente novamente."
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

        <div className="flex bg-[#FBF7F2] rounded-xl p-1 mb-6">

          <button
            onClick={() => {
              setError("");
              setIsLogin(true);
            }}
            className={`flex-1 py-2 rounded-lg transition ${
              isLogin
                ? "bg-[#6B7F3A] text-white"
                : "text-gray-600"
            }`}
          >
            Entrar
          </button>

          <button
            onClick={() => {
              setError("");
              setIsLogin(false);
            }}
            className={`flex-1 py-2 rounded-lg transition ${
              !isLogin
                ? "bg-[#6B7F3A] text-white"
                : "text-gray-600"
            }`}
          >
            Registrar
          </button>

        </div>

        {!isLogin && (
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium">
              Nome Completo
            </label>

            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Digite seu nome"
              className="w-full border border-zinc-200 rounded-xl p-3 outline-none focus:border-[#6B7F3A]"
            />
          </div>
        )}

        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">
            E-mail
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Digite seu e-mail"
            className="w-full border border-zinc-200 rounded-xl p-3 outline-none focus:border-[#6B7F3A]"
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">
            Senha
          </label>

          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Digite sua senha"
            className="w-full border border-zinc-200 rounded-xl p-3 outline-none focus:border-[#6B7F3A]"
          />
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="
            w-full
            bg-[#6B7F3A]
            text-white
            py-3
            rounded-xl
            font-semibold
            hover:opacity-90
            disabled:opacity-50
          "
        >
          {loading
            ? isLogin
              ? "Entrando..."
              : "Criando conta..."
            : isLogin
            ? "Entrar"
            : "Criar Conta"}
        </button>

        {isLogin && (
          <p className="text-center text-sm mt-4 text-[#6B4226]">
            Esqueceu sua senha?
          </p>
        )}

      </div>
    </div>
  );
}