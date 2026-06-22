"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { logout as fazerLogout } from "@/lib/auth";

interface Casa {
  id: string;
  nome: string;
}

interface Perfil {
  id: string;
  nome_completo: string;
  email: string;
  casa: Casa | null;
  is_admin: boolean;
  dia_compras: number | null;
}

export default function SettingsPage() {
  const router = useRouter();

  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [loadingMe, setLoadingMe] = useState(true);

  // Adicionar membro
  const [email, setEmail] = useState("");
  const [addLoading, setAddLoading] = useState(false);
  const [addErro, setAddErro] = useState<string | null>(null);
  const [addSucesso, setAddSucesso] = useState<string | null>(null);

  // Sair da casa
  const [sairLoading, setSairLoading] = useState(false);

  // Copiou o código
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    async function fetchPerfil() {
      try {
        const me = await apiFetch("/auth/me/");
        setPerfil(me);
        // Se não tem casa, não deveria estar aqui
        if (!me.casa) {
          router.push("/casa");
        }
      } catch {
        router.push("/login");
      } finally {
        setLoadingMe(false);
      }
    }
    fetchPerfil();
  }, [router]);

  async function handleAdicionarMembro() {
    if (!email.trim()) {
      setAddErro("Informe o e-mail do membro.");
      return;
    }
    setAddErro(null);
    setAddSucesso(null);
    setAddLoading(true);
    try {
      await apiFetch("/auth/casa/adicionar-usuario/", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      setAddSucesso(`${email.trim()} foi adicionado à casa!`);
      setEmail("");
    } catch (e: any) {
      setAddErro(
        e?.data?.detail ??
          e?.data?.email?.[0] ??
          e?.message ??
          "Erro ao adicionar membro."
      );
    } finally {
      setAddLoading(false);
    }
  }

  async function handleSairDaCasa() {
    const msg = perfil?.is_admin
      ? "Você é o administrador. Ao sair, o membro mais antigo se tornará o novo admin. Deseja continuar?"
      : "Tem certeza que deseja sair da casa?";

    if (!window.confirm(msg)) return;

    setSairLoading(true);
    try {
      await apiFetch("/auth/casa/sair/", { method: "POST" });
      router.push("/casa");
    } catch (e: any) {
      alert(
        e?.data?.detail ?? e?.message ?? "Erro ao sair da casa."
      );
    } finally {
      setSairLoading(false);
    }
  }

  function handleLogout() {
    fazerLogout();
    router.push("/login");
  }

  async function handleCopiarCodigo() {
    if (!perfil?.casa?.id) return;
    try {
      await navigator.clipboard.writeText(perfil.casa.id);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Fallback pra navegadores que não suportam clipboard API
      window.prompt("Copie o código:", perfil.casa.id);
    }
  }

  if (loadingMe) {
    return (
      <div className="min-h-screen bg-[#FBF7F2] flex items-center justify-center">
        <span className="w-8 h-8 border-4 border-[#6B4226]/20 border-t-[#6B4226] rounded-full animate-spin" />
      </div>
    );
  }

  if (!perfil || !perfil.casa) return null;

  return (
    <div className="min-h-screen w-full bg-[#FBF7F2] font-sans text-zinc-800 antialiased">
      {/* ── Header ── */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-zinc-100 px-5 py-4 w-full max-w-7xl mx-auto flex items-center gap-4 md:rounded-b-2xl md:mt-2 md:shadow-sm">
        <button
          onClick={() => router.back()}
          className="w-10 h-10 rounded-xl bg-[#FBF7F2] hover:bg-zinc-100 text-[#6B4226] text-xl font-bold flex items-center justify-center transition border border-zinc-100 shadow-sm"
        >
          ‹
        </button>
        <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#6B4226] tracking-tight">
          Configurações
        </h1>
      </header>

      <main className="p-4 w-full max-w-sm md:max-w-md mx-auto space-y-4 mt-4 pb-12">

        {/* ── Seção: Info da casa ── */}
        <div className="bg-white rounded-3xl border border-zinc-100 shadow-md p-6 space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#FBF7F2] flex items-center justify-center shrink-0">
              <svg className="w-6 h-6 text-[#6B4226]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-serif font-bold text-lg text-[#6B4226]">
                {perfil.casa.nome}
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {perfil.is_admin ? "Você é o administrador" : "Membro"}
              </p>
            </div>
          </div>

          {/* Código da casa */}
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Código da casa
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-[#FBF7F2] rounded-xl px-3 py-2.5 border border-transparent">
                <p className="text-xs font-mono text-zinc-600 truncate">
                  {perfil.casa.id}
                </p>
              </div>
              <button
                onClick={handleCopiarCodigo}
                className="px-3 py-2.5 bg-[#FBF7F2] hover:bg-zinc-100 rounded-xl border border-zinc-100 transition text-[#6B4226] shrink-0"
                title="Copiar código"
              >
                {copiado ? (
                  <svg className="w-4 h-4 text-[#6B7F3A]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect x="9" y="9" width="13" height="13" rx="2" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                  </svg>
                )}
              </button>
            </div>
            <p className="text-[10px] text-zinc-400">
              Compartilhe este código para alguém entrar na sua casa.
            </p>
          </div>
        </div>

        {/* ── Seção: Adicionar membro (só admin) ── */}
        {perfil.is_admin && (
          <div className="bg-white rounded-3xl border border-zinc-100 shadow-md p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#6B7F3A]/10 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-[#6B7F3A]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM3 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 019.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-800">Adicionar membro</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Máximo de 7 pessoas por casa
                </p>
              </div>
            </div>

            {addErro && (
              <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-xs text-red-600 font-medium">
                ⚠️ {addErro}
              </div>
            )}

            {addSucesso && (
              <div className="bg-[#6B7F3A]/5 border border-[#6B7F3A]/20 rounded-xl p-3 text-xs text-[#3A4A1C] font-medium">
                ✓ {addSucesso}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                E-mail do membro
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setAddErro(null);
                  setAddSucesso(null);
                }}
                placeholder="email@exemplo.com"
                className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-xs outline-none transition"
              />
              <p className="text-[10px] text-zinc-400 leading-normal">
                O membro precisa já ter uma conta no Alere e não pertencer a outra casa.
              </p>
            </div>

            <button
              onClick={handleAdicionarMembro}
              disabled={addLoading}
              className="w-full bg-[#6B7F3A] text-white py-3.5 rounded-xl font-bold text-xs shadow-sm hover:opacity-95 transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {addLoading ? (
                <>
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Adicionando...
                </>
              ) : (
                "Adicionar à casa"
              )}
            </button>
          </div>
        )}

        {/* ── Seção: Perfil do usuário ── */}
        <div className="bg-white rounded-3xl border border-zinc-100 shadow-md p-6 space-y-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Sua conta
          </p>

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#6B4226] flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-sm">
                {perfil.nome_completo?.charAt(0)?.toUpperCase() ?? "?"}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-zinc-800 truncate">
                {perfil.nome_completo}
              </p>
              <p className="text-xs text-zinc-400 truncate">{perfil.email}</p>
            </div>
          </div>
        </div>

        {/* ── Ações perigosas ── */}
        <div className="space-y-3 pt-2">
          <button
            onClick={handleSairDaCasa}
            disabled={sairLoading}
            className="w-full bg-white border border-red-100 text-red-500 hover:bg-red-50 py-3.5 rounded-xl font-bold text-xs transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {sairLoading ? (
              <>
                <span className="w-3 h-3 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
                Saindo...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                </svg>
                Sair da casa
              </>
            )}
          </button>

          <button
            onClick={handleLogout}
            className="w-full bg-white border border-zinc-100 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50 py-3.5 rounded-xl font-bold text-xs transition active:scale-[0.99] flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
            </svg>
            Sair da conta
          </button>
        </div>

      </main>
    </div>
  );
}
