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
    <div className="min-h-screen bg-[#FBF7F2] font-sans flex flex-col items-center justify-center px-6 antialiased">
      <div className="w-full max-w-sm">

        <div className="text-center mb-8">
          <h1 className="text-4xl font-serif font-bold text-[#6B4226] tracking-tight">Alere</h1>
          <p className="mt-2 text-xs text-zinc-400 font-medium">Configure sua casa para continuar</p>
        </div>

        <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm p-6 space-y-4">

          {modo === "selecao" && (
            <>
              <p className="text-sm font-semibold text-zinc-700 text-center mb-2">
                Você ainda não tem uma casa vinculada.
              </p>

              <button
                onClick={() => setModo("criar")}
                className="w-full bg-white rounded-2xl p-5 text-left border border-zinc-100 shadow-sm hover:shadow-md transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FBF7F2] flex items-center justify-center text-xl">🏠</div>
                  <div>
                    <h2 className="font-serif font-bold text-base text-[#6B4226]">Criar uma casa</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">Crie uma nova casa e convide pessoas</p>
                  </div>
                </div>
                <span className="text-zinc-300 group-hover:translate-x-1 transition-transform text-lg">›</span>
              </button>

              <button
                onClick={() => setModo("entrar")}
                className="w-full bg-white rounded-2xl p-5 text-left border border-zinc-100 shadow-sm hover:shadow-md transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FBF7F2] flex items-center justify-center text-xl">🔑</div>
                  <div>
                    <h2 className="font-serif font-bold text-base text-[#6B4226]">Entrar em uma casa</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">Use o código de uma casa existente</p>
                  </div>
                </div>
                <span className="text-zinc-300 group-hover:translate-x-1 transition-transform text-lg">›</span>
              </button>
            </>
          )}

          {modo !== "selecao" && (
            <button
              onClick={() => { setModo("selecao"); setErro(null); }}
              className="text-[#6B4226] text-sm font-semibold hover:opacity-70 transition flex items-center gap-1"
            >
              ‹ Voltar
            </button>
          )}

          {erro && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-xs text-red-600 font-medium">
              {erro}
            </div>
          )}

          {modo === "criar" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Nome da casa
                </label>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: Casa da família Silva"
                  className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-sm outline-none transition"
                />
              </div>
              <button
                onClick={handleCriar}
                disabled={loading}
                className="w-full bg-[#6B4226] text-white py-3.5 rounded-xl font-bold text-sm shadow-sm hover:opacity-95 transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Criando..." : "Criar casa"}
              </button>
            </div>
          )}

          {modo === "entrar" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Código da casa
                </label>
                <input
                  type="text"
                  value={casaId}
                  onChange={(e) => setCasaId(e.target.value)}
                  placeholder="Cole o UUID da casa aqui"
                  className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-sm outline-none transition font-mono text-xs"
                />
                <p className="text-[10px] text-zinc-400 mt-1">
                  Peça o código para quem criou a casa.
                </p>
              </div>
              <button
                onClick={handleEntrar}
                disabled={loading}
                className="w-full bg-[#6B7F3A] text-white py-3.5 rounded-xl font-bold text-sm shadow-sm hover:opacity-95 transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Entrando..." : "Entrar na casa"}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}