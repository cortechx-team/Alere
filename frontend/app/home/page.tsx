"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/auth";
import { apiFetch } from "@/lib/api";

type Compartimento = "Todos" | "geladeira" | "freezer" | "despensa";

interface Armazenamento {
  id: string;
  alimento_nome: string;
  categoria_nome: string;
  quantidade_restante: string;
  unidade: string;
  data_validade: string;
  compartimento: string;
}

function diasParaVencer(dataValidade: string): number {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const validade = new Date(dataValidade);
  validade.setHours(0, 0, 0, 0);
  return Math.round((validade.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
}

const LABEL: Record<string, string> = {
  geladeira: "Geladeira",
  freezer: "Congelador",
  despensa: "Despensa",
};

export default function HomePage() {
  const router = useRouter();
  const [hubAtivo, setHubAtivo] = useState<Compartimento>("Todos");
  const [armazenamentos, setArmazenamentos] = useState<Armazenamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDados() {
      setLoading(true);
      setErro(null);
      try {
        const params = hubAtivo !== "Todos" ? `?compartimento=${hubAtivo}` : "";
        const data = await apiFetch(`/api/armazenamentos/${params}`);
        setArmazenamentos(data);
      } catch (e: any) {
        setErro("Erro ao buscar armazenamentos.");
      } finally {
        setLoading(false);
      }
    }
    fetchDados();
  }, [hubAtivo]);

  function handleLogout() {
    logout();
    router.push("/login");
  }

  const urgentes = armazenamentos.filter(
    (a) => diasParaVencer(a.data_validade) <= 3
  ).length;

  return (
    <div className="min-h-screen bg-[#FBF7F2] font-sans text-zinc-800 antialiased pb-28">

      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-zinc-100 px-5 py-4 max-w-md mx-auto flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#6B4226] tracking-tight">Alere</h1>
          <p className="text-xs text-zinc-400 mt-0.5">Bom estar de volta!</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/calendar" className="p-2.5 bg-[#FBF7F2] hover:bg-zinc-100 rounded-xl transition shadow-sm border border-zinc-100 flex items-center justify-center text-[#6B4226]">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="4" />
              <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </Link>
          <button onClick={handleLogout} className="p-2.5 bg-[#FBF7F2] hover:bg-red-50 rounded-xl transition shadow-sm border border-zinc-100 flex items-center justify-center text-zinc-400 hover:text-red-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
            </svg>
          </button>
        </div>
      </header>

      <main className="p-4 max-w-md mx-auto space-y-4">
        {urgentes > 0 && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
            <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-xs font-semibold text-red-800 leading-tight">
              Atenção: {urgentes} {urgentes === 1 ? "item vence" : "itens vencem"} em breve.
            </p>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-sm text-zinc-400">Carregando...</div>
        ) : erro ? (
          <div className="text-center py-12 bg-red-50 rounded-3xl border border-dashed border-red-200">
            <p className="text-sm text-red-500 font-medium">{erro}</p>
          </div>
        ) : armazenamentos.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-zinc-200">
            <p className="text-sm text-zinc-400 font-medium">Nenhum item neste compartimento.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {armazenamentos.map((item) => {
              const dias = diasParaVencer(item.data_validade);
              const isCritico = dias <= 3;
              return (
                <Link key={item.id} href={`/food/${item.id}`} className="block transition active:scale-[0.99]">
                  <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-4 hover:border-zinc-200 transition flex items-center justify-between">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 bg-[#FBF7F2] text-[#6B4226] rounded-xl flex items-center justify-center shadow-inner">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14v4m0 0l-8-4m8 4v10M4 7v10l8 4" />
                        </svg>
                      </div>
                      <div>
                        <h2 className="font-bold text-sm text-zinc-800">{item.alimento_nome}</h2>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">{item.categoria_nome}</span>
                          <span className="text-zinc-300 text-xs">•</span>
                          <span className="text-[11px] font-medium text-zinc-500">{item.quantidade_restante} {item.unidade}</span>
                          <span className="text-zinc-300 text-xs">•</span>
                          <span className="text-[11px] font-medium text-zinc-500">{LABEL[item.compartimento] ?? item.compartimento}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${isCritico ? "bg-red-50 text-red-600" : "bg-[#6B7F3A]/5 text-[#6B7F3A]"}`}>
                        {dias === 0 ? "Vence hoje" : dias === 1 ? "Vence amanhã" : dias < 0 ? "Vencido" : `${dias} dias`}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <Link href="/add-food" className="fixed bottom-20 right-6 w-14 h-14 rounded-full bg-[#6B4226] text-white text-3xl shadow-lg hover:shadow-xl flex items-center justify-center hover:opacity-95 transition-all duration-200 z-50 transform active:scale-95 border-2 border-white">
        +
      </Link>

      <nav className="fixed bottom-0 left-0 w-full bg-white/95 backdrop-blur-md border-t border-zinc-100 shadow-xl z-40 py-2.5 flex justify-around max-w-md left-1/2 -translate-x-1/2 rounded-t-2xl">
        {([
          { key: "Todos", label: "Todos" },
          { key: "geladeira", label: "Geladeira" },
          { key: "freezer", label: "Congelador" },
          { key: "despensa", label: "Despensa" },
        ] as { key: Compartimento; label: string }[]).map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setHubAtivo(key)}
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all duration-200 ${hubAtivo === key ? "text-[#6B7F3A] scale-105 font-bold" : "text-zinc-400 hover:text-zinc-600 font-medium"}`}
          >
            <span className="text-[10px] tracking-wide">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}