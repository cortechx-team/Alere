"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/auth";
import { apiFetch } from "@/lib/api";

interface HistoricoItem {
  id: string;
  tipo_remocao: "usado" | "descartado";
  quantidade: number;
  removido_quando: string;
}

export default function HistoricoPage() {
  const router = useRouter();
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregar() {
      try {
        const token = getToken();
        const data = await apiFetch("/api/historico/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setHistorico(data);
      } catch (err) {
        setErro("Erro ao carregar histórico.");
      } finally {
        setLoading(false);
      }
    }
    carregar();
  }, []);

  function formatarData(data: string) {
    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
  }

  return (
    <div className="min-h-screen bg-[#FBF7F2] font-sans text-zinc-800 antialiased pb-10">

      {/* Cabeçalho */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-zinc-100 px-5 py-4 max-w-md mx-auto flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="w-8 h-8 rounded-full bg-[#FBF7F2] border border-zinc-100 flex items-center justify-center text-zinc-600 hover:bg-zinc-100 transition"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 className="text-base font-bold text-zinc-800">Histórico</h1>
          <p className="text-[11px] text-zinc-400">Itens usados e descartados</p>
        </div>
      </header>

      <main className="p-4 max-w-md mx-auto space-y-3 mt-2">

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-zinc-200 border-t-[#6B4226] rounded-full animate-spin" />
          </div>
        )}

        {/* Erro */}
        {erro && (
          <div className="bg-red-50 border border-red-100 text-red-600 rounded-2xl p-4 text-sm text-center">
            {erro}
          </div>
        )}

        {/* Lista vazia */}
        {!loading && !erro && historico.length === 0 && (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-zinc-200">
            <p className="text-sm text-zinc-400 font-medium">Nenhum item no histórico ainda.</p>
          </div>
        )}

        {/* Lista */}
        {historico.map((item) => {
          const isUsado = item.tipo_remocao === "usado";
          return (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                {/* Ícone */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isUsado ? "bg-[#D6EAD0]" : "bg-[#FAD9D9]"}`}>
                  {isUsado ? (
                    <svg className="w-4 h-4 text-[#4A7C59]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-[#C0392B]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  )}
                </div>

                {/* Info */}
                <div>
                  <p className="text-sm font-bold text-zinc-800 capitalize">{item.tipo_remocao}</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Quantidade: {item.quantidade}</p>
                </div>
              </div>

              {/* Data */}
              <div className="text-right">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${isUsado ? "bg-[#D6EAD0] text-[#4A7C59]" : "bg-[#FAD9D9] text-[#C0392B]"}`}>
                  {formatarData(item.removido_quando)}
                </span>
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
}