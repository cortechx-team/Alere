"use client";

import { useState } from "react";

export default function AddFoodPage() {
  const [modo, setModo] = useState<"selecao" | "manual" | "ocr">("selecao");

  // Categorias baseadas no documento
  const categorias = [
    "Laticínios",
    "Carnes",
    "Legumes",
    "Frutas",
    "Bebidas",
    "Outros",
  ];

  const [categoriaSelecionada, setCategoriaSelecionada] = useState("Laticínios");
  const [hubSelecionado, setHubSelecionado] = useState("Geladeira");

  // Dados mockados simulando o OCR do PDF (Página 5 e 6)
  const itensOCR = [
    {
      id: 1,
      nome: "Leite Integral 1L",
      categoria: "Laticínios",
      validade: "Validade: 7 dias",
    },
    {
      id: 2,
      nome: "Banana Prata 1kg",
      categoria: "Frutas",
      validade: "Validade: 5 dias",
    },
    {
      id: 3,
      nome: "Pão de Forma",
      categoria: "Outros",
      validade: "Validade: 10 dias",
    },
  ];

  return (
    // Configuração de fontes conforme o protótipo: DM Serif Display para títulos e Nunito para o corpo
    <div className="min-h-screen bg-[#FBF7F2] font-sans text-zinc-800 antialiased">
      
      {/* Cabeçalho Superior Dinâmico */}
      <header className="p-5 max-w-md mx-auto flex items-center gap-4">
        {modo !== "selecao" && (
          <button
            onClick={() => setModo("selecao")}
            className="text-[#6B4226] text-xl font-bold hover:opacity-70 transition p-1"
            aria-label="Voltar"
          >
            ‹
          </button>
        )}
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#6B4226]">
            Adicionar alimento
          </h1>
          {modo === "selecao" && (
            <p className="text-xs text-zinc-500 mt-0.5">
              Como deseja cadastrar?
            </p>
          )}
        </div>
      </header>

      {/* Conteúdo Principal (Container Mobile-First) */}
      <main className="px-5 pb-10 max-w-md mx-auto">
        
        {/* 1. MODO SELEÇÃO (Tela Inicial de Adição) */}
        {modo === "selecao" && (
          <div className="space-y-4 mt-2">
            {/* Opção: Escanear Nota Fiscal */}
            <button
              onClick={() => setModo("ocr")}
              className="w-full bg-white rounded-2xl p-5 text-left border border-zinc-100 shadow-sm hover:shadow-md transition duration-200 flex items-center justify-between group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#FBF7F2] flex items-center justify-center text-xl text-[#6B7F3A]">
                  📷
                </div>
                <div>
                  <h2 className="font-serif font-bold text-base text-[#6B4226]">
                    Escanear nota fiscal
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Tire uma foto para listar e cadastrar vários itens
                  </p>
                </div>
              </div>
              <span className="text-zinc-300 group-hover:translate-x-1 transition-transform text-lg">›</span>
            </button>

            {/* Opção: Cadastro Manual */}
            <button
              onClick={() => setModo("manual")}
              className="w-full bg-white rounded-2xl p-5 text-left border border-zinc-100 shadow-sm hover:shadow-md transition duration-200 flex items-center justify-between group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#FBF7F2] flex items-center justify-center text-xl text-[#6B4226]">
                  ✍️
                </div>
                <div>
                  <h2 className="font-serif font-bold text-base text-[#6B4226]">
                    Cadastro manual
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Insira as informações do alimento manualmente
                  </p>
                </div>
              </div>
              <span className="text-zinc-300 group-hover:translate-x-1 transition-transform text-lg">›</span>
            </button>
          </div>
        )}

        {/* 2. MODO MANUAL (Formulário Estruturado) */}
        {modo === "manual" && (
          <form className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm space-y-5 mt-2">
            
            {/* Campo: Nome */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Nome do alimento
              </label>
              <input
                type="text"
                placeholder="Ex: Queijo Minas, Frango..."
                className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-sm outline-none transition"
              />
            </div>

            {/* Campo: Quantidade */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Quantidade
              </label>
              <input
                type="text"
                placeholder="Ex: 500g, 2 unidades..."
                className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-sm outline-none transition"
              />
            </div>

            {/* Campo: Categoria (Chips) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Categoria
              </label>
              <div className="flex flex-wrap gap-2">
                {categorias.map((categoria) => {
                  const isSelected = categoriaSelecionada === categoria;
                  return (
                    <button
                      key={categoria}
                      type="button"
                      onClick={() => setCategoriaSelecionada(categoria)}
                      className={`px-4 py-1.5 rounded-full text-xs font-medium border transition ${
                        isSelected
                          ? "bg-[#6B7F3A] text-white border-[#6B7F3A] shadow-sm"
                          : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      {categoria}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Campo: Hub de Armazenamento (Mutuamente Exclusivos) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Hub de armazenamento
              </label>
              <div className="grid grid-cols-3 gap-1 bg-[#FBF7F2] p-1 rounded-xl border border-zinc-100">
                {["Geladeira", "Congelador", "Despensa"].map((hub) => {
                  const isSelected = hubSelecionado === hub;
                  return (
                    <button
                      key={hub}
                      type="button"
                      onClick={() => setHubSelecionado(hub)}
                      className={`py-2.5 rounded-lg text-xs font-semibold transition ${
                        isSelected
                          ? "bg-white text-[#6B4226] shadow-sm"
                          : "text-zinc-400 hover:text-zinc-600"
                      }`}
                    >
                      {hub}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Campo: Validade Estimada com Edição Manual */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Validade estimada
              </label>
              <div className="relative">
                <input
                  type="date"
                  className="w-full bg-[#FBF7F2] border border-transparent focus:border-zinc-200 focus:bg-white rounded-xl p-3 text-sm outline-none transition text-zinc-700 font-medium"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] bg-[#6B7F3A]/10 text-[#6B7F3A] px-2 py-0.5 rounded font-semibold pointer-events-none">
                  Sugerido
                </span>
              </div>
            </div>

            {/* Botão de Envio Manual (Marrom Café) */}
            <button
              type="button"
              className="w-full bg-[#6B4226] text-white py-3.5 rounded-xl font-bold text-sm shadow-sm hover:opacity-95 transition mt-2 active:scale-[0.99]"
            >
              Adicionar alimento
            </button>

          </form>
        )}

        {/* 3. MODO OCR / ESCANEAR (Zona de Upload + Captura) */}
        {modo === "ocr" && (
          <div className="space-y-4 mt-2">
            
            {/* Zona Dropzone / Upload da Imagem */}
            <div className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm">
              <label className="border-2 border-dashed border-zinc-200 hover:border-[#6B7F3A]/40 rounded-2xl p-8 text-center flex flex-col items-center justify-center cursor-pointer transition bg-[#FBF7F2]/50">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-xl mb-3">
                  📷
                </div>
                <p className="text-sm font-serif font-bold text-[#6B4226]">
                  Toque para tirar foto
                </p>
                <p className="text-xs text-zinc-400 mt-1">
                  ou arraste sua imagem aqui
                </p>
                <input type="file" accept="image/*" className="hidden" />
              </label>
            </div>

            {/* Lista de Resultados Identificados */}
            <div className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-serif font-bold text-[#6B4226]">
                  Itens detectados
                </h3>
                <span className="text-[10px] text-zinc-400 font-bold bg-[#FBF7F2] px-2 py-0.5 rounded-full">
                  {itensOCR.length} encontrados
                </span>
              </div>

              <div className="space-y-2.5">
                {itensOCR.map((item) => (
                  <div
                    key={item.id}
                    className="border border-zinc-100 bg-[#FBF7F2]/30 rounded-xl p-3.5 flex items-center justify-between group hover:bg-white hover:border-zinc-200 transition"
                  >
                    <div className="flex items-center gap-3">
                      {/* Checkbox Customizado em Tons do App */}
                      <input
                        type="checkbox"
                        defaultChecked
                        className="w-4 h-4 rounded text-[#6B7F3A] border-zinc-300 focus:ring-[#6B7F3A] accent-[#6B7F3A] cursor-pointer"
                      />
                      <div>
                        <p className="text-xs font-semibold text-zinc-800">
                          {item.nome}
                        </p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          {item.categoria}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#6B7F3A] font-semibold bg-[#6B7F3A]/5 px-2 py-0.5 rounded">
                        {item.validade}
                      </span>
                      {/* Ícone de Edição Rápida */}
                      <button type="button" className="text-zinc-300 hover:text-zinc-500 p-1 text-sm">
                        ✎
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Botão de Confirmação em Lote (Verde Oliva como no Protótipo) */}
              <button
                type="button"
                className="w-full mt-5 bg-[#6B7F3A] text-white py-3.5 rounded-xl font-bold text-sm shadow-sm hover:opacity-95 transition active:scale-[0.99]"
              >
                Adicionar lista
              </button>
            </div>

          </div>
        )}

      </main>
    </div>
  );
}