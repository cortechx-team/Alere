"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

type Modo = "selecao" | "manual" | "ocr";
type Compartimento = "geladeira" | "freezer" | "despensa";

interface Alimento {
  id: string;
  nome: string;
  categoria: string;
}

export default function AddFoodPage() {
  const router = useRouter();
  const [modo, setModo] = useState<Modo>("selecao");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [alimentos, setAlimentos] = useState<Alimento[]>([]);
  const [loadingAlimentos, setLoadingAlimentos] = useState(true);
  const [busca, setBusca] = useState("");

  const [alimentoSelecionado, setAlimentoSelecionado] = useState<string>("");
  const [quantidade, setQuantidade] = useState("");
  const [unidade, setUnidade] = useState("kg");
  const [compartimento, setCompartimento] = useState<Compartimento>("geladeira");
  const [dataValidade, setDataValidade] = useState("");

  useEffect(() => {
    async function fetchAlimentos() {
      try {
        const data = await apiFetch("/api/alimentos/");
        setAlimentos(data);
        if (data.length > 0) setAlimentoSelecionado(data[0].id);
      } catch (e: any) {
        setErro("Erro ao buscar alimentos.");
      } finally {
        setLoadingAlimentos(false);
      }
    }
    fetchAlimentos();
  }, []);

  const alimentosFiltrados = alimentos.filter((a) =>
    a.nome.toLowerCase().includes(busca.toLowerCase())
  );

  async function handleAdicionar() {
    if (!alimentoSelecionado) return setErro("Selecione um alimento.");
    if (!quantidade || isNaN(Number(quantidade)) || Number(quantidade) <= 0)
      return setErro("Informe uma quantidade válida.");

    setErro(null);
    setLoading(true);

    try {
      const payload: any = {
        alimento: alimentoSelecionado,
        quantidade_inicial: Number(quantidade),
        unidade,
        compartimento,
      };
      if (dataValidade) payload.data_validade = dataValidade;

      await apiFetch("/api/armazenamentos/", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      router.push("/home");
    } catch (e: any) {
      setErro(typeof e === "object" ? JSON.stringify(e) : e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FBF7F2] font-sans text-zinc-800 antialiased">

      <header className="p-5 max-w-md mx-auto flex items-center gap-4">
        <button
          onClick={() => {
            if (modo !== "selecao") {
              setModo("selecao");
              setErro(null);
            } else {
              router.back();
            }
          }}
          className="text-[#6B4226] text-xl font-bold hover:opacity-70 transition p-1"
        >
          ‹
        </button>
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#6B4226]">Adicionar alimento</h1>
          {modo === "selecao" && <p className="text-xs text-zinc-500 mt-0.5">Como deseja cadastrar?</p>}
        </div>
      </header>

      <main className="px-5 pb-10 max-w-md mx-auto">

        {/* SELEÇÃO */}
        {modo === "selecao" && (
          <div className="space-y-4 mt-2">
            <button onClick={() => setModo("ocr")} className="w-full bg-white rounded-2xl p-5 text-left border border-zinc-100 shadow-sm hover:shadow-md transition flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#FBF7F2] flex items-center justify-center text-xl">📷</div>
                <div>
                  <h2 className="font-serif font-bold text-base text-[#6B4226]">Escanear nota fiscal</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Tire uma foto para cadastrar vários itens</p>
                </div>
              </div>
              <span className="text-zinc-300 group-hover:translate-x-1 transition-transform text-lg">›</span>
            </button>

            <button onClick={() => setModo("manual")} className="w-full bg-white rounded-2xl p-5 text-left border border-zinc-100 shadow-sm hover:shadow-md transition flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#FBF7F2] flex items-center justify-center text-xl">✍️</div>
                <div>
                  <h2 className="font-serif font-bold text-base text-[#6B4226]">Cadastro manual</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Selecione o alimento e informe os dados</p>
                </div>
              </div>
              <span className="text-zinc-300 group-hover:translate-x-1 transition-transform text-lg">›</span>
            </button>
          </div>
        )}

        {/* MANUAL */}
        {modo === "manual" && (
          <div className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm space-y-5 mt-2">

            {erro && (
              <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-xs text-red-600 font-medium">{erro}</div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Alimento</label>
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar alimento..."
                className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-sm outline-none transition mb-2"
              />
              {loadingAlimentos ? (
                <p className="text-xs text-zinc-400">Carregando alimentos...</p>
              ) : alimentosFiltrados.length === 0 ? (
                <p className="text-xs text-zinc-400">Nenhum alimento encontrado.</p>
              ) : (
                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
                  {alimentosFiltrados.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setAlimentoSelecionado(a.id)}
                      className={`px-4 py-1.5 rounded-full text-xs font-medium border transition ${
                        alimentoSelecionado === a.id
                          ? "bg-[#6B7F3A] text-white border-[#6B7F3A] shadow-sm"
                          : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      {a.nome}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Quantidade</label>
                <input
                  type="number"
                  value={quantidade}
                  onChange={(e) => setQuantidade(e.target.value)}
                  placeholder="Ex: 1.5"
                  min="0"
                  className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-sm outline-none transition"
                />
              </div>
              <div className="w-28">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Unidade</label>
                <select
                  value={unidade}
                  onChange={(e) => setUnidade(e.target.value)}
                  className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-sm outline-none transition"
                >
                  {["kg", "g", "litros", "ml", "unidades", "pacotes"].map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Compartimento</label>
              <div className="grid grid-cols-3 gap-1 bg-[#FBF7F2] p-1 rounded-xl border border-zinc-100">
                {([
                  { key: "geladeira", label: "Geladeira" },
                  { key: "freezer", label: "Congelador" },
                  { key: "despensa", label: "Despensa" },
                ] as { key: Compartimento; label: string }[]).map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCompartimento(key)}
                    className={`py-2.5 rounded-lg text-xs font-semibold transition ${
                      compartimento === key ? "bg-white text-[#6B4226] shadow-sm" : "text-zinc-400 hover:text-zinc-600"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Validade <span className="normal-case font-normal">(opcional — calculada automaticamente)</span>
              </label>
              <input
                type="date"
                value={dataValidade}
                onChange={(e) => setDataValidade(e.target.value)}
                className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-sm outline-none transition text-zinc-700 font-medium"
              />
            </div>

            <button
              type="button"
              onClick={handleAdicionar}
              disabled={loading || loadingAlimentos}
              className="w-full bg-[#6B4226] text-white py-3.5 rounded-xl font-bold text-sm shadow-sm hover:opacity-95 transition mt-2 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Adicionando..." : "Adicionar ao armazenamento"}
            </button>
          </div>
        )}

        {/* OCR */}
        {modo === "ocr" && (
          <div className="space-y-4 mt-2">
            <div className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm">
              <label className="border-2 border-dashed border-zinc-200 hover:border-[#6B7F3A]/40 rounded-2xl p-8 text-center flex flex-col items-center justify-center cursor-pointer transition bg-[#FBF7F2]/50">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-xl mb-3">📷</div>
                <p className="text-sm font-serif font-bold text-[#6B4226]">Toque para tirar foto</p>
                <p className="text-xs text-zinc-400 mt-1">ou arraste sua imagem aqui</p>
                <input type="file" accept="image/*" className="hidden" />
              </label>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}