"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

export default function CasaPage() {
  const router = useRouter();
  const [modo, setModo] = useState<"selecao" | "criar" | "entrar">("selecao");
  const [nome, setNome] = useState("");
  const [casaId, setCasaId] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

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
      setErro(e?.erro ?? "Erro ao criar casa.");
    } finally {
      setLoading(false);
    }
  }

  async function handleEntrar() {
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
      setErro(e?.erro ?? "Casa não encontrada.");
    } finally {
      setLoading(false);
    }
  }

  return (
    /* Força o fundo a cobrir 100% da tela do monitor */
    <div className="fixed inset-0 w-screen h-screen bg-[#FBF7F2] font-sans flex flex-col items-center justify-center px-4 sm:px-6 antialiased overflow-y-auto">
      
      {/* max-w-sm no mobile e md:max-w-md no desktop para o app não parecer minúsculo */}
      <div className="w-full max-w-sm md:max-w-md flex flex-col items-center my-auto py-6">

        <div className="text-center mb-6">
          <h1 className="text-5xl font-serif font-bold text-[#6B4226] tracking-tight">Alere</h1>
          <p className="mt-2 text-xs text-zinc-400 font-medium">Configure sua casa para continuar</p>
        </div>

        {/* h-[380px] fixo mantém o container com tamanho imponente e estável */}
        <div className="w-full bg-white rounded-3xl border border-zinc-100 shadow-md p-6 md:p-8 h-[380px] flex flex-col justify-between transition-all duration-300 ease-in-out">

          {modo === "selecao" && (
            <div className="flex flex-col justify-center h-full space-y-4">
              <p className="text-sm font-semibold text-zinc-600 text-center mb-2">
                Você ainda não tem uma casa vinculada.
              </p>

              <button
                onClick={() => setModo("criar")}
                className="w-full bg-white rounded-2xl p-4 text-left border border-zinc-100 shadow-sm hover:shadow-md transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FBF7F2] flex items-center justify-center text-xl shrink-0">🏠</div>
                  <div>
                    <h2 className="font-serif font-bold text-base text-[#6B4226]">Criar uma casa</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">Crie uma nova casa e convide pessoas</p>
                  </div>
                </div>
                <span className="text-zinc-300 group-hover:translate-x-1 transition-transform text-lg pr-1">›</span>
              </button>

              <button
                onClick={() => setModo("entrar")}
                className="w-full bg-white rounded-2xl p-4 text-left border border-zinc-100 shadow-sm hover:shadow-md transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FBF7F2] flex items-center justify-center text-xl shrink-0">🔑</div>
                  <div>
                    <h2 className="font-serif font-bold text-base text-[#6B4226]">Entrar em uma casa</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">Use o código de uma casa existente</p>
                  </div>
                </div>
                <span className="text-zinc-300 group-hover:translate-x-1 transition-transform text-lg pr-1">›</span>
              </button>
            </div>
          )}

          {modo !== "selecao" && (
            <div className="flex flex-col flex-1 min-h-0 justify-between">
              
              {/* Topo do formulário interno */}
              <div className="space-y-4">
                <button
                  onClick={() => { setModo("selecao"); setErro(null); }}
                  className="text-[#6B4226] text-xs font-bold hover:opacity-70 transition flex items-center gap-1 uppercase tracking-wider"
                >
                  ‹ Voltar para seleção
                </button>

                {erro && (
                  <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-xs text-red-600 font-medium">
                    ⚠️ {erro}
                  </div>
                )}

                {modo === "criar" && (
                  <div className="space-y-1.5 animate-fadeIn">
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
                )}

                {modo === "entrar" && (
                  <div className="space-y-1.5 animate-fadeIn">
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
                )}
              </div>

              {/* Botão de ação cravado perfeitamente na base do card */}
              <div className="pt-4 border-t border-zinc-50">
                {modo === "criar" && (
                  <button
                    onClick={handleCriar}
                    disabled={loading}
                    className="w-full bg-[#6B4226] text-white py-3.5 rounded-xl font-bold text-xs shadow-sm hover:opacity-95 transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? "Criando..." : "Criar casa"}
                  </button>
                )}

                {modo === "entrar" && (
                  <button
                    onClick={handleEntrar}
                    disabled={loading}
                    className="w-full bg-[#6B7F3A] text-white py-3.5 rounded-xl font-bold text-xs shadow-sm hover:opacity-95 transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? "Entrando..." : "Entrar na casa"}
                  </button>
                )}
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}