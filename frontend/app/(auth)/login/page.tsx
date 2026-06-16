"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login, register } from "@/lib/auth";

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

      router.push("/home");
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
    // Cores em tons terrosos: creme #FBF7F2 e tipografia Nunito (font-sans)
    <div className="min-h-screen bg-[#FBF7F2] font-sans flex flex-col items-center justify-center px-6 antialiased">
      

      <div className="w-full max-w-sm flex flex-col items-center">
        
      
        <div className="text-center mb-8 relative select-none">
          
       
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

    
        <div className="w-full bg-white rounded-3xl border border-zinc-100 shadow-sm p-6">
          
          {/* entrar / registrar) */}
          <div className="flex bg-[#FBF7F2] rounded-xl p-1 mb-6 border border-zinc-100">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setError("");
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                isLogin
                  ? "bg-white text-[#6B4226] shadow-sm"
                  : "text-zinc-400 hover:text-zinc-600"
              }`}
            >
              Entrar
            </button>

            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setError("");
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                !isLogin
                  ? "bg-white text-[#6B4226] shadow-sm"
                  : "text-zinc-400 hover:text-zinc-600"
              }`}
            >
              Registrar
            </button>
          </div>


          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* nome completo*/}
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

            {/* email */}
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

            {/* confirmar senha ( apenas no registro) */}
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

  
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#6B4226] text-white py-3.5 rounded-xl font-bold text-xs shadow-sm hover:opacity-95 disabled:opacity-50 transition duration-200 active:scale-[0.99] mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Carregando...
                </span>
              ) : isLogin ? (
                "Entrar"
              ) : (
                "Criar conta"
              )}
            </button>

            {/* Link de Recuperação de Senha */}
            {isLogin ? (
              <div className="text-center pt-2">
                <button
                  type="button"
                  className="text-[11px] text-[#6B4226] hover:underline font-semibold"
                >
                  Esqueceu a senha? Recuperar
                </button>
              </div>
            ) : (
              <p className="text-center text-[10px] text-zinc-400 leading-normal pt-2">
                Ao criar uma conta você concorda com os termos da plataforma.
              </p>
            )}

          </form>
        </div>
      </div>

    </div>
  );
}