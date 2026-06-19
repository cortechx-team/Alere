"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login, register } from "@/lib/auth";
import { apiFetch } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);

  const [form, setForm] = useState({
    nome_completo: "",
    email: "",
    senha: "",
    confirmarSenha: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange =
    (campo: string) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({
        ...prev,
        [campo]: e.target.value,
      }));

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        await login(form.email, form.senha);
      } else {
        if (form.senha !== form.confirmarSenha) {
          setError("As senhas não coincidem.");
          setLoading(false);
          return;
        }
        await register(form.nome_completo, form.email, form.senha);
        await login(form.email, form.senha);
      }

      const me = await apiFetch("/auth/me/");
      if (!me.casa) {
        router.push("/casa");
      } else {
        router.push("/home");
      }
    } catch (err: any) {
      setError(
        err?.email?.[0] ??
          err?.erro ??
          err?.detail ??
          "Ocorreu um erro. Tente novamente."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    /* AJUSTE NO FUNDO: Mudado para w-screen e h-screen absolutos para garantir que o fundo cubra TUDO no monitor */
    <div className="fixed inset-0 w-screen h-screen bg-[#FBF7F2] font-sans flex flex-col items-center justify-center px-4 sm:px-6 antialiased overflow-y-auto">
      
      {/* AJUSTE DA LARGURA: md:max-w-md faz a caixinha ficar mais larga e imponente em telas de computador */}
      <div className="w-full max-w-sm md:max-w-md flex flex-col items-center my-auto py-6">
        
        {/* Logo / Título */}
        <div className="text-center mb-6 relative select-none">
          <svg
            className="absolute top-[-10px] right-[40px] w-5 h-5 text-[#6B7F3A] transform -rotate-[15deg] drop-shadow-sm opacity-95"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M21 3C11.6 3 3 11.6 3 21C3 21 7 21 12 16C17 11 21 3 21 3Z"
              fill="currentColor"
            />
            <path
              d="M21 3C15 9 9 15 3 21"
              stroke="#FBF7F2"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>

          <h1 className="text-5xl font-serif font-bold text-[#6B4226] tracking-tight relative z-10">
            Alere
          </h1>

          <p className="mt-2 text-xs text-zinc-400 font-medium tracking-wide">
            Gestão inteligente de seus alimentos
          </p>
        </div>

        {/* Card Principal */}
        <div className="w-full bg-white rounded-3xl border border-zinc-100 shadow-md p-6 md:p-8 h-[510px] flex flex-col justify-between overflow-hidden">
          
          <div className="flex flex-col flex-1 min-h-0">
            {/* Abas superiores */}
            <div className="flex bg-[#FBF7F2] rounded-xl p-1 mb-5 border border-zinc-100 shrink-0">
              <button
                type="button"
                onClick={() => { setIsLogin(true); setError(""); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                  isLogin ? "bg-white text-[#6B4226] shadow-sm" : "text-zinc-400 hover:text-zinc-600"
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => { setIsLogin(false); setError(""); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                  !isLogin ? "bg-white text-[#6B4226] shadow-sm" : "text-zinc-400 hover:text-zinc-600"
                }`}
              >
                Registrar
              </button>
            </div>

            {/* Formulário */}
            <form onSubmit={handleSubmit} className="space-y-4 flex-1 overflow-y-auto pr-0.5 custom-scrollbar pb-2">
              {!isLogin && (
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Nome completo
                  </label>
                  <input
                    type="text"
                    value={form.nome_completo}
                    onChange={handleChange("nome_completo")}
                    placeholder="Seu nome completo"
                    required
                    className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-xs outline-none transition"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  E-mail
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={handleChange("email")}
                  placeholder="seuemail@exemplo.com"
                  required
                  className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-xs outline-none transition"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Senha
                </label>
                <input
                  type="password"
                  value={form.senha}
                  onChange={handleChange("senha")}
                  placeholder="••••••••"
                  required
                  minLength={8}
                  className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-xs outline-none transition"
                />
              </div>

              {!isLogin && (
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Confirmar senha
                  </label>
                  <input
                    type="password"
                    value={form.confirmarSenha}
                    onChange={handleChange("confirmarSenha")}
                    placeholder="Repita sua senha"
                    required
                    className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-xs outline-none transition"
                  />
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl p-3 text-xs font-medium">
                  ⚠️ {error}
                </div>
              )}
            </form>
          </div>

          {/* Botão e Rodapé */}
          <div className="pt-3 border-t border-zinc-50 shrink-0 space-y-3">
            <button
              type="submit"
              onClick={(e) => {
                const formEl = document.querySelector("form");
                if (formEl) formEl.requestSubmit();
              }}
              disabled={loading}
              className="w-full bg-[#6B4226] text-white py-3.5 rounded-xl font-bold text-xs shadow-sm hover:opacity-95 disabled:opacity-50 transition duration-200 active:scale-[0.99]"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Carregando...
                </span>
              ) : isLogin ? "Entrar" : "Criar conta"}
            </button>

            {isLogin ? (
              <div className="text-center">
                <button
                  type="button"
                  className="text-[11px] text-[#6B4226] hover:underline font-semibold"
                >
                  Esqueceu a senha? Recuperar
                </button>
              </div>
            ) : (
              <p className="text-center text-[10px] text-zinc-400 leading-normal">
                Ao criar uma conta você concorda com os termos da plataforma.
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}