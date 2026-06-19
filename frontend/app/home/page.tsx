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

  const [alimentoParaEditar, setAlimentoParaEditar] = useState<Armazenamento | null>(null);
  const [editLoading, setEditLoading] = useState(false);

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

  async function handleSalvarEdicao(e: React.FormEvent) {
    e.preventDefault();
    if (!alimentoParaEditar) return;
    
    setEditLoading(true);
    try {
      await apiFetch(`/api/armazenamentos/${alimentoParaEditar.id}/`, {
        method: "PATCH", 
        body: JSON.stringify({
          quantidade_restante: alimentoParaEditar.quantidade_restante,
          data_validade: alimentoParaEditar.data_validade,
          compartimento: alimentoParaEditar.compartimento
        }),
      });
      
      setArmazenamentos(prev => 
        prev.map(item => item.id === alimentoParaEditar.id ? alimentoParaEditar : item)
      );
      setAlimentoParaEditar(null);
    } catch (err) {
      alert("Erro ao salvar as alterações.");
    } finally {
      setEditLoading(false);
    }
  }

  const urgentes = armazenamentos.filter(
    (a) => diasParaVencer(a.data_validade) <= 3
  ).length;

  return (
    <div className="min-h-screen w-full bg-[#FBF7F2] font-sans text-zinc-800 antialiased pb-28">

      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-zinc-100 px-5 py-4 w-full max-w-7xl mx-auto flex justify-between items-center md:rounded-b-2xl md:mt-2 md:shadow-sm">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#6B4226] tracking-tight">Alere</h1>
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

      <main className="p-4 w-full max-w-7xl mx-auto space-y-4">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {armazenamentos.map((item) => {
              const dias = diasParaVencer(item.data_validade);
              const isCritico = dias <= 3;
              return (
                <button 
                  key={item.id} 
                  onClick={() => setAlimentoParaEditar(item)}
                  className="block w-full text-left transition active:scale-[0.99]"
                >
                  {/* AJUSTE DO CARD: h-20 força altura rigorosamente idêntica em todos. items-center centraliza verticalmente */}
                  <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm px-4 h-20 hover:border-zinc-200 transition flex items-center justify-between overflow-hidden">
                    {/* min-w-0 no container interno é crucial para permitir o funcionamento do truncate */}
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className="w-11 h-11 bg-[#FBF7F2] text-[#6B4226] rounded-xl flex items-center justify-center shadow-inner shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14v4m0 0l-8-4m8 4v10M4 7v10l8 4" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        {/* truncate garante que nomes gigantes não empurrem as linhas ou quebrem o card */}
                        <h2 className="font-bold text-sm text-zinc-800 truncate">{item.alimento_nome}</h2>
                        {/* Removido flex-wrap para travar os dados em uma linha horizontal única e limpa */}
                        <div className="flex items-center gap-1.5 mt-0.5 text-zinc-400 text-[11px] font-medium whitespace-nowrap overflow-hidden text-ellipsis">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-zinc-400 shrink-0">{item.categoria_nome}</span>
                          <span className="text-zinc-300 text-xs shrink-0">•</span>
                          <span className="text-zinc-500 truncate">{item.quantidade_restante} {item.unidade}</span>
                          <span className="text-zinc-300 text-xs shrink-0">•</span>
                          <span className="text-zinc-500 shrink-0">{LABEL[item.compartimento] ?? item.compartimento}</span>
                        </div>
                      </div>
                    </div>
                    {/* shrink-0 impede que o indicador de data seja comprimido lateralmente */}
                    <div className="text-right shrink-0 ml-3">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-lg inline-block whitespace-nowrap ${isCritico ? "bg-red-50 text-red-600" : "bg-[#6B7F3A]/5 text-[#6B7F3A]"}`}>
                        {dias === 0 ? "Vence hoje" : dias === 1 ? "Vence amanhã" : dias < 0 ? "Vencido" : `${dias} dias`}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>

      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 w-full max-w-7xl px-6 pointer-events-none flex justify-end z-50">
        <Link href="/add-food" className="pointer-events-auto w-14 h-14 rounded-full bg-[#6B4226] text-white text-3xl shadow-lg hover:shadow-xl flex items-center justify-center hover:opacity-95 transition-all duration-200 transform active:scale-95 border-2 border-white">
          +
        </Link>
      </div>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md md:max-w-lg bg-white/95 backdrop-blur-md border-t border-zinc-100 shadow-xl z-40 py-4 flex justify-around rounded-t-3xl transition-all duration-300">
        {(["Todos", "geladeira", "freezer", "despensa"] as Compartimento[]).map((key) => {
          const labels: Record<string, string> = { Todos: "Todos", geladeira: "Geladeira", freezer: "Congelador", despensa: "Despensa" };
          return (
            <button
              key={key}
              onClick={() => setHubAtivo(key)}
              className={`flex-1 mx-1 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all duration-200 ${
                hubAtivo === key 
                  ? "text-[#6B7F3A] bg-[#6B7F3A]/5 shadow-sm scale-105" 
                  : "text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              {labels[key]}
            </button>
          );
        })}
      </nav>

      {/* ========================================== */}
      {/* COMPONENTE INTERNO DE MODAL DE EDIÇÃO PREMIUM */}
      {/* ========================================== */}
      {alimentoParaEditar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 backdrop-blur-sm p-4 w-screen h-screen">
          <div className="w-full max-w-md bg-white rounded-3xl border border-zinc-100 shadow-xl p-6 md:p-8 animate-fadeIn flex flex-col justify-between h-[480px]">
            
            <div className="flex flex-col flex-1 min-h-0">
              <div className="flex justify-between items-center mb-5 shrink-0">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Editando Item</span>
                  <h3 className="font-serif font-bold text-xl text-[#6B4226] mt-0.5">
                    {alimentoParaEditar.alimento_nome}
                  </h3>
                </div>
                <button 
                  onClick={() => setAlimentoParaEditar(null)}
                  className="w-8 h-8 rounded-full bg-[#FBF7F2] hover:bg-zinc-100 text-zinc-500 text-sm flex items-center justify-center transition font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSalvarEdicao} id="edit-form" className="space-y-4 flex-1 overflow-y-auto pr-0.5 pb-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Quantidade Restante ({alimentoParaEditar.unidade})
                  </label>
                  <input
                    type="text"
                    value={alimentoParaEditar.quantidade_restante}
                    onChange={(e) => setAlimentoParaEditar({ ...alimentoParaEditar, quantidade_restante: e.target.value })}
                    required
                    className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-xs outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Data de Validade
                  </label>
                  <input
                    type="date"
                    value={alimentoParaEditar.data_validade.split("T")[0]}
                    onChange={(e) => setAlimentoParaEditar({ ...alimentoParaEditar, data_validade: e.target.value })}
                    required
                    className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-xs outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Compartimento de Armazenamento
                  </label>
                  <select
                    value={alimentoParaEditar.compartimento}
                    onChange={(e) => setAlimentoParaEditar({ ...alimentoParaEditar, compartimento: e.target.value })}
                    className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-xs outline-none transition font-medium text-zinc-700"
                  >
                    <option value="geladeira">Geladeira</option>
                    <option value="freezer">Congelador</option>
                    <option value="despensa">Despensa</option>
                  </select>
                </div>
              </form>
            </div>

            <div className="pt-4 border-t border-zinc-50 shrink-0 flex gap-3">
              <button
                type="button"
                onClick={() => setAlimentoParaEditar(null)}
                className="flex-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 py-3.5 rounded-xl font-bold text-xs transition active:scale-[0.99]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="edit-form"
                disabled={editLoading}
                className="flex-1 bg-[#6B4226] text-white py-3.5 rounded-xl font-bold text-xs shadow-sm hover:opacity-95 disabled:opacity-50 transition active:scale-[0.99]"
              >
                {editLoading ? "Salvando..." : "Salvar Alterações"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}