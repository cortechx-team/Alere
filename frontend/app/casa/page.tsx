"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

type Modo = "selecao" | "criar" | "espera" | "codigo";

export default function CasaPage() {
  const router = useRouter();

  const [modo, setModo] = useState<Modo>("selecao");
  const [nome, setNome] = useState("");
  const [casaId, setCasaId] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [emailUsuario, setEmailUsuario] = useState<string>("");

  // Ref pro intervalo de polling (pra limpar no unmount)
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Busca o email do usuário ao montar (pra exibir na tela de espera)
  useEffect(() => {
    async function fetchMe() {
      try {
        const me = await apiFetch("/auth/me/");
        setEmailUsuario(me.email ?? "");
        // Se já tem casa, vai direto pra home
        if (me.casa) {
          router.push("/home");
        }
      } catch {
        // Silencioso
      }
    }
    fetchMe();
  }, [router]);

  // Polling: quando entra no modo "espera", checa /auth/me/ a cada 5s
  useEffect(() => {
    if (modo !== "espera") {
      // Limpa polling se sair do modo espera
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
      return;
    }

    async function checarCasa() {
      try {
        const me = await apiFetch("/auth/me/");
        if (me.casa) {
          router.push("/home");
        }
      } catch {
        // Silencioso — continua tentando
      }
    }

    // Checa imediatamente e depois a cada 5 segundos
    checarCasa();
    pollingRef.current = setInterval(checarCasa, 5000);

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };
  }, [modo, router]);

  async function handleCriar() {
    if (!nome.trim()) return setErro("Informe o nome da casa.");
    setErro(null);
    setLoading(true);
    try {
      await apiFetch("/auth/casa/criar/", {
        method: "POST",
        body: JSON.stringify({ nome: nome.trim() }),
      });
      router.push("/home");
    } catch (e: any) {
      setErro(
        e?.data?.detail ??
          e?.data?.nome?.[0] ??
          e?.message ??
          "Erro ao criar casa."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleEntrarPorCodigo() {
    if (!casaId.trim()) return setErro("Informe o código da casa.");
    setErro(null);
    setLoading(true);
    try {
      await apiFetch("/auth/casa/entrar/", {
        method: "POST",
        body: JSON.stringify({ casa_id: casaId.trim() }),
      });
      router.push("/home");
    } catch (e: any) {
      setErro(
        e?.data?.detail ??
          e?.data?.casa_id?.[0] ??
          e?.message ??
          "Casa não encontrada."
      );
    } finally {
      setLoading(false);
    }
  }

  function voltarParaSelecao() {
    setModo("selecao");
    setErro(null);
    setNome("");
    setCasaId("");
  }

  return (
    <div className="fixed inset-0 w-screen h-screen bg-[#FBF7F2] font-sans flex flex-col items-center justify-center px-4 sm:px-6 antialiased overflow-y-auto">
      <div className="w-full max-w-sm md:max-w-md flex flex-col items-center my-auto py-6">
        {/* ── Logo ── */}
        <div className="text-center mb-6">
          <h1 className="text-5xl font-serif font-bold text-[#6B4226] tracking-tight">
            Alere
          </h1>
          <p className="mt-2 text-xs text-zinc-400 font-medium">
            {modo === "espera"
              ? "Aguardando convite..."
              : "Configure sua casa para continuar"}
          </p>
        </div>

        {/* ── Card principal ── */}
        <div className="w-full bg-white rounded-3xl border border-zinc-100 shadow-md p-6 md:p-8 min-h-[380px] flex flex-col justify-between transition-all duration-300 ease-in-out">

          {/* ════════════ MODO: SELEÇÃO ════════════ */}
          {modo === "selecao" && (
            <div className="flex flex-col justify-center h-full space-y-4">
              <p className="text-sm font-semibold text-zinc-600 text-center mb-2">
                Você ainda não tem uma casa vinculada.
              </p>

              <button
                onClick={() => { setModo("criar"); setErro(null); }}
                className="w-full bg-white rounded-2xl p-4 text-left border border-zinc-100 shadow-sm hover:shadow-md transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FBF7F2] flex items-center justify-center shrink-0">
                    <svg className="w-6 h-6 text-[#6B4226]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="font-serif font-bold text-base text-[#6B4226]">
                      Criar uma casa
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Você será o administrador
                    </p>
                  </div>
                </div>
                <span className="text-zinc-300 group-hover:translate-x-1 transition-transform text-lg pr-1">
                  ›
                </span>
              </button>

              <button
                onClick={() => { setModo("espera"); setErro(null); }}
                className="w-full bg-white rounded-2xl p-4 text-left border border-zinc-100 shadow-sm hover:shadow-md transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FBF7F2] flex items-center justify-center shrink-0">
                    <svg className="w-6 h-6 text-[#6B7F3A]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM3 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 019.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="font-serif font-bold text-base text-[#6B4226]">
                      Já fui convidado
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Aguardar o admin me adicionar
                    </p>
                  </div>
                </div>
                <span className="text-zinc-300 group-hover:translate-x-1 transition-transform text-lg pr-1">
                  ›
                </span>
              </button>
            </div>
          )}

          {/* ════════════ MODO: CRIAR CASA ════════════ */}
          {modo === "criar" && (
            <div className="flex flex-col flex-1 min-h-0 justify-between">
              <div className="space-y-4">
                <button
                  onClick={voltarParaSelecao}
                  className="text-[#6B4226] text-xs font-bold hover:opacity-70 transition flex items-center gap-1 uppercase tracking-wider"
                >
                  ‹ Voltar
                </button>

                {erro && (
                  <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-xs text-red-600 font-medium">
                    ⚠️ {erro}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Nome da casa
                  </label>
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex: Casa da família Silva"
                    className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-xs outline-none transition"
                  />
                </div>

                <div className="bg-[#6B7F3A]/5 border border-[#6B7F3A]/20 rounded-xl p-3 text-xs text-[#3A4A1C] font-medium leading-relaxed">
                  <span className="font-bold">Dica:</span> ao criar uma casa você se torna o
                  administrador. Depois poderá adicionar até 6 pessoas pelo e-mail delas.
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-50">
                <button
                  onClick={handleCriar}
                  disabled={loading}
                  className="w-full bg-[#6B4226] text-white py-3.5 rounded-xl font-bold text-xs shadow-sm hover:opacity-95 transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Criando...
                    </>
                  ) : (
                    "Criar casa"
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ════════════ MODO: ESPERA ════════════ */}
          {modo === "espera" && (
            <div className="flex flex-col flex-1 min-h-0 justify-between">
              <div className="space-y-5">
                <button
                  onClick={voltarParaSelecao}
                  className="text-[#6B4226] text-xs font-bold hover:opacity-70 transition flex items-center gap-1 uppercase tracking-wider"
                >
                  ‹ Voltar
                </button>

                {/* Animação de espera */}
                <div className="flex flex-col items-center text-center py-4 space-y-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full border-4 border-[#6B4226]/10 flex items-center justify-center">
                      <svg className="w-7 h-7 text-[#6B4226]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
                      </svg>
                    </div>
                    {/* Anel girando ao redor */}
                    <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-[#6B4226] animate-spin" />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-zinc-700">
                      Aguardando o administrador...
                    </p>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed max-w-[260px]">
                      Peça para o administrador da casa adicionar você pelo seu e-mail.
                    </p>
                  </div>

                  {/* E-mail do usuário em destaque (pra copiar/falar pro admin) */}
                  {emailUsuario && (
                    <div className="bg-[#FBF7F2] rounded-xl px-4 py-3 border border-zinc-100 w-full">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                        Seu e-mail
                      </p>
                      <p className="text-sm font-bold text-[#6B4226] break-all">
                        {emailUsuario}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-zinc-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#6B7F3A] animate-pulse" />
                    <p className="text-[10px] font-medium text-zinc-400">
                      Verificando automaticamente...
                    </p>
                  </div>
                </div>
              </div>

              {/* Opção secundária: entrar por código */}
              <div className="pt-4 border-t border-zinc-50">
                <button
                  onClick={() => { setModo("codigo"); setErro(null); }}
                  className="w-full text-center text-xs text-zinc-400 hover:text-[#6B4226] font-medium transition py-2"
                >
                  Tenho um código de convite
                </button>
              </div>
            </div>
          )}

          {/* ════════════ MODO: CÓDIGO UUID ════════════ */}
          {modo === "codigo" && (
            <div className="flex flex-col flex-1 min-h-0 justify-between">
              <div className="space-y-4">
                <button
                  onClick={() => { setModo("espera"); setErro(null); }}
                  className="text-[#6B4226] text-xs font-bold hover:opacity-70 transition flex items-center gap-1 uppercase tracking-wider"
                >
                  ‹ Voltar
                </button>

                {erro && (
                  <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-xs text-red-600 font-medium">
                    ⚠️ {erro}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Código da casa
                  </label>
                  <input
                    type="text"
                    value={casaId}
                    onChange={(e) => setCasaId(e.target.value)}
                    placeholder="Cole o código UUID da casa"
                    className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-xs outline-none transition font-mono"
                  />
                  <p className="text-[10px] text-zinc-400 leading-normal">
                    Peça esse código para o administrador que criou a casa.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-50">
                <button
                  onClick={handleEntrarPorCodigo}
                  disabled={loading}
                  className="w-full bg-[#6B7F3A] text-white py-3.5 rounded-xl font-bold text-xs shadow-sm hover:opacity-95 transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Entrando...
                    </>
                  ) : (
                    "Entrar na casa"
                  )}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
