"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

type Modo = "selecao" | "manual" | "ocr";
type Compartimento = "geladeira" | "freezer" | "despensa";

interface Categoria {
  id: string;
  nome: string;
  dias_geladeira: number;
  dias_congelador: number;
  dias_despensa: number;
}

interface Alimento {
  id: string;
  nome: string;
  categoria: Categoria;
}

// Estrutura para cada item detectado pelo OCR que o usuário vai confirmar
interface ItemDetectado {
  idTemporario: string;    // Controlar a lista no Front-End
  textoOriginal: string;   // O que veio escrito na nota fiscal (ex: "ARROZ T1 5KG")
  alimentoId: string;      // ID do alimento correspondente no seu banco
  quantidade: number;
  unidade: string;
  compartimento: Compartimento;
  dataValidade: string;
}

export default function AddFoodPage() {
  const router = useRouter();
  const [modo, setModo] = useState<Modo>("selecao");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // Banco de alimentos cadastrados do sistema
  const [alimentos, setAlimentos] = useState<Alimento[]>([]);
  const [loadingAlimentos, setLoadingAlimentos] = useState(true);
  const [busca, setBusca] = useState("");

  // Estados do Cadastro Manual
  const [alimentoSelecionado, setAlimentoSelecionado] = useState<string>("");
  const [quantidade, setQuantidade] = useState("");
  const [unidade, setUnidade] = useState("kg");
  const [compartimento, setCompartimento] = useState<Compartimento>("geladeira");
  const [dataValidade, setDataValidade] = useState("");

  // --- ESTADOS EXCLUSIVOS DO FLUXO OCR ---
  const [loadingOcr, setLoadingOcr] = useState(false);
  const [itensOcr, setItensOcr] = useState<ItemDetectado[]>([]);

  // Buscar alimentos iniciais do sistema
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

  function obterDataFuturaFormatada(dias: number): string {
    const data = new Date();
    data.setDate(data.getDate() + dias);
    return data.toISOString().split("T")[0];
  }

  // --- LÓGICA DE PROCESSAMENTO DO ARQUIVO DA NOTA (OCR) ---
  async function handleOcrChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setErro(null);
    setLoadingOcr(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const resposta = await apiFetch("/api/armazenamentos/processar-ocr/", {
        method: "POST",
        body: formData,
      });

      const itensConvertidos: ItemDetectado[] = resposta.matches.map(
        (item: any, index: number) => {
          const alimentoId = item.alimento_sugerido?.id ?? (alimentos[0]?.id ?? "");
          const alimentoEncontrado = alimentos.find((a) => a.id === alimentoId);

          const compartimentoSugerido: Compartimento = "geladeira";
          const dias = alimentoEncontrado?.categoria?.dias_geladeira;

          return {
            idTemporario: `ocr-${index}-${Date.now()}`,
            textoOriginal: item.nome_original_nota,
            alimentoId,
            quantidade: item.quantidade ?? 1,
            unidade: item.unidade ?? "kg",
            compartimento: compartimentoSugerido,
            dataValidade:
              dias && dias !== -1
                ? obterDataFuturaFormatada(dias)
                : "",
          };
        }
      );

      if (itensConvertidos.length === 0) {
        setErro("Nenhum item foi identificado na nota. Tente outra foto ou cadastre manualmente.");
      }

      setItensOcr(itensConvertidos);
    } catch (err: any) {
      setErro("Não foi possível processar a imagem. Tente cadastrar manualmente.");
    } finally {
      setLoadingOcr(false);
    }
  }

  // Remover item que o usuário não quer cadastrar
  const removerItemOcr = (idTemp: string) => {
    setItensOcr(prev => prev.filter(item => item.idTemporario !== idTemp));
  };

  const atualizarItemOcr = <K extends keyof ItemDetectado>(
    idTemp: string,
    campo: K,
    valor: ItemDetectado[K]
  ) => {
    setItensOcr((prev) =>
      prev.map((item) =>
        item.idTemporario === idTemp ? { ...item, [campo]: valor } : item
      )
    );
  };

  // --- CONFIRMAR E SALVAR TODOS OS ITENS NO BANCO ---
  async function handleSalvarItensOcr() {
    if (itensOcr.length === 0) return;
    setLoading(true);
    setErro(null);

    try {
      await Promise.all(
        itensOcr.map((item) =>
          apiFetch("/api/armazenamentos/", {
            method: "POST",
            body: JSON.stringify({
              alimento: item.alimentoId,
              quantidade_inicial: item.quantidade,
              unidade: item.unidade,
              compartimento: item.compartimento,
              data_validade: item.dataValidade,
            }),
          })
        )
      );
      router.push("/home");
    } catch (e) {
      setErro("Ocorreu um erro ao salvar os itens revisados.");
    } finally {
      setLoading(false);
    }
  }

  // --- LÓGICA DO CADASTRO MANUAL ---
  async function handleAdicionarManual() {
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

  // Monitor de Validade Automática (Manual)
  useEffect(() => {
    setErro(null);
    if (!alimentoSelecionado || alimentos.length === 0) return;

    const alimentoCompleto = alimentos.find((a) => a.id === alimentoSelecionado);
    const categoria = alimentoCompleto?.categoria;

    if (!categoria) {
      setDataValidade("");
      return;
    }

    const mapaDias: Record<Compartimento, number> = {
      geladeira: categoria.dias_geladeira,
      freezer: categoria.dias_congelador,
      despensa: categoria.dias_despensa,
    };

    const dias = mapaDias[compartimento];
    if (dias === undefined || dias === -1) {
      setDataValidade("");
      setErro("Aviso: Este compartimento não é recomendado para este alimento.");
      return;
    }

    setDataValidade(obterDataFuturaFormatada(dias));
  }, [alimentoSelecionado, compartimento, alimentos]);

  return (
    <div className="min-h-screen bg-[#FBF7F2] font-sans text-zinc-800 antialiased w-full pb-16">

      {/* HEADER RESPONSIVO */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-zinc-100 px-5 py-4 w-full max-w-7xl mx-auto flex items-center gap-4 md:rounded-b-2xl md:mt-2 md:shadow-sm">
        <button
          onClick={() => {
            if (itensOcr.length > 0) {
              setItensOcr([]);
            } else if (modo !== "selecao") {
              setModo("selecao");
              setErro(null);
            } else {
              router.back();
            }
          }}
          className="w-10 h-10 rounded-xl bg-[#FBF7F2] hover:bg-zinc-100 text-[#6B4226] text-xl font-bold flex items-center justify-center transition border border-zinc-100 shadow-sm"
        >
          ‹
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#6B4226] tracking-tight">
            {itensOcr.length > 0 ? "Confirmar itens da nota" : "Adicionar alimento"}
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            {modo === "selecao" && "Como deseja cadastrar?"}
            {modo === "manual" && "Informe os detalhes do produto"}
            {modo === "ocr" && (itensOcr.length > 0 ? `Encontramos ${itensOcr.length} itens. Ajuste se necessário.` : "A tecnologia OCR vai ler o cupom fiscal por foto")}
          </p>
        </div>
      </header>

      {/* CONTAINER PRINCIPAL */}
      <main className="p-4 w-full max-w-7xl mx-auto mt-2">

        {/* 1. TELA DE SELEÇÃO INICIAL */}
        {modo === "selecao" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button onClick={() => setModo("ocr")} className="w-full bg-white rounded-3xl p-6 text-left border border-zinc-100 shadow-sm hover:border-zinc-200 transition flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#FBF7F2] flex items-center justify-center shrink-0 shadow-inner">
                  <svg className="w-6 h-6 text-[#6B4226]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                  </svg>
                </div>
                <div>
                  <h2 className="font-serif font-bold text-lg text-[#6B4226]">Escanear nota fiscal</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Tire uma foto para cadastrar vários itens de uma vez</p>
                </div>
              </div>
              <span className="text-zinc-300 group-hover:translate-x-1 transition-transform text-2xl pr-2">›</span>
            </button>

            <button onClick={() => setModo("manual")} className="w-full bg-white rounded-3xl p-6 text-left border border-zinc-100 shadow-sm hover:border-zinc-200 transition flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#FBF7F2] flex items-center justify-center shrink-0 shadow-inner">
                  <svg className="w-6 h-6 text-[#6B7F3A]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                  </svg>
                </div>
                <div>
                  <h2 className="font-serif font-bold text-lg text-[#6B4226]">Cadastro manual</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Selecione o alimento do banco e informe os dados</p>
                </div>
              </div>
              <span className="text-zinc-300 group-hover:translate-x-1 transition-transform text-2xl pr-2">›</span>
            </button>
          </div>
        )}

        {/* 2. FORMULÁRIO MANUAL */}
        {modo === "manual" && (
          <div className="bg-white rounded-3xl p-5 sm:p-8 border border-zinc-100 shadow-sm mt-2 max-w-4xl mx-auto">
            {erro && <div className="bg-red-50 border border-red-100 rounded-xl p-3.5 text-xs text-red-600 font-medium mb-5">{erro}</div>}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Buscar Alimento</label>
                  <input type="text" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Ex: Arroz, Leite..." className="w-full bg-[#FBF7F2] border border-zinc-200/60 focus:border-[#6B4226]/40 focus:bg-white rounded-xl p-3 text-sm outline-none transition text-zinc-700" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Selecione o Item na Lista</label>
                  <div className="border border-zinc-100 rounded-2xl max-h-64 overflow-y-auto divide-y divide-zinc-50 bg-white shadow-inner-sm">
                    {alimentosFiltrados.map((a) => (
                      <button key={a.id} type="button" onClick={() => setAlimentoSelecionado(a.id)} className={`w-full px-4 py-3.5 text-left text-sm flex items-center justify-between ${alimentoSelecionado === a.id ? "bg-[#6B7F3A]/10 text-[#3A4A1C] font-semibold" : "hover:bg-zinc-50 text-zinc-600"}`}>
                        <span>{a.nome}</span>
                        {alimentoSelecionado === a.id && <span className="text-[#6B7F3A] font-bold">✓</span>}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Quantidade</label>
                    <input type="number" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} className="w-full bg-[#FBF7F2] rounded-xl p-3 text-sm outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Unidade</label>
                    <select value={unidade} onChange={(e) => setUnidade(e.target.value)} className="w-full bg-[#FBF7F2] rounded-xl p-3 text-sm outline-none">
                      {["kg", "g", "litros", "ml", "unidades"].map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Compartimento</label>
                  <div className="grid grid-cols-3 gap-1 bg-[#FBF7F2] p-1 rounded-xl border">
                    {["geladeira", "freezer", "despensa"].map(c => (
                      <button key={c} type="button" onClick={() => setCompartimento(c as Compartimento)} className={`py-2 rounded-lg text-xs font-semibold ${compartimento === c ? "bg-white text-[#6B4226] shadow-sm font-bold" : "text-zinc-400"}`}>{c}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Data de Validade</label>
                  <input type="date" value={dataValidade} onChange={(e) => setDataValidade(e.target.value)} className="w-full bg-[#FBF7F2] rounded-xl p-3 text-sm outline-none" />
                </div>
              </div>
            </div>
            <div className="mt-8 pt-4 border-t">
              <button type="button" onClick={handleAdicionarManual} disabled={loading} className="w-full bg-[#6B4226] text-white py-4 rounded-xl font-bold shadow-sm">{loading ? "Adicionando..." : "Adicionar ao armazenamento"}</button>
            </div>
          </div>
        )}

        {/* 3. FLUXO COMPLETO DO OCR (UPLOAD -> LOADING -> REVISÃO EM LISTA) */}
        {modo === "ocr" && (
          <div className="w-full mx-auto mt-2">
            {erro && <div className="bg-red-50 border border-red-100 rounded-xl p-3.5 text-xs text-red-600 font-medium mb-4">{erro}</div>}

            {/* PASSO A: AGUARDANDO UPLOAD DA FOTO */}
            {!loadingOcr && itensOcr.length === 0 && (
              <div className="max-w-2xl mx-auto bg-white rounded-3xl p-6 sm:p-10 border border-zinc-100 shadow-sm">
                <label className="border-2 border-dashed border-zinc-200 hover:border-[#6B7F3A]/40 rounded-2xl p-8 sm:p-12 text-center flex flex-col items-center justify-center cursor-pointer transition bg-[#FBF7F2]/50 group">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 group-hover:scale-105 transition-transform">
                    <svg className="w-7 h-7 text-[#6B4226]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                    </svg>
                  </div>
                  <p className="text-base font-serif font-bold text-[#6B4226]">Toque para enviar a foto do cupom fiscal</p>
                  <p className="text-xs text-zinc-400 mt-1">Carregue imagens nítidas para melhor leitura da IA</p>
                  <input type="file" accept="image/*" className="hidden" onChange={handleOcrChange} />
                </label>
              </div>
            )}

            {/* PASSO B: LEITURA EM ANDAMENTO (PROCESSANDO) */}
            {loadingOcr && (
              <div className="max-w-2xl mx-auto bg-white rounded-3xl p-12 text-center border border-zinc-100 shadow-sm flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-4 border-[#6B4226] border-t-transparent rounded-full animate-spin"></div>
                <h3 className="font-serif font-bold text-lg text-[#6B4226]">A Inteligência Artificial está lendo a nota...</h3>
                <p className="text-xs text-zinc-400 max-w-sm">Aguarde enquanto separamos os nomes dos itens, as quantidades e calculamos os prazos recomendados de validade.</p>
              </div>
            )}

            {/* PASSO C: TABELA DE CONFIRMAÇÃO E MAPEAMENTO */}
            {!loadingOcr && itensOcr.length > 0 && (
              <div className="bg-white rounded-3xl p-4 sm:p-6 border border-zinc-100 shadow-sm space-y-6">
                <div className="border-b border-zinc-100 pb-4">
                  <h2 className="font-serif font-bold text-lg text-[#6B4226]">Confirmação de Itens Lidos</h2>
                  <p className="text-xs text-zinc-400">Vincule o texto extraído da nota ao cadastro oficial correspondente no sistema.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead>
                      <tr className="border-b border-zinc-200 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        <th className="py-3 px-3">Texto Lido na Nota</th>
                        <th className="py-3 px-3 w-64">Vincular ao Alimento do Sistema</th>
                        <th className="py-3 px-3 w-24">Quant.</th>
                        <th className="py-3 px-3 w-32">Unidade</th>
                        <th className="py-3 px-3 w-40">Destino</th>
                        <th className="py-3 px-3 w-40">Validade</th>
                        <th className="py-3 px-3 w-10 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 text-sm text-zinc-700">
                      {itensOcr.map((item) => (
                        <tr key={item.idTemporario} className="hover:bg-zinc-50/60 transition">
                          <td className="py-3 px-3">
                            <span className="font-mono text-xs bg-zinc-100 px-2 py-1.5 rounded text-zinc-600 block truncate max-w-[200px]" title={item.textoOriginal}>
                              {item.textoOriginal}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <select
                              value={item.alimentoId}
                              onChange={(e) => atualizarItemOcr(item.idTemporario, "alimentoId", e.target.value)}
                              className="w-full bg-[#FBF7F2] p-2 rounded-lg text-xs font-semibold border focus:border-zinc-300 text-[#6B4226] outline-none"
                            >
                              {alimentos.map((a) => (
                                <option key={a.id} value={a.id}>{a.nome}</option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-3">
                            <input
                              type="number"
                              value={item.quantidade}
                              onChange={(e) => atualizarItemOcr(item.idTemporario, "quantidade", Number(e.target.value))}
                              className="w-full bg-[#FBF7F2] p-2 rounded-lg text-xs border focus:bg-white outline-none"
                            />
                          </td>
                          <td className="py-3 px-3">
                            <select
                              value={item.unidade}
                              onChange={(e) => atualizarItemOcr(item.idTemporario, "unidade", e.target.value)}
                              className="w-full bg-[#FBF7F2] p-2 rounded-lg text-xs border outline-none"
                            >
                              {["kg", "g", "litros", "ml", "unidades", "pacotes"].map((u) => (
                                <option key={u} value={u}>{u}</option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-3">
                            <select
                              value={item.compartimento}
                              onChange={(e) => atualizarItemOcr(item.idTemporario, "compartimento", e.target.value as Compartimento)}
                              className="w-full bg-[#FBF7F2] p-2 rounded-lg text-xs border outline-none font-medium"
                            >
                              <option value="geladeira">Geladeira</option>
                              <option value="freezer">Congelador</option>
                              <option value="despensa">Despensa</option>
                            </select>
                          </td>
                          <td className="py-3 px-3">
                            <input
                              type="date"
                              value={item.dataValidade}
                              onChange={(e) => atualizarItemOcr(item.idTemporario, "dataValidade", e.target.value)}
                              className="w-full bg-[#FBF7F2] p-2 rounded-lg text-xs border outline-none"
                            />
                          </td>
                          <td className="py-3 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => removerItemOcr(item.idTemporario)}
                              className="text-zinc-300 hover:text-red-500 font-bold transition p-1 text-sm"
                              title="Remover este item da lista"
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-4 border-t border-zinc-100 flex flex-col sm:flex-row justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setItensOcr([])}
                    className="px-5 py-3 rounded-xl border border-zinc-200 text-zinc-500 font-semibold text-sm hover:bg-zinc-50 transition"
                  >
                    Escanear outra nota
                  </button>
                  <button
                    type="button"
                    onClick={handleSalvarItensOcr}
                    disabled={loading || itensOcr.length === 0}
                    className="bg-[#6B4226] text-white px-8 py-3 rounded-xl font-bold text-sm shadow-md hover:opacity-95 transition disabled:opacity-50"
                  >
                    {loading ? "Processando e guardando..." : `Confirmar e salvar ${itensOcr.length} itens`}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
