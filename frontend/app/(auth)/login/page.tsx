"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login, register } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);

<<<<<<< Updated upstream
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
=======
  const [form, setForm] = useState({
    nome_completo: "",
    email: "",
    senha: "",
  });
>>>>>>> Stashed changes

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

<<<<<<< Updated upstream
  async function handleSubmit() {
=======
  const set =
    (campo: string) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({
        ...prev,
        [campo]: e.target.value,
      }));

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

>>>>>>> Stashed changes
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
<<<<<<< Updated upstream
        await login(email, senha);
      } else {
        await register(nome, email, senha);
        await login(email, senha);
=======
        await login(form.email, form.senha);
      } else {
        await register(
          form.nome_completo,
          form.email,
          form.senha
        );

        await login(
          form.email,
          form.senha
        );
>>>>>>> Stashed changes
      }

      router.push("/home");
    } catch (err: any) {
      setError(
<<<<<<< Updated upstream
        err?.erro ||
          err?.detail ||
          err?.email?.[0] ||
          "Ocorreu um erro. Tente novamente."
=======
        err?.email?.[0] ??
          err?.erro ??
          err?.detail ??
          "Ocorreu um erro."
>>>>>>> Stashed changes
      );
    } finally {
      setLoading(false);
    }
  }

  return (
<<<<<<< Updated upstream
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
=======
    <div className="min-h-screen bg-[#FBF7F2] flex items-center justify-center px-6">

      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8">

        <div className="text-center mb-8">

          <h1 className="text-5xl font-bold text-[#6B4226]">
            Alere
          </h1>

          <p className="mt-3 text-gray-600">
            Gestão inteligente dos seus alimentos
          </p>

        </div>

        <div className="flex bg-[#FBF7F2] rounded-xl p-1 mb-8">

          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setError("");
            }}
            className={`flex-1 py-3 rounded-lg transition font-medium ${
>>>>>>> Stashed changes
              isLogin
                ? "bg-[#6B7F3A] text-white"
                : "text-gray-600"
            }`}
          >
            Entrar
          </button>

          <button
<<<<<<< Updated upstream
            onClick={() => {
              setError("");
              setIsLogin(false);
            }}
            className={`flex-1 py-2 rounded-lg transition ${
=======
            type="button"
            onClick={() => {
              setIsLogin(false);
              setError("");
            }}
            className={`flex-1 py-3 rounded-lg transition font-medium ${
>>>>>>> Stashed changes
              !isLogin
                ? "bg-[#6B7F3A] text-white"
                : "text-gray-600"
            }`}
          >
            Registrar
          </button>

        </div>

<<<<<<< Updated upstream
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
=======
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          {!isLogin && (
            <div>

              <label className="block text-sm font-medium mb-2">
                Nome completo
              </label>

              <input
                type="text"
                value={form.nome_completo}
                onChange={set("nome_completo")}
                className="w-full border border-zinc-300 rounded-xl p-3 outline-none focus:border-[#6B7F3A]"
                placeholder="Digite seu nome"
                required
              />

            </div>
          )}

          <div>

            <label className="block text-sm font-medium mb-2">
              E-mail
            </label>

            <input
              type="email"
              value={form.email}
              onChange={set("email")}
              className="w-full border border-zinc-300 rounded-xl p-3 outline-none focus:border-[#6B7F3A]"
              placeholder="Digite seu e-mail"
              required
            />

          </div>

          <div>

            <label className="block text-sm font-medium mb-2">
              Senha
            </label>

            <input
              type="password"
              value={form.senha}
              onChange={set("senha")}
              className="w-full border border-zinc-300 rounded-xl p-3 outline-none focus:border-[#6B7F3A]"
              placeholder="Digite sua senha"
              required
            />

          </div>

          {error && (
            <p className="text-red-500 text-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#6B7F3A] text-white py-3 rounded-xl font-semibold hover:opacity-90 disabled:opacity-50"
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
            <div className="text-center pt-2">

              <button
                type="button"
                className="text-sm text-[#6B4226] hover:underline"
              >
                Recuperar conta
              </button>

            </div>
          )}

        </form>

      </div>

>>>>>>> Stashed changes
    </div>
  );
}